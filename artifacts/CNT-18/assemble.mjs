import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import process from 'node:process';
import console from 'node:console';
import { canonicalChecksum, packContentChecksum } from '../../scripts/canonical-content.mjs';
import { applyPuzzleBalance } from '../CNT-19/apply.mjs';
import { applyTransportTransfer } from '../CNT-25/apply.mjs';
import { applyAnswerIntegrity } from '../CNT-26/apply.mjs';
import { applyTransferModels } from '../CNT-27/apply.mjs';
import { applyAnswerRoutes } from '../CNT-28/apply.mjs';

const dir = 'artifacts/CNT-18';
const packPath = 'content/packs/bm-boleh-internal-v1.json';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const clone = v => globalThis.structuredClone(v);
const emit = (p, value) => {
  const bytes = JSON.stringify(value, null, 2) + '\n';
  if (process.argv.includes('--check')) assert.equal(readFileSync(p, 'utf8'), bytes, 'Stale output ' + p);
  else writeFileSync(p, bytes);
};
const pins = read(dir + '/input-revisions.json');
for (const pin of pins) assert.equal(sha(pin.path), pin.sha256, 'Changed input ' + pin.path);
const drafts = pins.filter(p => p.path.startsWith('content/drafts/')).map(p => read(p.path));
let graph = {};
for (const draft of [...drafts, ...pins.filter(p => p.path.endsWith("provenance-overlay.json")).map(p => read(p.path))])
  for (const [key, value] of Object.entries(draft))
  if (Array.isArray(value)) (graph[key] ??= []).push(...value);
for (const [apply, file] of [
  [applyPuzzleBalance, 'cnt-19-template-balance'], [applyTransportTransfer, 'cnt-25-transport-transfer'],
  [applyAnswerIntegrity, 'cnt-26-answer-integrity'], [applyTransferModels, 'cnt-27-transfer-models'],
  [applyAnswerRoutes, 'cnt-28-answer-routes'],
]) graph = apply(graph, read('content/overrides/' + file + '.json'));

const sidecarPaths = [20, 21, 22, 23, 24].map(n => 'artifacts/CNT-' + n + '/' + ([20, 23].includes(n) ? 'sidecar' : 'evidence') + '.json');
const sidecars = sidecarPaths.map(read);
const typeName = t => ({ linguistic: 'linguisticRecord', transfer: 'reviewPrompt', highlight: 'highlightRef' })[t] ?? t;
const reviews = new Map();
for (let i = 0; i < sidecars.length; i++) for (const record of sidecars[i].records) {
  const type = typeName(record.subjectType), key = type + ':' + record.subjectId;
  const digest = record.objectSha256 ?? record.contentSha256 ?? record.sha256;
  const reviewer = record.reviewer ?? { actorId: record.actorId, roleId: record.roleId, runId: record.runId };
  const candidate = record.superseding ? {
    digest: record.superseding.sha256, reviewer: record.superseding.review,
  } : record.effective ? {
    digest: record.effective.contentSha256,
    reviewer: sidecars[i].findings.find(f => f.subjectId === record.subjectId)?.recheck,
  } : record.decision === 'approve' || record.decision === 'provisional-internal' ? { digest, reviewer } : null;
  if (!candidate) continue;
  const list = reviews.get(key) ?? [];
  list.push({ ...candidate, path: sidecarPaths[i], recordSha256: canonicalChecksum(record), originalDecision: record.decision });
  reviews.set(key, list);
}
const targetSources = new Map(), sourceRecords = new Map(), rightsRecords = new Map();
function register(source, rights) {
  assert(source?.id && Array.isArray(rights) && rights.length, 'Missing source or rights');
  for (const right of rights) {
    assert.equal(right.subjectId, source.id);
    assert.equal(right.status, 'eligible');
    assert(!right.expiresAt && !right.revokedAt);
    const next = clone(right);
    if (!next.permittedUses.includes('learner-projection')) {
      assert(/CC0|CC BY 4\.0|creativecommons.org\/licenses\/by\/4\.0/i.test(next.licenseOrConsent),
        'Unestablished projection permission ' + right.id);
      next.permittedUses.push('learner-projection');
    }
    if (rightsRecords.has(next.id)) assert.deepEqual(rightsRecords.get(next.id), next);
    else rightsRecords.set(next.id, next);
  }
  if (sourceRecords.has(source.id)) assert.deepEqual(sourceRecords.get(source.id), source);
  else sourceRecords.set(source.id, clone(source));
}
for (const s of sidecars[0].sources) register(s.source, s.rights);
for (const s of sidecars[1].sources) { register(s.sourceRecord, s.rightsRecords); targetSources.set(s.targetId, s.sourceRecord.id); }
for (const s of sidecars[2].sources) register(s.sourceObject, [s.originalRights]);
for (const s of sidecars[3].sources) { register(s.source, [s.rights]); targetSources.set(s.targetId, s.sourceId); }
for (const r of sidecars[0].records.filter(r => r.subjectType === 'target')) {
  assert.equal(r.sourceIds.length, 1); targetSources.set(r.subjectId, r.sourceIds[0]);
}
for (const r of sidecars[2].records.filter(r => r.subjectType === 'target')) {
  assert.equal(r.sourceIds.length, 1); targetSources.set(r.subjectId, r.sourceIds[0]);
}
assert.equal(targetSources.size, 140);
for (const id of targetSources.values()) assert(sourceRecords.has(id), 'Missing source ' + id);

