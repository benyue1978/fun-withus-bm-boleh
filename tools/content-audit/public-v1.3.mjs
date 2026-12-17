import { checkPack, checkUniqueIds } from '../../scripts/schema-validate-v1.3.mjs';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual, TextDecoder } from 'node:util';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import { buildEvaluationManifest, typedResponseIdentity } from '../../scripts/public-contract-v1.3.mjs';
import { projectLearnerPack } from '../../scripts/public-contract-v1.3.mjs';
import { canonicalChecksum, packContentChecksum, containsIllFormedUnicode } from '../../scripts/canonical-content.mjs';

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const WORD_COUNT_POLICY = Object.freeze({ min: 180, max: 250, unit: 'unicode-word-token-v1' });
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const acceptedVersions = new Set(['1.3.0']);
const list = (value) => Array.isArray(value) ? value : [];
const ajv = new Ajv2020({ allErrors: true, strict: true });
const contracts = new Map();
for (const [version, files] of [
  ['1.3.0', ['content.schema.v1.3.0.json', 'learner-projection.v1.3.0.schema.json', 'evaluation-manifest.v1.3.0.schema.json']],
]) {
  const contentSchema = JSON.parse(readFileSync(path.join(REPO_ROOT, 'content/schema', files[0]), 'utf8'));
  const projectionSchema = JSON.parse(readFileSync(path.join(REPO_ROOT, 'content/schema', files[1]), 'utf8'));
  const evaluationSchema = files[2] ? JSON.parse(readFileSync(path.join(REPO_ROOT, 'content/schema', files[2]), 'utf8')) : null;
  ajv.addSchema(contentSchema);
  if (evaluationSchema) ajv.addSchema(evaluationSchema);
  contracts.set(version, { contentSchema, projectionSchema, evaluationSchema });
}
for (const contract of contracts.values()) {
  contract.validatePack = ajv.compile(contract.contentSchema);
  contract.validateProjection = ajv.compile(contract.projectionSchema);
  if (contract.evaluationSchema) contract.validateEvaluation = ajv.compile(contract.evaluationSchema);
}

function scanJsonSource(source) {
  let index = 0;
  const duplicates = [];
  const numbers = [];
  const whitespace = () => { while (/\s/.test(source[index] ?? '')) index += 1; };
  const string = () => {
    const start = index++;
    while (index < source.length) {
      if (source[index] === '\\') index += 2;
      else if (source[index++] === '"') break;
    }
    return JSON.parse(source.slice(start, index));
  };
  const value = (currentPath) => {
    whitespace();
    if (source[index] === '"') { string(); return; }
    if (source[index] === '{') {
      index += 1; whitespace(); const keys = new Set();
      if (source[index] === '}') { index += 1; return; }
      while (index < source.length) {
        whitespace(); const key = string(); const childPath = `${currentPath}.${key}`;
        if (keys.has(key)) duplicates.push(childPath);
        keys.add(key); whitespace(); index += 1; value(childPath); whitespace();
        if (source[index] === '}') { index += 1; return; }
        index += 1;
      }
      return;
    }
    if (source[index] === '[') {
      index += 1; whitespace(); let item = 0;
      if (source[index] === ']') { index += 1; return; }
      while (index < source.length) {
        value(`${currentPath}[${item++}]`); whitespace();
        if (source[index] === ']') { index += 1; return; }
        index += 1;
      }
      return;
    }
    const start = index;
    while (index < source.length && !/[\s,}\]]/.test(source[index])) index += 1;
    const token = source.slice(start, index);
    if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(token)) numbers.push({ path: currentPath, token });
  };
  value('$');
  return { duplicates, numbers };
}

function safeIntegerToken(token) {
  const match = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(token);
  if (!match) return false;
  const [, sign, whole, fraction = '', exponentText = '0'] = match;
  const digits = `${whole}${fraction}`.replace(/^0+/, '');
  if (!digits) return true;
  const exponent = Number(exponentText);
  if (!Number.isSafeInteger(exponent)) return false;
  const scale = fraction.length - exponent;
  let integerDigits;
  if (scale > 0) {
    if (scale > digits.length || !digits.endsWith('0'.repeat(scale))) return false;
    integerDigits = digits.slice(0, -scale) || '0';
  } else {
    if (-scale > 16) return false;
    integerDigits = `${digits}${'0'.repeat(-scale)}`;
  }
  const integer = BigInt(`${sign}${integerDigits}`);
  return integer <= BigInt(Number.MAX_SAFE_INTEGER) && integer >= BigInt(Number.MIN_SAFE_INTEGER);
}

