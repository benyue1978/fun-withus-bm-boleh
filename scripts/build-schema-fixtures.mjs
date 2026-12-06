import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const output = path.resolve('content/schema/fixtures');
mkdirSync(output, { recursive: true });
const checksum = (value) => createHash('sha256').update(value).digest('hex');
const editionId = (n) => `edition-${String(n).padStart(2, '0')}`;
const targetId = (n) => `target-${String(n).padStart(3, '0')}`;
const templateIds = ['choice.v1', 'recall.v1', 'reorder.v1', 'dialogue.v1'];
const templates = templateIds.map((id, i) => ({
  id, version: 1, inputKind: ['choice', 'text', 'sequence', 'choice'][i],
  normalizationPolicy: ['exact-option-key', 'nfc-trim-lower', 'exact-sequence', 'exact-option-key'][i],
  evaluationPolicy: ['single-correct', 'accepted-answer-set', 'exact-order', 'single-correct'][i],
  a11yContract: ['semantic-options', 'labeled-text-input', 'keyboard-reorder', 'semantic-options'][i],
}));

const arcs = Array.from({ length: 4 }, (_, i) => ({
  id: `arc-${i + 1}`, title: `Synthetic arc ${i + 1}`, sequence: i + 1,
  editionIds: Array.from({ length: 7 }, (_, j) => editionId(i * 7 + j + 1)),
}));

const editions = [];
const targets = [];
const linguisticRecords = [];
const puzzleInstances = [];
const sparks = [];
const highlightRefs = [];
const reviewPrompts = [];
const sources = [];
const evidenceLinks = [];
const rightsRecords = [];
const editorialReviews = [];