const bindings = [], editorialReviews = [], evidenceLinks = [];
function bind(type, item) {
  const digest = canonicalChecksum(item), candidates = reviews.get(type + ':' + item.id) ?? [];
  const match = candidates.find(c => c.digest === digest);
  assert(match?.reviewer?.actorId, 'No independent effective review ' + type + ':' + item.id + ' ' + digest);
  assert.equal(match.reviewer.roleId, 'content-review');
  bindings.push({ subjectType: type, subjectId: item.id, reviewedSha256: digest,
    evidencePath: match.path, evidenceSha256: sha(match.path), recordSha256: match.recordSha256,
    reviewer: match.reviewer, scope: 'internal-provisional' });
  if (type === 'highlightRef') return;
  const id = 'internal-review-' + item.id;
  editorialReviews.push({ id, subjectType: type, subjectId: item.id, locale: 'ms-MY',
    reviewerQualification: 'agent-content-review', decision: 'approve', date: null,
    notes: 'Internal provisional agent review only. Evidence: ' + match.path +
      '. Qualified Malay review, public rights clearance and learner validation remain pending.' });
  if (type !== 'step') item.editorialReviewIds = [id];
}
const targets = new Map(graph.targets.map(t => [t.id, t]));
function link(type, item, targetId, suffix = '') {
  const target = targets.get(targetId), sourceId = targetSources.get(targetId);
  assert(target && sourceId, 'Missing target ' + targetId);
  const id = 'internal-evidence-' + item.id + (suffix ? '-' + suffix : '');
  const source = sourceRecords.get(sourceId);
  evidenceLinks.push({ id, subjectType: type, subjectId: item.id, sourceId,
    claim: 'Bounded lexical reference for ' + target.forms[0] + ': ' + target.glosses.map(g => g.text).join(', ') +
      '. Original context and usage remain provisional.',
    locator: source.attributionText });
  return id;
}
// Bind reviewed bytes before adding derived provenance and editorial metadata.
for (const h of graph.highlightRefs) bind('highlightRef', h);
for (const t of graph.targets) { bind('target', t); t.evidenceLinkIds = [link('target', t, t.id)]; }
for (const l of graph.linguisticRecords) { bind('linguisticRecord', l); l.evidenceLinkIds = [link('linguisticRecord', l, l.targetId)]; }
for (const p of graph.puzzleInstances) for (const s of p.steps) {
  // Child variants are bound before the step is modified.
  const original = clone(s);
  for (const v of s.answerVariants) bind('answerVariant', v);
  const boundVariants = s.answerVariants;
  s.answerVariants = original.answerVariants;
  bind('step', s);
  s.answerVariants = boundVariants;
  link('step', s, s.targetId);
}
for (const r of graph.reviewPrompts) { bind('reviewPrompt', r); link('reviewPrompt', r, r.targetId); }
for (const s of graph.sparks) {
  bind('spark', s);
  const refs = graph.highlightRefs.filter(h => h.sparkId === s.id);
  assert.equal(refs.length, 5);
  s.evidenceLinkIds = refs.map((h, i) => link('spark', s, h.targetId, String(i + 1)));
}

const editionIds = Array.from({ length: 30 }, (_, i) => 'edition-' + String(i + 1).padStart(2, '0'));
const arcIds = Array.from({ length: 4 }, (_, i) => 'arc-0' + (i + 1));
const arcs = arcIds.map((id, i) => ({ id, title: ['Everyday encounters and public services', 'Food and markets', 'Travel and work', 'Shopping and health'][i],
  sequence: i + 1, editionIds: editionIds.slice(i * 7, i * 7 + 7) }));
// This fixed internal calendar permits repeatable local journeys. It is not a launch date.
const editions = editionIds.map((id, i) => {
  const puzzle = graph.puzzleInstances.find(p => p.editionId === id);
  const spark = graph.sparks.find(s => s.editionId === id);
  assert(puzzle && spark);
  return { id, releaseLocalDate: new Date(Date.UTC(2026, 11, i + 1)).toISOString().slice(0, 10),
    editionType: i < 28 ? 'daily' : 'synthesis', arcId: i < 28 ? arcIds[Math.floor(i / 7)] : null,
    puzzleInstanceId: puzzle.id, sparkId: spark.id,
    newTargetIds: graph.targets.filter(t => puzzle.stepIds.includes(t.introducedByStepId)).map(t => t.id),
    reviewPromptIds: graph.reviewPrompts.filter(r => r.introducedByEditionId === id).map(r => r.id) };
});
const contracts = read('content/templates/puzzle-template-contracts.v1.0.0.json').templates;
const templates = contracts.map(({ templateRef, interactionKind, normalizationPolicy, evaluationPolicy, a11yContract }) =>
  ({ ...templateRef, interactionKind, normalizationPolicy, evaluationPolicy, a11yContract }));