function parseArtifact(bytes, kind, schemaVersion) {
  const ids = [];
  let source;
  try { source = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { return { value: null, errorIds: [`${kind}-UTF8-001`] }; }
  let value;
  try { value = JSON.parse(source); }
  catch { return { value: null, errorIds: [`${kind}-JSON-PARSE-001`] }; }
  const scan = scanJsonSource(source);
  if (scan.duplicates.length) ids.push(`${kind}-JSON-DUPLICATE-KEY-001`);
  const effectiveVersion = schemaVersion ?? value?.schemaVersion;
  if (['1.1.0', '1.2.0', '1.3.0'].includes(effectiveVersion) && scan.numbers.some(({ token }) => !safeIntegerToken(token))) ids.push(`${kind}-NUMBER-001`);
  return { value, errorIds: ids };
}

function relativePath(filename) {
  return path.relative(REPO_ROOT, filename).split(path.sep).join('/');
}

function addFinding(findings, id, severity, location, metadata = {}) {
  findings.push({ id, severity, location, ...metadata });
}

export function countWords(value) {
  return [...value.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’‐‑‒–—-][\p{L}\p{M}\p{N}]+)*/gu)].length;
}

function auditUnicode(value, findings, location = '$') {
  if (typeof value === 'string') {
    if (value.normalize('NFC') !== value) addFinding(findings, 'NFC-STRING-001', 'error', location);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => auditUnicode(item, findings, `${location}[${index}]`));
    return;
  }
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (key.normalize('NFC') !== key) addFinding(findings, 'NFC-STRING-001', 'error', `${location}.<key>`);
    auditUnicode(child, findings, `${location}.${key}`);
  }
}