for (let day = 1; day <= 30; day += 1) {
  const eid = editionId(day);
  const daily = day <= 28;
  const arcNumber = daily ? Math.ceil(day / 7) : null;
  const firstTarget = daily ? (day - 1) * 5 + 1 : ((day - 29) * 5 + 1);
  const stepIds = Array.from({ length: 5 }, (_, i) => `${eid}-step-${i + 1}`);
  const targetIds = Array.from({ length: 5 }, (_, i) => targetId(firstTarget + i));
  const templateIndex = (day - 1) % 4;
  const templateId = templateIds[templateIndex];

  editions.push({
    id: eid, releaseLocalDate: day <= 28 ? `2027-02-${String(day).padStart(2, '0')}` : `2027-03-0${day - 28}`,
    editionType: daily ? 'daily' : 'synthesis', arcId: daily ? `arc-${arcNumber}` : null,
    puzzleInstanceId: `${eid}-puzzle`, sparkId: `${eid}-spark`,
    newTargetIds: daily ? targetIds : [],
    reviewPromptIds: daily ? targetIds.map((_, i) => `${eid}-review-${i + 1}`) : [],
  });

  const steps = targetIds.map((tid, i) => {
    const sid = stepIds[i];
    return {
      id: sid, sequence: i + 1, targetId: tid,
      prompt: `Synthetic prompt ${sid}`,
      options: [
        { id: `${sid}-option-a`, label: 'Synthetic correct choice', correct: true, rationale: 'Synthetic rationale.' },
        { id: `${sid}-option-b`, label: 'Synthetic distractor', correct: false, rationale: 'Synthetic rationale.' },
      ],
      answerVariants: [{ id: `${sid}-answer-1`, normalizedValue: 'synthetic', decision: 'accept', rationale: 'Synthetic rationale.' }],
    };
  });
  puzzleInstances.push({
    id: `${eid}-puzzle`, editionId: eid,
    templateRef: { id: templateId, version: 1 },
    authoringLocale: 'en-MY', learningLocale: 'ms-MY',
    prompt: `Synthetic puzzle prompt for ${eid}`,
    stepIds, targetIds, steps,
  });

  const body = `Synthetic Spark narrative for ${eid}.`;
  sparks.push({ id: `${eid}-spark`, editionId: eid, title: `Synthetic Spark ${day}`,
    body, highlightRefIds: [`${eid}-highlight-1`], evidenceLinkIds: [`${eid}-spark-evidence`] });
  highlightRefs.push({ id: `${eid}-highlight-1`, sparkId: `${eid}-spark`, targetId: targetIds[0],
    locale: 'ms-MY', startOffset: 10, endOffset: 15, bodyChecksum: checksum(body) });

  for (let i = 0; i < targetIds.length; i += 1) {
    const tid = targetIds[i];
    const sid = stepIds[i];
    if (!daily) continue;
    if (daily) reviewPrompts.push({ id: `${eid}-review-${i + 1}`, targetId: tid,
      transferContext: `Synthetic transfer context for ${tid}.`, answerModel: 'Synthetic response model.',
      introducedByEditionId: eid });

    const target = { id: tid, kind: 'expression', forms: [`synthetic-${tid}`],
      glosses: [{ locale: 'en', text: `Synthetic gloss ${tid}.` }], register: ['unreviewed'], region: ['unspecified'],
      introducedByStepId: sid, evidenceLinkIds: [`${tid}-target-evidence`] };
    targets.push(target);

    for (let recordN = 1; recordN <= 2; recordN += 1) {
      const rid = `${tid}-ling-${recordN}`;
      linguisticRecords.push({ id: rid, targetId: tid, kind: recordN === 1 ? 'example' : 'usage-note',
        locale: 'en', text: `Synthetic language record ${rid}.`, context: `Synthetic context ${rid}.`,
        evidenceLinkIds: [`${rid}-evidence`] });
    }

    const sourceId = `${tid}-source`;
    const rightsId = `${tid}-rights`;
    sources.push({ id: sourceId, title: `Synthetic source for ${tid}`, creatorAttribution: 'Synthetic fixture generator',
      publisher: 'Synthetic only', canonicalUrl: null, publishedAt: null, accessDate: '2026-12-07',
      attributionText: 'Synthetic test data; no external source.', usageMode: 'synthetic-test-only',
      rightsRecordIds: [rightsId] });
    rightsRecords.push({ id: rightsId, subjectType: 'sourceRecord', subjectId: sourceId,
      licenseOrConsent: 'not-applicable-synthetic', attribution: 'Synthetic only', permittedUses: [],
      status: 'unknown' });
    evidenceLinks.push({ id: `${tid}-target-evidence`, subjectType: 'target', subjectId: tid,
      sourceId, claim: 'Synthetic fixture integrity only.', locator: 'generated fixture' });
    for (let recordN = 1; recordN <= 2; recordN += 1) {
      const rid = `${tid}-ling-${recordN}`;
      evidenceLinks.push({ id: `${rid}-evidence`, subjectType: 'linguisticRecord', subjectId: rid,
        sourceId, claim: 'Synthetic fixture integrity only.', locator: 'generated fixture' });
    }
  }
  evidenceLinks.push({ id: `${eid}-spark-evidence`, subjectType: 'spark', subjectId: `${eid}-spark`,
    sourceId: `${targetIds[0]}-source`, claim: 'Synthetic fixture integrity only.', locator: 'generated fixture' });
}
const pack = {
  format: 'bm-boleh-content-pack', schemaVersion: '1.0.0', packId: 'synthetic-conformance-pack',
  packVersion: '1.0.0', locale: 'en-MY', editionTimezone: 'Asia/Kuala_Lumpur', editionReleaseLocalTime: '00:00',
  arcIds: arcs.map((arc) => arc.id), editionIds: editions.map((edition) => edition.id),
  arcs, editions, targets, linguisticRecords, templates, puzzleInstances, sparks, highlightRefs,
  reviewPrompts, sources, contentAssets: [], evidenceLinks, rightsRecords, editorialReviews,
  contentVersions: [{ id: 'pack-version-1', packId: 'synthetic-conformance-pack', entityType: 'pack',
    entityId: 'synthetic-conformance-pack', entityVersion: '1.0.0', checksum: checksum('synthetic-pack-v1'),
    status: 'draft' }],
};

