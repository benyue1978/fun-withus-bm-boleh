import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { canonicalChecksum, packContentChecksum } from '../../scripts/canonical-content.mjs';
import { projectLearnerPack, buildEvaluationManifest } from '../../scripts/public-contract-v1.3.mjs';
import { bindWordChallenges } from '../../scripts/word-challenge-descriptors.mjs';
import { auditContentPack } from '../content-audit/public-v1.3.mjs';
import { assertCleanProjection } from '../content-release/public-v2-gate.mjs';
import { normalizeCurriculumTemplates } from './normalize-curriculum-templates.mjs';
import { curriculumTemplatePlan } from './curriculum-template-plan.mjs';
import { validateBoundedBatch } from './bounded-batch-v1.1.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const lesson = n => 'l' + String(n).padStart(2, '0');
const fail = code => { throw new Error('Candidate assembly blocked: ' + code); };
const requiredLenses = ['language-source-evidence', 'static-graph-answer-integrity',
  'temporal-release-review-state', 'learner-journey-transfer-recovery', 'process-portable-handoff'];

// Pins are supplied by the coordinator. Byte checks cannot authenticate the
// people or the observations recorded by the coordinator.
export function assemblePublicCandidate(entries, read) {
  if (!Array.isArray(entries) || entries.length !== 9) fail('BATCH-COUNT');
  const pin = p => {
    try {
      if (!p || typeof p.path !== 'string' || !/^[a-f0-9]{64}$/.test(p.sha256)
        || typeof p.revision !== 'string' || !p.revision) throw new Error();
      const bytes = read(p.path);
      if (hash(bytes) !== p.sha256) throw new Error();
      return bytes;
    } catch { fail('STALE-PIN'); }
  };
  const batches = [], descriptors = [];
  for (const [index, entry] of entries.entries()) {
    let batch, receipt, words;
    try {
      batch = JSON.parse(pin(entry.batch));
      receipt = JSON.parse(pin(entry.receipt));
      words = JSON.parse(pin(entry.wordChallenges));
    } catch { fail('RECORD'); }
    if (batch.contractVersion !== '1.1.0' || batch.kind !== (index < 8 ? 'daily' : 'synthesis'))
      fail('BATCH-KIND');
    const expected = index < 8 ? Array.from({ length: 7 }, (_, i) => lesson(index * 7 + i + 1))
      : Array.from({ length: 4 }, (_, i) => lesson(57 + i));
    if (!isDeepStrictEqual(batch.pack.editionIds, expected)) fail('BATCH-ORDER');
    if (batches.some(b => b.scopeId === batch.scopeId)) fail('DUPLICATE-SCOPE');
    if (receipt.scopeId !== batch.scopeId || receipt.batchSha256 !== entry.batch.sha256
      || receipt.reviewerId !== batch.handoff.reviewerId || receipt.reviewerId === batch.handoff.authorId
      || receipt.reviewerRunId !== batch.handoff.reviewerRunId
      || receipt.reviewerTraceSha256 !== batch.handoff.reviewerTrace.sha256
      || receipt.disposition !== 'accepted' || receipt.verdict !== 'pass'
      || !Array.isArray(receipt.lenses) || !requiredLenses.every(l => receipt.lenses.includes(l))
      || !Array.isArray(receipt.findings) || receipt.findings.some(f =>
        ['S1', 'S2'].includes(f.severity) && f.disposition !== 'verified')
      || typeof receipt.evidenceReference !== 'string' || !receipt.evidenceReference)
      fail('REVIEW-RECEIPT');
    if (index === 8) {
      if (!Array.isArray(batch.acceptedBatches) || batch.acceptedBatches.length !== 8
        || entries.slice(0, 8).some((e, i) =>
          !isDeepStrictEqual(batch.acceptedBatches[i], { ...e.batch, reviewReceipt: e.receipt })))
        fail('SYNTHESIS-DEPENDENCIES');
    }
    const validation = validateBoundedBatch(batch, read);
    if (validation.status !== 'valid-internal-batch') fail('BOUNDED-' + JSON.stringify(validation.errors.slice(0, 3)));
    try { descriptors.push(...bindWordChallenges(words, projectLearnerPack(batch.pack))); }
    catch { fail('WORD-CHALLENGES ' + index); }
    batches.push(batch);
  }
  const first = batches[0].pack;
  const pack = { format: first.format, schemaVersion: '1.3.0', packId: 'bm-boleh-public-candidate-v1',
    packVersion: '1.3.0', locale: first.locale, editionTimezone: first.editionTimezone,
    editionReleaseLocalTime: first.editionReleaseLocalTime, arcIds: [], editionIds: [], arcs: [], editions: [],
    targets: [], linguisticRecords: [], templates: first.templates, puzzleInstances: [], sparks: [],
    highlightRefs: [], reviewPrompts: [], sources: [], contentAssets: [], evidenceLinks: [],
    rightsRecords: [], editorialReviews: [], contentVersions: [] };
  const sourceMap = [];
  for (const [index, batch] of batches.entries()) {
    const p = batch.pack, prefix = 'b' + String(index + 1).padStart(2, '0') + '-';
    if (p.schemaVersion !== pack.schemaVersion || p.locale !== pack.locale
      || p.editionTimezone !== pack.editionTimezone || p.editionReleaseLocalTime !== pack.editionReleaseLocalTime
      || !isDeepStrictEqual(p.templates, pack.templates) || p.contentAssets.length) fail('INCOMPATIBLE-BATCH');
    const sourceIds = new Map(p.sources.map(s => [s.id, prefix + s.id]));
    const rightsIds = new Map(p.rightsRecords.map(r => [r.id, prefix + r.id]));
    for (const [oldId, newId] of sourceIds) sourceMap.push({ scopeId: batch.scopeId, oldId, newId });
    for (const s of p.sources) pack.sources.push({ ...s, id: sourceIds.get(s.id),
      rightsRecordIds: s.rightsRecordIds.map(id => rightsIds.get(id)) });
    for (const r of p.rightsRecords) {
      if (r.subjectType !== 'sourceRecord' || !sourceIds.has(r.subjectId)) fail('RIGHTS-REFERENCE');
      pack.rightsRecords.push({ ...r, id: rightsIds.get(r.id), subjectId: sourceIds.get(r.subjectId) });
    }
    for (const e of p.evidenceLinks) {
      if (!sourceIds.has(e.sourceId)) fail('SOURCE-REFERENCE');
      pack.evidenceLinks.push({ ...e, sourceId: sourceIds.get(e.sourceId) });
    }
    for (const group of ['arcIds', 'editionIds', 'arcs', 'editions', 'targets', 'linguisticRecords',
      'puzzleInstances', 'sparks', 'highlightRefs', 'reviewPrompts', 'editorialReviews']) pack[group].push(...p[group]);
    for (const v of p.contentVersions) {
      if (v.entityType === 'pack') continue;
      if (v.entityType !== 'puzzle') fail('UNSUPPORTED-VERSION');
      pack.contentVersions.push({ ...v, packId: pack.packId });
    }
  }
  const adaptations = normalizeCurriculumTemplates(pack);
  for (const adaptation of adaptations) {
    const version = pack.contentVersions.find(v => v.entityType === 'puzzle' && v.entityId === adaptation.puzzleId);
    if (!version) fail('PUZZLE-VERSION');
    version.checksum = canonicalChecksum(pack.puzzleInstances.find(p => p.id === adaptation.puzzleId));
  }
  for (const adaptation of adaptations) adaptation.reviewStatus = 'independent-semantic-review-required';
  const plannedChallenges = curriculumTemplatePlan.filter(p => p.challengeKind);
  if (descriptors.length !== plannedChallenges.length || plannedChallenges.some(p =>
    !descriptors.some(d => d.editionId === p.editionId && d.kind === p.challengeKind))) fail('CHALLENGE-COVERAGE');
  pack.contentVersions.unshift({ id: 'candidate-pack-version', packId: pack.packId, entityType: 'pack',
    entityId: pack.packId, entityVersion: pack.packVersion, checksum: packContentChecksum(pack), status: 'immutable' });
  const learnerProjection = projectLearnerPack(pack), evaluationManifest = buildEvaluationManifest(pack);
  const audit = validateFullCandidate(pack, learnerProjection, evaluationManifest);
  assertCleanProjection(learnerProjection);
  const bound = bindWordChallenges(descriptors.map(d => ({ ...d, pack: {
    schemaVersion: pack.schemaVersion, packId: pack.packId, packVersion: pack.packVersion,
    checksum: packContentChecksum(pack) } })), learnerProjection);
  return { pack, learnerProjection, evaluationManifest, wordChallenges: bound, sourceMap, adaptations,
    checksum: packContentChecksum(pack), auditBlockers: audit.blockerIds, status: 'internal-candidate-only' };
}

export function validateFullCandidate(pack, learnerProjection = projectLearnerPack(pack),
  evaluationManifest = buildEvaluationManifest(pack)) {
  if (pack.editorialReviews.some(r => r.decision !== 'approve')) fail('EDITORIAL-DECISION');
  const audit = auditContentPack({ pack, learnerProjection, evaluationManifest });
  // Agent batch acceptance cannot be promoted into per-subject editorial approval.
  // Missing editorial records stay visible as a blocker for public release.
  if (audit.structuralStatus !== 'pass' || audit.errorIds.length
    || audit.blockerIds.some(id => id !== 'REVIEW-STATUS-001'))
    fail('FULL-GATE ' + JSON.stringify(audit.findings.slice(0, 12)));
  return audit;
}