const packId = 'bm-boleh-malay-30', packVersion = '1.0.0';
const pack = { format: 'bm-boleh-content-pack', schemaVersion: '1.2.0', packId, packVersion, locale: 'en-MY',
  editionTimezone: 'Asia/Kuala_Lumpur', editionReleaseLocalTime: '00:00', arcIds, editionIds, arcs, editions,
  targets: graph.targets, linguisticRecords: graph.linguisticRecords, templates,
  puzzleInstances: graph.puzzleInstances, sparks: graph.sparks, highlightRefs: graph.highlightRefs,
  reviewPrompts: graph.reviewPrompts, sources: [...sourceRecords.values()], contentAssets: [],
  evidenceLinks, rightsRecords: [...rightsRecords.values()], editorialReviews, contentVersions: [] };
const version = (id, entityType, entityId, checksum) => ({ id, packId, entityType, entityId,
  entityVersion: packVersion, checksum, status: 'immutable' });
pack.contentVersions = [version('pack-version-1', 'pack', packId, packContentChecksum(pack)),
  ...pack.puzzleInstances.map(p => version(p.id + '-version-1', 'puzzle', p.id, canonicalChecksum(p)))];
const allocation = { format: 'bm-boleh-allocation-v1', editions: editions.map(e => ({
  id: e.id, type: e.editionType, newTargets: e.newTargetIds.length, firstTransfers: e.reviewPromptIds.length,
  steps: pack.puzzleInstances.find(p => p.id === e.puzzleInstanceId).steps.length,
  template: pack.puzzleInstances.find(p => p.id === e.puzzleInstanceId).templateRef.id,
})), totals: { editions: editions.length, puzzles: pack.puzzleInstances.length,
  steps: pack.puzzleInstances.reduce((n, p) => n + p.steps.length, 0), targets: pack.targets.length,
  linguisticRecords: pack.linguisticRecords.length, transfers: pack.reviewPrompts.length, sparks: pack.sparks.length,
  highlights: pack.highlightRefs.length, sourceRecords: pack.sources.length, reviewedSubjects: bindings.length } };
assert.equal(allocation.totals.steps, 150); assert.equal(allocation.totals.targets, 140);
assert.equal(allocation.totals.transfers, 140); assert.equal(allocation.totals.sparks, 30);
assert(editions.slice(0, 28).every(e => e.newTargetIds.length === 5 && e.reviewPromptIds.length === 5));
assert(editions.slice(28).every(e => !e.newTargetIds.length && !e.reviewPromptIds.length));
const counts = Object.values(allocation.editions.reduce((o, e) => ((o[e.template] = (o[e.template] ?? 0) + 1), o), {}));
assert.equal(counts.length, 4); assert(counts.every(n => n >= 7 && n <= 8));
const originalMaterials = pins.filter(p => p.path.startsWith('content/drafts/') || p.path.startsWith('content/overrides/')).map(pin => {
  const number = /cnt-(\d+)-/.exec(pin.path)?.[1];
  assert(number, pin.path);
  const manifestPath = pin.path.startsWith('content/drafts/')
    ? 'artifacts/CNT-' + number + '/author-manifest.json'
    : 'artifacts/CNT-' + Number(number) + '/review.json';
  const manifest = read(manifestPath), authorId = manifest.actorId ?? manifest.author?.actorId;
  assert(authorId, manifestPath);
  return { ...pin, authorId, manifestPath, manifestSha256: sha(manifestPath),
    originalCopyPermission: 'internal-draft-evaluation-only', publicClearance: 'not-established' };
});
const rightsScope = { format: 'bm-boleh-rights-scope-v1', intendedUse: 'local-internal-draft-evaluation',
  publicRelease: 'blocked', originalCopyPublicClearance: 'not-established',
  limits: ['Source licenses cover only the scoped lexical facts or attributed references.',
    'Original examples, tasks and narratives remain subject to public rights clearance and qualified review.',
    'The internal projection is for local evaluation. No deployment is authorized.'],
  originalMaterials, sourceScopes: pack.sources.map(source => ({
    sourceId: source.id, attribution: source.attributionText,
    rights: source.rightsRecordIds.map(id => {
      const r = rightsRecords.get(id); assert(r);
      return { id, licenseOrConsent: r.licenseOrConsent, permittedUses: r.permittedUses, status: r.status };
    }), scope: source.usageMode,
  })) };
emit(dir + '/rights-scope.json', rightsScope);
emit(packPath, pack);
emit(dir + '/subject-bindings.json', { format: 'bm-boleh-subject-bindings-v1', scope: 'internal-provisional', bindings });
emit(dir + '/allocation.json', allocation);
console.log('Assembled ' + allocation.totals.reviewedSubjects + ' reviewed subjects into 30 editions');