function learnerProjection(sourcePack) {
  return {
    format: sourcePack.format, schemaVersion: sourcePack.schemaVersion, packId: sourcePack.packId,
    packVersion: sourcePack.packVersion, locale: sourcePack.locale,
    editionTimezone: sourcePack.editionTimezone, editionReleaseLocalTime: sourcePack.editionReleaseLocalTime,
    editions: sourcePack.editions.map(({ id, releaseLocalDate, editionType, arcId, puzzleInstanceId, sparkId }) =>
      ({ id, releaseLocalDate, editionType, arcId, puzzleInstanceId, sparkId })),
    targets: sourcePack.targets.map(({ id, kind, forms, glosses, register, region }) => ({ id, kind, forms, glosses, register, region })),
    puzzles: sourcePack.puzzleInstances.map(({ id, editionId, templateRef, authoringLocale, learningLocale, prompt, steps }) => ({
      id, editionId, templateRef, authoringLocale, learningLocale, prompt,
      steps: steps.map(({ id, sequence, targetId, prompt: stepPrompt, options }) => ({ id, sequence, targetId, prompt: stepPrompt, options })),
    })),
    sparks: sourcePack.sparks.map(({ id, editionId, title, body, highlightRefIds }) => ({ id, editionId, title, body, highlightRefIds })),
    reviewPrompts: sourcePack.reviewPrompts.map(({ id, targetId, transferContext, answerModel, introducedByEditionId }) =>
      ({ id, targetId, transferContext, answerModel, introducedByEditionId })),
  };
}

const definitions = [{ name: 'valid-complete-pack.json', mutations: [], expected: { pass: true, errorIds: [] } }];
const invalids = [
  ['invalid-arc-cardinality.json', [{ op: 'remove-last', path: '/pack/arcs' }], ['GRAPH-ARC-001', 'GRAPH-EDITION-ARC-001', 'GRAPH-PACK-REF-001']],
  ['invalid-template-reference.json', [{ op: 'replace', path: '/pack/puzzleInstances/0/templateRef/id', value: 'day08-unresolved' }], 'GRAPH-TEMPLATE-001'],
  ['invalid-transfer-cardinality.json', [{ op: 'remove-last', path: '/pack/reviewPrompts' }], ['GRAPH-TRANSFER-001', 'GRAPH-EDITION-REF-001']],
  ['invalid-evidence-subject.json', [{ op: 'replace', path: '/pack/evidenceLinks/0/subjectId', value: 'missing-target' }], ['PROV-SUBJECT-001', 'PROV-LINK-001']],
  ['invalid-schema-type.json', [{ op: 'replace', path: '/pack/locale', value: 42 }], 'SCHEMA-001'],
  ['invalid-projection-workflow-field.json', [{ op: 'replace', path: '/learnerProjection/editions/0/status', value: 'released' }], ['PROJECTION-ALLOWLIST-001', 'PROJECTION-INTERNAL-001', 'PROJECTION-SCHEMA-001']],
];
for (const [name, mutations, errorIds] of invalids) definitions.push({ name, mutations, expected: { pass: false, errorIds: Array.isArray(errorIds) ? errorIds : [errorIds] } });

for (const definition of definitions) {
  const fixture = definition.expected.pass
    ? { fixtureId: path.basename(definition.name, '.json'), pack, learnerProjection: learnerProjection(pack), expected: definition.expected }
    : { fixtureId: path.basename(definition.name, '.json'), baseFixture: 'valid-complete-pack.json', mutations: definition.mutations, expected: definition.expected };
  writeFileSync(path.join(output, definition.name), `${JSON.stringify(fixture, null, 2)}\n`);
}