function auditProvenance(pack, findings) {
  const rightsReferenceCount = new Map();
  for (const [collectionName, subjects] of [['sources', pack.sources], ['contentAssets', pack.contentAssets]]) {
    for (const [subjectIndex, subject] of list(subjects).entries()) {
      if (!subject || typeof subject !== 'object') continue;
      const subjectPath = `$.${collectionName}[${subjectIndex}]`;
      if (collectionName === 'sources' && (typeof subject.attributionText !== 'string' || !subject.attributionText.trim())) {
        addFinding(findings, 'PROV-ATTRIBUTION-001', 'error', `${subjectPath}.attributionText`);
      }
      if (collectionName === 'sources' && (typeof subject.creatorAttribution !== 'string' || !subject.creatorAttribution.trim())) {
        addFinding(findings, 'PROV-ATTRIBUTION-001', 'error', `${subjectPath}.creatorAttribution`);
      }
      if (collectionName === 'sources' && (typeof subject.usageMode !== 'string' || !subject.usageMode.trim())) {
        addFinding(findings, 'PROV-USAGE-001', 'error', `${subjectPath}.usageMode`);
      }
      for (const [index, rightsId] of list(subject.rightsRecordIds).entries()) {
        const refs = rightsReferenceCount.get(rightsId) ?? [];
        refs.push({ location: `${subjectPath}.rightsRecordIds[${index}]`, subjectType: collectionName === 'sources' ? 'sourceRecord' : 'contentAsset', subjectId: subject.id });
        rightsReferenceCount.set(rightsId, refs);
      }
    }
  }

  const rightsBySubject = new Map();
  for (const [index, record] of list(pack.rightsRecords).entries()) {
    if (!record || typeof record !== 'object') continue;
    const key = `${record.subjectType}:${record.subjectId}`;
    const records = rightsBySubject.get(key) ?? [];
    records.push(index);
    rightsBySubject.set(key, records);
    if (!Array.isArray(record.permittedUses) || record.permittedUses.length === 0) {
      addFinding(findings, 'PROV-USAGE-001', 'error', `$.rightsRecords[${index}].permittedUses`);
    }
    if (record.status !== 'eligible') {
      addFinding(findings, 'RIGHTS-STATUS-001', 'blocker', `$.rightsRecords[${index}].status`, { recordedStatus: record.status });
    }
    const references = rightsReferenceCount.get(record.id) ?? [];
    const referenceCount = references.length;
    if (referenceCount > 1) {
      addFinding(findings, 'PROV-RIGHTS-MULTI-001', 'error', `$.rightsRecords[${index}]`, { referenceCount });
    }
    if (referenceCount !== 1) {
      addFinding(findings, 'PROV-RIGHTS-REF-001', 'error', `$.rightsRecords[${index}]`, { referenceCount });
    }
    if (references.some((reference) => reference.subjectType !== record.subjectType || reference.subjectId !== record.subjectId)) {
      addFinding(findings, 'PROV-RIGHTS-SUBJECT-001', 'error', `$.rightsRecords[${index}].subjectId`);
    }
  }

  // Multiple historical grants/restrictions for one subject are allowed by the graph.
  // This audit reports only ambiguous duplicate current eligibility records; it does not
  // collapse historical records or infer effective rights from dates.
  for (const indexes of rightsBySubject.values()) {
    const eligible = indexes.filter((index) => list(pack.rightsRecords)[index]?.status === 'eligible');
    if (eligible.length > 1) {
      addFinding(findings, 'PROV-RIGHTS-MULTI-001', 'error', `$.rightsRecords[${eligible[0]}]`, { eligibleMatchCount: eligible.length });
    }
  }

  const reviewableGroups = [
    ['target', 'targets', pack.targets],
    ['linguisticRecord', 'linguisticRecords', pack.linguisticRecords],
    ['spark', 'sparks', pack.sparks],
    ['reviewPrompt', 'reviewPrompts', pack.reviewPrompts],
    ['step', 'steps', list(pack.puzzleInstances).flatMap((puzzle) => list(puzzle?.steps))],
    ['answerVariant', 'answerVariants', list(pack.puzzleInstances).flatMap((puzzle) => list(puzzle?.steps).flatMap((step) => list(step?.answerVariants)))],
  ];
  let reviewCount = 0;
  for (const [subjectType, collection, items] of reviewableGroups) {
    for (const [index, subject] of list(items).entries()) {
      if (!subject || typeof subject !== 'object') continue;
      const location = `$.${collection}[${index}]`;
      const reviewIds = list(subject.editorialReviewIds);
      const matches = list(pack.editorialReviews).filter((review) => review?.subjectType === subjectType && review.subjectId === subject.id);
      if (reviewIds.length === 0 && matches.length === 0) {
        addFinding(findings, 'REVIEW-STATUS-001', 'blocker', `${location}.editorialReviewIds`, { recordedStatus: 'missing' });
      }
      for (const [reviewIndex, reviewId] of reviewIds.entries()) {
        const referenced = list(pack.editorialReviews).filter((review) => review?.id === reviewId);
        if (referenced.length !== 1) addFinding(findings, 'REVIEW-REF-001', 'error', `${location}.editorialReviewIds[${reviewIndex}]`);
        else if (referenced[0].subjectType !== subjectType || referenced[0].subjectId !== subject.id) {
          addFinding(findings, 'REVIEW-SUBJECT-001', 'error', `${location}.editorialReviewIds[${reviewIndex}]`);
        }
      }
    }
  }
  for (const [index, review] of list(pack.editorialReviews).entries()) {
    if (!review || typeof review !== 'object') continue;
    reviewCount += 1;
    if (review.decision !== 'approve') {
      addFinding(findings, 'REVIEW-STATUS-001', 'blocker', `$.editorialReviews[${index}].decision`, { recordedStatus: review.decision });
    }
  }
  if (reviewCount === 0) addFinding(findings, 'REVIEW-STATUS-001', 'blocker', '$.editorialReviews', { recordedStatus: 'missing' });

  const evidenceReferences = new Map();
  const evidenceSubjects = [
    ...list(pack.targets).map((item) => ({ type: 'target', item })),
    ...list(pack.linguisticRecords).map((item) => ({ type: 'linguisticRecord', item })),
    ...list(pack.sparks).map((item) => ({ type: 'spark', item })),
  ];
  for (const { type, item } of evidenceSubjects) {
    if (!item || typeof item !== 'object') continue;
    for (const [index, evidenceId] of list(item.evidenceLinkIds).entries()) {
      const refs = evidenceReferences.get(evidenceId) ?? [];
      refs.push({ type, subjectId: item.id, index });
      evidenceReferences.set(evidenceId, refs);
    }
  }
  for (const [index, link] of list(pack.evidenceLinks).entries()) {
    if (!link || typeof link !== 'object') continue;
    const matches = [
      ['target', list(pack.targets)], ['linguisticRecord', list(pack.linguisticRecords)], ['spark', list(pack.sparks)],
      ['step', list(pack.puzzleInstances).flatMap((puzzle) => list(puzzle?.steps))], ['reviewPrompt', list(pack.reviewPrompts)],
    ].filter(([, collection]) => collection.some((item) => item?.id === link.subjectId));
    if (matches.length !== 1 || matches[0]?.[0] !== link.subjectType) {
      addFinding(findings, 'PROV-EVIDENCE-SUBJECT-001', 'error', `$.evidenceLinks[${index}].subjectId`, { matchedSubjectCount: matches.length });
    }
    const references = evidenceReferences.get(link.id) ?? [];
    const referencedCount = references.length;
    if (referencedCount > 1) addFinding(findings, 'PROV-EVIDENCE-MULTI-001', 'error', `$.evidenceLinks[${index}]`, { referenceCount: referencedCount });
    if (references.some((reference) => reference.type !== link.subjectType || reference.subjectId !== link.subjectId)) {
      addFinding(findings, 'PROV-EVIDENCE-SUBJECT-001', 'error', `$.evidenceLinks[${index}].subjectId`);
    }
  }
}

function auditWordCounts(pack, findings) {
  const records = [];
  for (const [index, spark] of list(pack.sparks).entries()) {
    const wordCount = typeof spark?.body === 'string' ? countWords(spark.body) : 0;
    records.push({ index, wordCount });
    if (wordCount < WORD_COUNT_POLICY.min || wordCount > WORD_COUNT_POLICY.max) {
      addFinding(findings, 'WORDCOUNT-SPARK-001', 'error', `$.sparks[${index}].body`, { wordCount, min: WORD_COUNT_POLICY.min, max: WORD_COUNT_POLICY.max });
    }
  }
  return records;
}

