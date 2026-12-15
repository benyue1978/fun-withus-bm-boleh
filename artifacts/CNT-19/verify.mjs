import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import process from 'node:process';
import console from 'node:console';
import Ajv2020 from 'ajv/dist/2020.js';
import { applyPuzzleBalance } from './apply.mjs';
import { makeHarness } from './harness.mjs';
import { auditContentPack } from '../../tools/content-audit/audit.mjs';
import { evaluateResponse, typedResponseIdentity } from '../../src/domain/response-evaluator.ts';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const overlay = read('content/overrides/cnt-19-template-balance.json');
for (const pin of overlay.inputs) assert.equal(sha(pin.path), pin.sha256, 'Changed input ' + pin.path);
const base = read('content/drafts/cnt-14-arc4.json');
const effective = applyPuzzleBalance(base, overlay);
assert.equal(effective.puzzleInstances.length, 4);
assert.throws(() => applyPuzzleBalance(effective, overlay));
const changedReview = globalThis.structuredClone(base);
const reviewId = overlay.supersedes.editorialReviewIds[0];
changedReview.editorialReviews.find(r => r.id === reviewId).notes = 'Changed after review';
assert.throws(() => applyPuzzleBalance(changedReview, overlay), /Stale original editorial review/);
const missingAnswer = globalThis.structuredClone(overlay);
missingAnswer.supersedes.answerVariantIds.pop();
assert.throws(() => applyPuzzleBalance(base, missingAnswer), /superseded answer IDs/);
const changedStep = globalThis.structuredClone(overlay);
changedStep.puzzleInstances[0].steps[0].targetId = 'different-target';
assert.throws(() => applyPuzzleBalance(base, changedStep), /Changed step identity/);
const changedEdition = globalThis.structuredClone(overlay);
changedEdition.puzzleInstances[0].editionId = 'edition-26';
assert.throws(() => applyPuzzleBalance(base, changedEdition), /Changed puzzle identity editionId/);
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(read('content/schema/content.schema.v1.2.0.json'), 'pack');
for (const [def, items] of [['puzzle', overlay.puzzleInstances], ['editorialReview', overlay.editorialReviews]]) {
  const validate = ajv.compile({ $ref: 'pack#/$defs/' + def });
  for (const item of items) assert(validate(item), JSON.stringify(validate.errors));
}
const { pack, manifest, projection, bound } = makeHarness(overlay);
let routes = 0;
for (const puzzle of overlay.puzzleInstances) for (const step of puzzle.steps) {
  assert.equal(step.interaction.kind, 'context-expression-matching');
  assert.equal(new Set(step.answerVariants.map(v => typedResponseIdentity(v.response))).size, 2);
  for (const variant of step.answerVariants) {
    assert.deepEqual(evaluateResponse(bound, { contentRef: manifest.contentRef, puzzleId: puzzle.id, stepId: step.id,
      templateRef: puzzle.templateRef, response: variant.response }),
    { outcome: variant.decision === 'accept' ? 'accepted' : 'rejected', feedbackRefId: variant.feedbackRefId });
    routes++;
  }
}
const audit = auditContentPack({ pack, learnerProjection: projection, evaluationManifest: manifest });
assert.equal(audit.structuralStatus, 'pass', JSON.stringify(audit.errorIds));
const assignments = {};
for (const p of read('content/drafts/cnt-14-arc4.json').puzzleInstances) {
  const kind = effective.puzzleInstances.find(x => x.id === p.id).templateRef.id;
  assignments[kind] = (assignments[kind] ?? 0) + 1;
}
const paths = ['cnt-03-puzzles-transfer', 'cnt-05-puzzles-sparks', 'cnt-07-puzzles-sparks',
  'cnt-08-arc3', 'cnt-10-arc3', 'cnt-12-arc4', 'cnt-14-arc4'];
const original28 = paths.flatMap(p => read('content/drafts/' + p + '.json').puzzleInstances);
assert.equal(original28.length, 28);
const counts = {};
for (const puzzle of original28) {
  const ref = overlay.puzzleInstances.find(p => p.id === puzzle.id)?.templateRef ?? puzzle.templateRef;
  counts[ref.id] = (counts[ref.id] ?? 0) + 1;
}
assert.deepEqual(counts, { 'situation-register.v1': 7, 'word-form-meaning.v1': 7,
  'sentence-ordering.v1': 8, 'context-expression-matching.v1': 6 });
const result = { result: 'pass', overlaySha256: sha('content/overrides/cnt-19-template-balance.json'),
  replacementPuzzles: 2, replacementSteps: 10, typedRoutes: routes, arc4Assignments: assignments, effectiveFirst28: counts,
  requiredCapstone: { template: 'context-expression-matching.v1', count: 2 },
  structuralAudit: audit.structuralStatus, candidateStatus: audit.candidateStatus,
  scope: 'Real override checked in a synthetic complete-pack harness. Other content and targets are synthetic. No rights or qualified language approval.' };
if (process.argv.includes('--write')) writeFileSync('artifacts/CNT-19/verification.json', JSON.stringify(result, null, 2) + '\n');
console.log('Verified', routes, 'typed routes and structural audit');
