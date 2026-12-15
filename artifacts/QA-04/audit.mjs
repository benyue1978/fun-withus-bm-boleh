import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { auditContentPack } from '../../tools/content-audit/audit.mjs';
import { evaluateRelease, repositoryResolver, assertCleanProjection } from '../../tools/content-release/gate.mjs';
import { projectLearnerPack } from '../../scripts/learner-projection.mjs';
import { buildEvaluationManifest } from '../../scripts/evaluation-manifest.mjs';
import { bindEvaluationManifest, evaluateResponse } from '../../src/domain/response-evaluator.ts';

const read = p => readFileSync(p);
const json = p => JSON.parse(read(p));
const sha = b => createHash('sha256').update(b).digest('hex');
const revision = '785acae5f021d127a136401ac0e66f9f2bd01211';
const paths = [
  'content/packs/bm-boleh-internal-v1.json',
  'content/runtime-candidate.json',
  'content/schema/content.schema.v1.2.0.json',
  'artifacts/CNT-18/audit.json',
  'artifacts/CNT-18/allocation.json',
  'artifacts/CNT-18/subject-bindings.json',
  'artifacts/CNT-18/rights-scope.json',
  'artifacts/PACK-02/review.json',
  'artifacts/PACK-02/release-bindings.json',
  'tools/content-audit/audit.mjs',
  'tools/content-release/gate.mjs',
  'scripts/learner-projection.mjs',
  'scripts/evaluation-manifest.mjs',
  'src/domain/response-evaluator.ts',
];
const pins = paths.map(path => ({ path, sha256: sha(read(path)) }));
if (process.argv.includes('--git')) for (const pin of pins) {
  const bytes = execFileSync('git', ['show', revision + ':' + pin.path], { maxBuffer: 32 * 1024 * 1024 });
  assert.equal(sha(bytes), pin.sha256, pin.path);
}
const config = json('content/runtime-candidate.json');
const report = json(config.releaseReport), bindings = json(config.releaseBindings);
const gate = evaluateRelease({ report, sourceIssue: bindings.sourceIssue,
  editorEvidence: bindings.editorEvidence, resolveArtifact: repositoryResolver(bindings.revisions) });
assert.equal(gate.status, 'release-eligible');
assert.equal(gate.editorReview.status, 'not-assessed');
const pack = json(report.content.path);
assert.equal(sha(read(report.content.path)), report.content.sha256);
const projection = projectLearnerPack(pack);
const evaluationManifest = buildEvaluationManifest(pack);
assertCleanProjection(projection);
assert.deepEqual(gate.projection, projection);
const audit = auditContentPack({ pack, learnerProjection: projection, evaluationManifest });
assert.equal(audit.structuralStatus, 'pass');
assert.equal(audit.candidateStatus, 'recorded-fields-clear');
assert.deepEqual(audit.errorIds, []);
assert.deepEqual(audit.blockerIds, []);
const bound = bindEvaluationManifest(evaluationManifest, projection);
assert(bound);
let routes = 0;
for (const puzzle of pack.puzzleInstances) for (const step of puzzle.steps) for (const variant of step.answerVariants) {
  assert.deepEqual(evaluateResponse(bound, { contentRef: evaluationManifest.contentRef, puzzleId: puzzle.id,
    stepId: step.id, templateRef: puzzle.templateRef, response: variant.response }),
  { outcome: variant.decision === 'accept' ? 'accepted' : 'rejected', feedbackRefId: variant.feedbackRefId }, variant.id);
  routes++;
}
const accepted = json('artifacts/CNT-18/audit.json');
assert.equal(accepted.packSha256, report.content.sha256);
assert.equal(accepted.contentChecksum, evaluationManifest.contentRef.checksum);
assert.equal(accepted.typedRoutes, routes);
assert.deepEqual(accepted.wordCounts, audit.wordCounts);
assert.deepEqual(accepted.templateAssignments, audit.templateAssignments);
assert.equal(accepted.totals.editions, pack.editions.length);
assert.equal(accepted.totals.steps, pack.puzzleInstances.reduce((n, p) => n + p.steps.length, 0));
assert.equal(accepted.totals.targets, pack.targets.length);
assert.equal(accepted.totals.transfers, pack.reviewPrompts.length);
assert.equal(accepted.totals.linguisticRecords, pack.linguisticRecords.length);
assert.equal(accepted.totals.highlights, pack.highlightRefs.length);
assert.equal(accepted.totals.sourceRecords, pack.sources.length);
const rights = json('artifacts/CNT-18/rights-scope.json');
assert.equal(rights.publicRelease, 'blocked');
assert.equal(rights.sourceScopes.length, pack.sources.length);
for (const material of rights.originalMaterials) {
  assert.equal(sha(read(material.path)), material.sha256);
  assert.equal(sha(read(material.manifestPath)), material.manifestSha256);
  assert.equal(material.publicClearance, 'not-established');
}
const result = {
  format: 'bm-boleh-qa-04-v1', issue: 'https://github.com/benyue1978/fun-withus-bm-boleh/issues/156',
  sourceRevision: revision, result: 'pass', pins,
  packSha256: report.content.sha256, contentChecksum: evaluationManifest.contentRef.checksum,
  totals: accepted.totals, templateAssignments: audit.templateAssignments, typedRoutes: routes,
  wordCountRange: [Math.min(...audit.wordCounts.map(w => w.wordCount)), Math.max(...audit.wordCounts.map(w => w.wordCount))],
  structuralStatus: audit.structuralStatus, candidateStatus: audit.candidateStatus,
  errors: audit.errorIds, blockers: audit.blockerIds,
  publicRelease: rights.publicRelease, qualifiedEditor: 'not-assessed', learnerValidation: 'pending',
  limits: [
    'This checks recorded schema, references, provenance, counts, word counts and typed routes for the exact internal candidate.',
    'Recorded decisions do not establish language quality, reviewer identity, public rights clearance or real learner outcomes.',
  ],
};
const bytes = JSON.stringify(result, null, 2) + '\n';
const target = 'artifacts/QA-04/report.json';
if (process.argv.includes('--write')) writeFileSync(target, bytes);
else assert.equal(readFileSync(target, 'utf8'), bytes, 'Stale QA-04 report');
console.log('QA-04 passed for ' + result.packSha256 + ' with ' + routes + ' typed routes');