function normalizeFindings(findings) {
  const severityOrder = { blocker: 0, error: 1, warning: 2 };
  const grouped = new Map();
  for (const finding of findings) {
    const key = `${finding.severity}:${finding.id}`;
    const group = grouped.get(key) ?? { id: finding.id, severity: finding.severity, count: 0, locations: [] };
    group.count += 1;
    if (!group.locations.includes(finding.location)) group.locations.push(finding.location);
    grouped.set(key, group);
  }
  return [...grouped.values()].map((finding) => ({
    ...finding,
    locations: finding.locations.sort().slice(0, 5),
    omittedLocationCount: Math.max(0, finding.count - Math.min(finding.count, 5)),
  })).sort((left, right) => left.id.localeCompare(right.id)
    || left.locations[0].localeCompare(right.locations[0])
    || (severityOrder[left.severity] ?? 9) - (severityOrder[right.severity] ?? 9));
}

function validateContentArtifacts({ pack, learnerProjection, evaluationManifest, parseErrorIds = [] }) {
  const errors = parseErrorIds.map((id) => ({ id, location: '$' }));
  const report = (id, location) => errors.push({ id, location });
  const contract = contracts.get(pack?.schemaVersion);
  let expectedProjection;
  const packValid = Boolean(contract?.validatePack(pack));
  if (!contract) report('VERSION-UNSUPPORTED-001', '$.schemaVersion');
  else if (!packValid) {
    for (const error of contract.validatePack.errors ?? []) report('SCHEMA-001', error.instancePath || '$');
  }

  let projection = learnerProjection;
  if (packValid && !projection) {
    try { projection = projectLearnerPack(pack); }
    catch { report('PROJECTION-BUILD-001', '$'); }
  }
  if (contract && projection && !contract.validateProjection(projection)) {
    for (const error of contract.validateProjection.errors ?? []) report('PROJECTION-SCHEMA-001', error.instancePath || '$');
  }
  if (packValid && projection) {
    try { expectedProjection = projectLearnerPack(pack); }
    catch { report('PROJECTION-BUILD-001', '$'); }
    if (expectedProjection && !isDeepStrictEqual(projection, expectedProjection)) report('PROJECTION-MISMATCH-001', '$');
  }

  let evaluator = evaluationManifest;
  if (packValid && contract?.validateEvaluation && !evaluator) {
    try { evaluator = buildEvaluationManifest(pack); }
    catch { report('EVALUATOR-BUILD-001', '$'); }
  }
  if (contract?.validateEvaluation && evaluator) {
    if (!contract.validateEvaluation(evaluator)) {
      for (const error of contract.validateEvaluation.errors ?? []) report('EVALUATOR-SCHEMA-001', error.instancePath || '$');
    }
    try {
      if (!isDeepStrictEqual(evaluator, buildEvaluationManifest(pack))) report('EVALUATOR-MISMATCH-001', '$');
    } catch { report('EVALUATOR-BUILD-001', '$'); }
  }
  if (packValid && contract?.validateEvaluation && !evaluator) report('EVALUATOR-SCHEMA-001', '$');

  if (packValid) {
    const graphErrors = [];
    checkUniqueIds(pack, graphErrors);
    checkPack(pack, graphErrors);
    for (const { id, detail } of graphErrors) report(id, detail);
    const entityTypes = [
      ['arc', pack.arcs], ['edition', pack.editions], ['target', pack.targets], ['linguisticRecord', pack.linguisticRecords],
      ['template', pack.templates], ['puzzle', pack.puzzleInstances], ['spark', pack.sparks], ['highlightRef', pack.highlightRefs],
      ['reviewPrompt', pack.reviewPrompts], ['source', pack.sources], ['contentAsset', pack.contentAssets], ['evidenceLink', pack.evidenceLinks],
      ['rightsRecord', pack.rightsRecords], ['editorialReview', pack.editorialReviews], ['contentVersion', pack.contentVersions],
    ];
    const byId = new Map();
    const byTypeAndId = new Map();
    const idsSeen = new Set();
    const addEntity = (type, item, location) => {
      if (!item || typeof item.id !== 'string') return;
      if (idsSeen.has(item.id)) report('GRAPH-ID-001', location);
      idsSeen.add(item.id);
      const entries = byId.get(item.id) ?? [];
      entries.push({ type, item, location });
      byId.set(item.id, entries);
      byTypeAndId.set(`${type}:${item.id}`, item);
    };
    for (const [type, collection] of entityTypes) {
      for (const [index, item] of (collection ?? []).entries()) {
        const location = `$.${type}[${index}]`;
        addEntity(type, item, location);
        if (type !== 'puzzle') continue;
        for (const [stepIndex, step] of (item.steps ?? []).entries()) {
          const stepLocation = `$.puzzleInstances[${index}].steps[${stepIndex}]`;
          addEntity('step', step, stepLocation);
          for (const field of ['options', 'hints', 'feedbackMessages', 'answerVariants']) {
            for (const [childIndex, child] of (step[field] ?? []).entries()) addEntity(field === 'answerVariants' ? 'answerVariant' : field, child, `${stepLocation}.${field}[${childIndex}]`);
          }
          for (const [field, children] of Object.entries(step.interaction ?? {})) {
            if (!Array.isArray(children)) continue;
            for (const [childIndex, child] of children.entries()) addEntity(`interaction:${field}`, child, `${stepLocation}.interaction.${field}[${childIndex}]`);
          }
        }
      }
    }
    const hasExactly = (type, id) => (byId.get(id) ?? []).filter((entry) => entry.type === type).length === 1;
    for (const [index, link] of (pack.evidenceLinks ?? []).entries()) {
      const matching = ['target', 'linguisticRecord', 'spark', 'step', 'reviewPrompt']
        .filter((type) => hasExactly(type, link.subjectId));
      if (matching.length !== 1 || matching[0] !== link.subjectType) report('PROV-EVIDENCE-SUBJECT-001', `$.evidenceLinks[${index}].subjectId`);
      if (!hasExactly('source', link.sourceId)) report('PROV-SOURCE-REF-001', `$.evidenceLinks[${index}].sourceId`);
    }
    if (!isDeepStrictEqual(pack.arcIds, (pack.arcs ?? []).map(({ id }) => id))) report('GRAPH-PACK-REF-001', '$.arcIds');
    if (!isDeepStrictEqual(pack.editionIds, (pack.editions ?? []).map(({ id }) => id))) report('GRAPH-PACK-REF-001', '$.editionIds');
    for (const [index, arc] of (pack.arcs ?? []).entries()) for (const editionId of arc.editionIds ?? []) {
      if (!hasExactly('edition', editionId)) report('GRAPH-ARC-REF-001', `$.arcs[${index}].editionIds`);
    }
    for (const [index, edition] of (pack.editions ?? []).entries()) {
      const puzzleMatches = (pack.puzzleInstances ?? []).filter((puzzle) => puzzle.id === edition.puzzleInstanceId && puzzle.editionId === edition.id);
      const sparkMatches = (pack.sparks ?? []).filter((spark) => spark.id === edition.sparkId && spark.editionId === edition.id);
      if (puzzleMatches.length !== 1 || (pack.puzzleInstances ?? []).filter((puzzle) => puzzle.editionId === edition.id).length !== 1) report('GRAPH-PUZZLE-001', `$.editions[${index}].puzzleInstanceId`);
      if (sparkMatches.length !== 1 || (pack.sparks ?? []).filter((spark) => spark.editionId === edition.id).length !== 1) report('GRAPH-SPARK-001', `$.editions[${index}].sparkId`);
      if (edition.arcId && !pack.arcs?.find(({ id }) => id === edition.arcId)?.editionIds.includes(edition.id)) report('GRAPH-ARC-REF-001', `$.editions[${index}].arcId`);
    }
    if (pack.schemaVersion === '1.3.0') {
      if (pack.arcs.length !== 8 || pack.editions.length !== 60 || pack.puzzleInstances.length !== 60
        || pack.sparks.length !== 60 || pack.targets.length < 400 || pack.targets.length > 500
        || pack.reviewPrompts.length !== pack.targets.length * 2) report('GRAPH-CARDINALITY-001', '$');
      for (const [index, arc] of pack.arcs.entries()) {
        const ids = pack.editions.slice(index * 7, index * 7 + 7).map(({ id }) => id);
        if (arc.sequence !== index + 1 || !isDeepStrictEqual(arc.editionIds, ids)) report('GRAPH-ARC-ORDER-001', `$.arcs[${index}]`);
      }
      for (const [index, edition] of pack.editions.entries()) {
        const daily = index < 56;
        const parsed = new Date(`${edition.releaseLocalDate}T00:00:00Z`);
        if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== edition.releaseLocalDate
          || (index > 0 && edition.releaseLocalDate <= pack.editions[index - 1].releaseLocalDate)) report('GRAPH-EDITION-ORDER-001', `$.editions[${index}]`);
        if (daily ? edition.editionType !== 'daily' || edition.arcId !== pack.arcs[Math.floor(index / 7)]?.id
          || edition.newTargetIds.length < 7 || edition.newTargetIds.length > 9
          || edition.reviewPromptIds.length !== edition.newTargetIds.length * 2
          : edition.editionType !== 'synthesis' || edition.arcId !== null || edition.newTargetIds.length !== 0 || edition.reviewPromptIds.length !== 0) {
          report('GRAPH-EDITION-ARC-001', `$.editions[${index}]`);
        }
        if (daily) {
          const puzzle = pack.puzzleInstances.find(({ id }) => id === edition.puzzleInstanceId);
          const ids = puzzle?.steps.map(({ targetId }) => targetId) ?? [];
          const promptTargets = edition.reviewPromptIds.map((id) => pack.reviewPrompts.find((prompt) => prompt.id === id && prompt.introducedByEditionId === edition.id)?.targetId);
          if (new Set(ids).size !== ids.length || !isDeepStrictEqual(ids, edition.newTargetIds)
            || promptTargets.length !== ids.length * 2 || ids.some((id) => promptTargets.filter((targetId) => targetId === id).length !== 2)) report('GRAPH-EDITION-OWNERSHIP-001', `$.editions[${index}]`);
        }
      }
      for (const [index, puzzle] of pack.puzzleInstances.entries()) {
        if (!isDeepStrictEqual(puzzle.stepIds, puzzle.steps.map(({ id }) => id))
          || !isDeepStrictEqual(puzzle.targetIds, puzzle.steps.map(({ targetId }) => targetId))
          || puzzle.steps.some((step, i) => step.sequence !== i + 1 || !hasExactly('target', step.targetId))) report('GRAPH-STEP-001', `$.puzzleInstances[${index}]`);
      }
      for (const [index, target] of pack.targets.entries()) {
        const records = pack.linguisticRecords.filter(({ targetId }) => targetId === target.id);
        if (records.length < 2 || records.length > 3) report('GRAPH-LINGUISTIC-CARDINALITY-001', `$.targets[${index}]`);
        const prompts = pack.reviewPrompts.filter(({ targetId }) => targetId === target.id);
        const contexts = new Set(prompts.map(({ transferContext }) => transferContext.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('en')));
        if (prompts.length !== 2 || contexts.size !== 2) report('GRAPH-TRANSFER-001', `$.targets[${index}]`);
      }
      for (const template of pack.templates) {
        if (pack.puzzleInstances.filter(({ templateRef }) => templateRef.id === template.id && templateRef.version === template.version).length !== 15) report('GRAPH-TEMPLATE-DISTRIBUTION-001', '$.templates');
      }
    }
    const allSteps = (pack.puzzleInstances ?? []).flatMap((puzzle) => puzzle.steps ?? []);
    for (const [index, target] of (pack.targets ?? []).entries()) {
      if (allSteps.filter((step) => step.id === target.introducedByStepId && step.targetId === target.id).length !== 1) report('GRAPH-TARGET-REF-001', `$.targets[${index}].introducedByStepId`);
      if ((pack.reviewPrompts ?? []).filter((prompt) => prompt.targetId === target.id).length !== (pack.schemaVersion === '1.3.0' ? 2 : 1)) report('GRAPH-TRANSFER-REF-001', `$.targets[${index}]`);
    }
    for (const [index, record] of (pack.linguisticRecords ?? []).entries()) if (!hasExactly('target', record.targetId)) {
      report('GRAPH-RECORD-REF-001', `$.linguisticRecords[${index}].targetId`);
    }
    for (const [index, prompt] of (pack.reviewPrompts ?? []).entries()) {
      if (!hasExactly('target', prompt.targetId) || !hasExactly('edition', prompt.introducedByEditionId)) report('GRAPH-TRANSFER-REF-001', `$.reviewPrompts[${index}]`);
    }

    const rightsReferenceCounts = new Map();
    for (const collectionName of ['sources', 'contentAssets']) {
      for (const [index, subject] of (pack[collectionName] ?? []).entries()) {
        for (const [refIndex, id] of (subject.rightsRecordIds ?? []).entries()) {
          const references = rightsReferenceCounts.get(id) ?? [];
          references.push({ location: `$.${collectionName}[${index}].rightsRecordIds[${refIndex}]`, subjectId: subject.id, subjectType: collectionName === 'sources' ? 'sourceRecord' : 'contentAsset' });
          rightsReferenceCounts.set(id, references);
        }
      }
    }
    const eligibleRightsBySubject = new Map();
    for (const [index, record] of (pack.rightsRecords ?? []).entries()) {
      const subjectType = record.subjectType === 'sourceRecord' ? 'source' : record.subjectType === 'contentAsset' ? 'contentAsset' : null;
      if (!subjectType || !hasExactly(subjectType, record.subjectId)) report('PROV-RIGHTS-SUBJECT-001', `$.rightsRecords[${index}].subjectId`);
      const referenceCount = rightsReferenceCounts.get(record.id)?.length ?? 0;
      const references = rightsReferenceCounts.get(record.id) ?? [];
      if (referenceCount > 1) report('PROV-RIGHTS-MULTI-001', `$.rightsRecords[${index}]`);
      if (referenceCount !== 1) report('PROV-RIGHTS-REF-001', `$.rightsRecords[${index}]`);
      if (references.some((reference) => reference.subjectType !== record.subjectType || reference.subjectId !== record.subjectId)) report('PROV-RIGHTS-SUBJECT-001', `$.rightsRecords[${index}].subjectId`);
      if (record.status === 'eligible') {
        const key = `${record.subjectType}:${record.subjectId}`;
        eligibleRightsBySubject.set(key, (eligibleRightsBySubject.get(key) ?? 0) + 1);
      }
    }
    if ([...eligibleRightsBySubject.values()].some((count) => count > 1)) report('PROV-RIGHTS-MULTI-001', '$.rightsRecords');

    const reviewSubjects = new Map([
      ['target', pack.targets ?? []], ['linguisticRecord', pack.linguisticRecords ?? []], ['spark', pack.sparks ?? []],
      ['reviewPrompt', pack.reviewPrompts ?? []], ['step', (pack.puzzleInstances ?? []).flatMap((puzzle) => puzzle.steps ?? [])],
      ['answerVariant', (pack.puzzleInstances ?? []).flatMap((puzzle) => (puzzle.steps ?? []).flatMap((step) => step.answerVariants ?? []))],
    ]);
    for (const [index, review] of (pack.editorialReviews ?? []).entries()) {
      const matches = (reviewSubjects.get(review.subjectType) ?? []).filter((item) => item.id === review.subjectId);
      if (matches.length !== 1) report('REVIEW-SUBJECT-001', `$.editorialReviews[${index}].subjectId`);
    }
    for (const [subjectType, subjects] of reviewSubjects) {
      for (const [index, subject] of subjects.entries()) {
        for (const [reviewIndex, reviewId] of (subject.editorialReviewIds ?? []).entries()) {
          const matches = (pack.editorialReviews ?? []).filter((review) => review.id === reviewId);
          const location = `$.${subjectType}[${index}].editorialReviewIds[${reviewIndex}]`;
          if (matches.length !== 1) report('REVIEW-REF-001', location);
          else if (matches[0].subjectType !== subjectType || matches[0].subjectId !== subject.id) report('REVIEW-SUBJECT-001', location);
        }
      }
    }

    const sparkById = new Map((pack.sparks ?? []).map((spark) => [spark.id, spark]));
    const highlightRefsById = new Map((pack.highlightRefs ?? []).map((ref) => [ref.id, ref]));
    for (const [index, spark] of (pack.sparks ?? []).entries()) for (const refId of spark.highlightRefIds ?? []) {
      const matches = (pack.highlightRefs ?? []).filter((ref) => ref.id === refId && ref.sparkId === spark.id);
      if (matches.length !== 1) report('GRAPH-HIGHLIGHT-REF-001', `$.sparks[${index}].highlightRefIds`);
    }
    for (const [index, ref] of (pack.highlightRefs ?? []).entries()) {
      const spark = sparkById.get(ref.sparkId);
      if (!spark || !hasExactly('target', ref.targetId) || ref.endOffset <= ref.startOffset || ref.endOffset > [...spark.body].length
        || sha256(spark.body) !== ref.bodyChecksum || spark.body.normalize('NFC') !== spark.body || !spark.highlightRefIds.includes(ref.id)
        || highlightRefsById.get(ref.id)?.sparkId !== spark.id) {
        report('GRAPH-HIGHLIGHT-001', `$.highlightRefs[${index}]`);
      }
    }

    if (['1.1.0', '1.2.0', '1.3.0'].includes(pack.schemaVersion)) {
      const versionsByEntity = new Map();
      for (const [index, version] of (pack.contentVersions ?? []).entries()) {
        const entity = version.entityType === 'pack' ? pack : byTypeAndId.get(`${version.entityType}:${version.entityId}`);
        if (!entity) { report('VERSION-REF-001', `$.contentVersions[${index}]`); continue; }
        const entityKey = `${version.entityType}:${version.entityId}`;
        const entityVersions = versionsByEntity.get(entityKey) ?? [];
        if (entityVersions.includes(version.entityVersion)) report('VERSION-DUPLICATE-001', `$.contentVersions[${index}].entityVersion`);
        entityVersions.push(version.entityVersion);
        versionsByEntity.set(entityKey, entityVersions);
        if (version.entityType === 'pack' && version.entityVersion !== pack.packVersion) report('VERSION-REF-001', `$.contentVersions[${index}].entityVersion`);
        try {
          const checksum = version.entityType === 'pack' ? packContentChecksum(pack) : canonicalChecksum(entity);
          if (checksum !== version.checksum) report('VERSION-CHECKSUM-001', `$.contentVersions[${index}].checksum`);
        } catch { report('VERSION-CHECKSUM-001', `$.contentVersions[${index}].checksum`); }
      }
      const packVersions = (pack.contentVersions ?? []).filter((version) => version.entityType === 'pack' && version.entityId === pack.packId && version.entityVersion === pack.packVersion);
      if (packVersions.length !== 1) report('VERSION-CARDINALITY-001', '$.contentVersions');
      for (const [index, puzzle] of (pack.puzzleInstances ?? []).entries()) {
        const versions = (pack.contentVersions ?? []).filter((version) => version.entityType === 'puzzle' && version.entityId === puzzle.id);
        if (versions.length !== 1) report('VERSION-PUZZLE-CARDINALITY-001', `$.puzzleInstances[${index}]`);
      }
    }

    for (const [index, puzzle] of (pack.puzzleInstances ?? []).entries()) {
      const templates = (pack.templates ?? []).filter(({ id, version }) => id === puzzle.templateRef.id && version === puzzle.templateRef.version);
      if (['1.1.0', '1.2.0', '1.3.0'].includes(pack.schemaVersion) && templates.length !== 1) report('INTERACTION-TEMPLATE-001', `$.puzzleInstances[${index}].templateRef`);
      for (const [stepIndex, step] of (puzzle.steps ?? []).entries()) {
        const location = `$.puzzleInstances[${index}].steps[${stepIndex}]`;
        if (!step.interaction) continue;
        if (templates[0]?.interactionKind && step.interaction.kind !== templates[0].interactionKind) report('INTERACTION-TEMPLATE-001', `${location}.interaction.kind`);
        const decisions = new Map();
        const feedbackIds = new Set((step.feedbackMessages ?? []).map(({ id }) => id));
        for (const [answerIndex, answer] of (step.answerVariants ?? []).entries()) {
          if (answer.response.kind !== step.interaction.kind) report('INTERACTION-ANSWER-KIND-001', `${location}.answerVariants[${answerIndex}].response.kind`);
          if (answer.feedbackRefId && !feedbackIds.has(answer.feedbackRefId)) report('FEEDBACK-REF-001', `${location}.answerVariants[${answerIndex}].feedbackRefId`);
          const identity = typedResponseIdentity(answer.response);
          if (identity === null) report('INTERACTION-ANSWER-IDENTITY-001', `${location}.answerVariants[${answerIndex}].response`);
          if (identity && decisions.has(identity) && decisions.get(identity) !== answer.decision) report('INTERACTION-ANSWER-CONFLICT-001', `${location}.answerVariants[${answerIndex}]`);
          if (identity) decisions.set(identity, answer.decision);
        }
      }
    }
  }

  return {
    errors,
    templateAssignments: list(pack?.puzzleInstances).reduce((counts, puzzle) => {
      const id = puzzle?.templateRef?.id ?? 'unknown';
      counts[id] = (counts[id] ?? 0) + 1;
      return counts;
    }, {}),
  };
}

