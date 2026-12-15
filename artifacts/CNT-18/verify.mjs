import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import process from 'node:process';
import console from 'node:console';
import { execFileSync, spawnSync } from 'node:child_process';
import { auditContentPack } from '../../tools/content-audit/audit.mjs';
import { projectLearnerPack } from '../../scripts/learner-projection.mjs';
import { buildEvaluationManifest } from '../../scripts/evaluation-manifest.mjs';
import { assertCleanProjection } from '../../tools/content-release/gate.mjs';
import { bindEvaluationManifest, evaluateResponse } from '../../src/domain/response-evaluator.ts';
import { canonicalChecksum, packContentChecksum } from '../../scripts/canonical-content.mjs';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const dir = 'artifacts/CNT-18', path = 'content/packs/bm-boleh-internal-v1.json';
execFileSync(process.execPath, [dir + '/assemble.mjs', '--check'], { stdio: 'inherit' });
if (spawnSync('git', ['rev-parse', '--is-inside-work-tree'], { stdio: 'ignore' }).status === 0) {
  for (const pin of read(dir + '/input-revisions.json')) {
    const bytes = execFileSync('git', ['show', pin.revision + ':' + pin.path], { maxBuffer: 32 * 1024 * 1024 });
    assert.equal(createHash('sha256').update(bytes).digest('hex'), pin.sha256, 'Invalid revision ' + pin.path);
  }
}
const pack = read(path), allocation = read(dir + '/allocation.json'), bindings = read(dir + '/subject-bindings.json');
const projection = projectLearnerPack(pack), manifest = buildEvaluationManifest(pack);
assertCleanProjection(projection);
assert.equal(manifest.contentRef.checksum, packContentChecksum(pack));
const audit = auditContentPack({ pack, learnerProjection: projection, evaluationManifest: manifest });
if (audit.candidateStatus !== 'recorded-fields-clear') {
  console.log(JSON.stringify({ structuralStatus: audit.structuralStatus, errors: audit.errorIds,
    blockers: audit.blockerIds, first: audit.findings.slice(0, 12) }, null, 2));
}
assert.equal(audit.structuralStatus, 'pass');
assert.equal(audit.candidateStatus, 'recorded-fields-clear');
const bound = bindEvaluationManifest(manifest, projection);
assert(bound);
let routes = 0;
for (const puzzle of pack.puzzleInstances) for (const step of puzzle.steps) for (const variant of step.answerVariants) {
  const result = evaluateResponse(bound, { contentRef: manifest.contentRef, puzzleId: puzzle.id,
    stepId: step.id, templateRef: puzzle.templateRef, response: variant.response });
  assert.deepEqual(result, { outcome: variant.decision === 'accept' ? 'accepted' : 'rejected', feedbackRefId: variant.feedbackRefId },
    variant.id);
  routes++;
}
assert.equal(new Set(bindings.bindings.map(b => b.subjectType + ':' + b.subjectId)).size, bindings.bindings.length);
for (const binding of bindings.bindings) assert.equal(sha(binding.evidencePath), binding.evidenceSha256);
for (const highlight of pack.highlightRefs) {
  const binding = bindings.bindings.find(b => b.subjectType === 'highlightRef' && b.subjectId === highlight.id);
  assert(binding, 'Missing reviewed highlight ' + highlight.id);
  assert.equal(binding.reviewedSha256, canonicalChecksum(highlight), 'Changed reviewed highlight ' + highlight.id);
}

assert.equal(allocation.totals.reviewedSubjects, bindings.bindings.length);
const rightsScope = read(dir + '/rights-scope.json');
assert.equal(rightsScope.intendedUse, 'local-internal-draft-evaluation');
assert.equal(rightsScope.publicRelease, 'blocked');
assert.equal(rightsScope.originalCopyPublicClearance, 'not-established');
assert.equal(rightsScope.sourceScopes.length, pack.sources.length);
for (const material of rightsScope.originalMaterials) {
  assert.equal(sha(material.path), material.sha256);
  assert.equal(sha(material.manifestPath), material.manifestSha256);
  assert.equal(material.publicClearance, 'not-established');
}
assert.equal(pack.targets.length, 140); assert.equal(pack.reviewPrompts.length, 140);
assert.equal(pack.puzzleInstances.length, 30); assert.equal(pack.sparks.length, 30);
assert.equal(pack.highlightRefs.length, 150);
assert(pack.linguisticRecords.length >= 280 && pack.linguisticRecords.length <= 420);
for (const v of pack.contentVersions.filter(v => v.entityType === 'puzzle'))
  assert.equal(v.checksum, canonicalChecksum(pack.puzzleInstances.find(p => p.id === v.entityId)));
const negatives = [
  [p => { p.evidenceLinks[0].sourceId = 'missing-source'; }, 'PROV-SOURCE-REF-001'],
  [p => { p.rightsRecords[0].status = 'unknown'; }, 'RIGHTS-STATUS-001'],
  [p => { p.editorialReviews[0].decision = 'not-reviewed'; }, 'REVIEW-STATUS-001'],
  [p => { p.highlightRefs[0].bodyChecksum = '0'.repeat(64); }, 'GRAPH-HIGHLIGHT-001'],
];
for (const [mutate, expected] of negatives) {
  const changed = globalThis.structuredClone(pack);
  mutate(changed);
  const result = auditContentPack({ pack: changed, learnerProjection: projectLearnerPack(changed),
    evaluationManifest: buildEvaluationManifest(changed) });
  assert(result.errorIds.includes(expected) || result.blockerIds.includes(expected), 'Missed ' + expected);
  assert.equal(result.candidateStatus, 'blocked');
}
assert.throws(() => assertCleanProjection({ nested: { reviewStatus: 'draft' } }), /PROJECTION-WORKFLOW/);
const firstPuzzle = pack.puzzleInstances[0], firstStep = firstPuzzle.steps[0];
assert.deepEqual(evaluateResponse(bound, { contentRef: manifest.contentRef, puzzleId: firstPuzzle.id,
  stepId: firstStep.id, templateRef: firstPuzzle.templateRef, response: { kind: 'invalid' } }), { outcome: 'unmatched' });
const result = { format: 'bm-boleh-full-audit-v1', result: 'pass', packPath: path, packSha256: sha(path),
  contentChecksum: manifest.contentRef.checksum, allocationSha256: sha(dir + '/allocation.json'),
  subjectBindingsSha256: sha(dir + '/subject-bindings.json'), rightsScopeSha256: sha(dir + '/rights-scope.json'), totals: allocation.totals,
  templateAssignments: audit.templateAssignments, typedRoutes: routes, negativeCases: negatives.length + 2,
  wordCounts: audit.wordCounts, structuralStatus: audit.structuralStatus, candidateStatus: audit.candidateStatus,
  errors: audit.errorIds, blockers: audit.blockerIds,
  limits: ['Internal provisional agent review only. Qualified Malay approval, public rights clearance and real learner validation remain pending.',
    'The deterministic audit checks recorded structure and evidence. It cannot establish linguistic truth, actual reviewer identity or legal clearance.'] };
const bytes = JSON.stringify(result, null, 2) + '\n';
if (process.argv.includes('--write')) writeFileSync(dir + '/audit.json', bytes);
if (process.argv.includes('--check')) assert.equal(readFileSync(dir + '/audit.json', 'utf8'), bytes);
console.log('Full audit passed: ' + routes + ' typed routes, ' + bindings.bindings.length + ' reviewed subjects');