export function auditContentPack({ pack, learnerProjection, evaluationManifest, parseErrorIds = [] }) {
  const schema = validateContentArtifacts({ pack, learnerProjection, evaluationManifest, parseErrorIds });
  const findings = schema.errors.map(({ id, location }) => ({ id, severity: 'error', location }));
  if (pack && typeof pack === 'object') {
    if (containsIllFormedUnicode(pack)) addFinding(findings, 'CONTENT-UNICODE-001', 'error', '$');
    auditUnicode(pack, findings);
    auditProvenance(pack, findings);
  }
  const wordCounts = pack && typeof pack === 'object' ? auditWordCounts(pack, findings) : [];
  const normalizedFindings = normalizeFindings(findings);
  const blockers = normalizedFindings.filter(({ severity }) => severity === 'blocker').length;
  const errors = normalizedFindings.filter(({ severity }) => severity === 'error').length;
  const structuralExclusions = new Set(['PROV-ATTRIBUTION-001', 'PROV-USAGE-001', 'WORDCOUNT-SPARK-001']);
  const structuralErrors = normalizedFindings.some(({ id, severity }) => severity === 'error' && !structuralExclusions.has(id));
  return {
    structuralStatus: structuralErrors ? 'fail' : 'pass',
    candidateStatus: structuralErrors || blockers || errors ? 'blocked' : 'recorded-fields-clear',
    errorIds: [...new Set(normalizedFindings.filter(({ severity }) => severity === 'error').map(({ id }) => id))].sort(),
    blockerIds: [...new Set(normalizedFindings.filter(({ severity }) => severity === 'blocker').map(({ id }) => id))].sort(),
    findings: normalizedFindings,
    wordCounts,
    templateAssignments: schema.templateAssignments,
  };
}

function readStandaloneJson(filename, kind, schemaVersion) {
  const bytes = readFileSync(filename);
  const parsed = parseArtifact(bytes, kind, schemaVersion);
  return { bytes, sha256: sha256(bytes), value: parsed.value, parseErrorIds: parsed.errorIds };
}

export function auditStandaloneFiles({ packPath, projectionPath, evaluatorPath }) {
  const packInput = readStandaloneJson(packPath, 'CONTENT');
  const pack = packInput.value;
  const projectionInput = projectionPath ? readStandaloneJson(projectionPath, 'PROJECTION', pack?.schemaVersion) : null;
  const evaluatorInput = evaluatorPath ? readStandaloneJson(evaluatorPath, 'EVALUATOR', pack?.schemaVersion) : null;
  let projection = projectionInput?.value;
  let evaluator = evaluatorInput?.value;
  if (!projection && pack && acceptedVersions.has(pack.schemaVersion)) {
    try { projection = projectLearnerPack(pack); } catch { /* schema findings explain invalid source packs */ }
  }
  if (!evaluator && pack && ['1.1.0', '1.2.0', '1.3.0'].includes(pack.schemaVersion)) {
    try { evaluator = buildEvaluationManifest(pack); } catch { /* schema findings explain invalid source packs */ }
  }
  const parseErrorIds = [
    ...packInput.parseErrorIds,
    ...(projectionInput?.parseErrorIds ?? []),
    ...(evaluatorInput?.parseErrorIds ?? []),
  ];
  const result = auditContentPack({ pack, learnerProjection: projection, evaluationManifest: evaluator, parseErrorIds });
  const files = [
    { role: 'pack', path: relativePath(path.resolve(packPath)), sha256: packInput.sha256 },
    ...(projectionInput ? [{ role: 'learnerProjection', path: relativePath(path.resolve(projectionPath)), sha256: projectionInput.sha256 }] : []),
    ...(evaluatorInput ? [{ role: 'evaluationManifest', path: relativePath(path.resolve(evaluatorPath)), sha256: evaluatorInput.sha256 }] : []),
  ];
  return { result, files };
}

export function standaloneExitCode(result) {
  if (result.structuralStatus === 'fail') return 1;
  if (result.candidateStatus === 'blocked') return 2;
  return 0;
}
