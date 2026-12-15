import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import console from 'node:console';
import process from 'node:process';
import Ajv2020 from 'ajv/dist/2020.js';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import { buildEvaluationManifest } from '../../scripts/evaluation-manifest.mjs';
import { projectLearnerPack } from '../../scripts/learner-projection.mjs';
import { bindEvaluationManifest, evaluateResponse } from '../../src/domain/response-evaluator.ts';
import { read, originalGraph } from './graph.mjs';
import { applyAnswerIntegrity } from './apply.mjs';
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const path = 'content/overrides/cnt-26-answer-integrity.json';
const overlay = read(path), graph = originalGraph();
for (const pin of overlay.inputs) assert.equal(sha(pin.path), pin.sha256);
const effective = applyAnswerIntegrity(graph, overlay);
assert.throws(() => applyAnswerIntegrity(effective, overlay), /Stale input/);
const changed = globalThis.structuredClone(graph);
changed.targets.find(t => t.id === 'lex-bm-petang-001').forms[0] = 'changed';
assert.throws(() => applyAnswerIntegrity(changed, overlay), /Stale input/);
assert.equal(effective.reviewPrompts.length, graph.reviewPrompts.length);
for (const r of overlay.replacements.filter(r => r.kind === 'reviewPrompts')) {
  const target = effective.targets.find(t => t.id === r.value.targetId);
  assert(r.value.answerModel.toLocaleLowerCase('ms-MY').includes(target.forms[0]));
}
const step = overlay.replacements.find(r => r.kind === 'step').value;
assert.equal(step.answerVariants.filter(v => v.decision === 'accept').length, 3);
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(read('content/schema/content.schema.v1.2.0.json'), 'pack');
for (const [def, items] of [['step', [step]], ['reviewPrompt', overlay.replacements.filter(r => r.kind === 'reviewPrompts').map(r => r.value)],
  ['editorialReview', overlay.editorialReviews]]) {
  const validate = ajv.compile({ $ref: 'pack#/$defs/' + def });
  for (const item of items) assert(validate(item), JSON.stringify(validate.errors));
}
const pack = read('content/schema/fixtures/v1.2.0/valid-complete-pack.json').pack;
const puzzle = pack.puzzleInstances.find(p => p.templateRef.id === 'sentence-ordering.v1');
const old = puzzle.steps[0];
puzzle.steps[0] = { ...step, id: old.id, targetId: old.targetId, sequence: old.sequence };
pack.contentVersions.find(v => v.entityType === 'puzzle' && v.entityId === puzzle.id).checksum = canonicalChecksum(puzzle);
const manifest = buildEvaluationManifest(pack);
pack.contentVersions.find(v => v.entityType === 'pack' && v.entityId === pack.packId).checksum = manifest.contentRef.checksum;
const bound = bindEvaluationManifest(manifest, projectLearnerPack(pack));
assert(bound);
for (const v of step.answerVariants) assert.deepEqual(evaluateResponse(bound, {
  contentRef: manifest.contentRef, puzzleId: puzzle.id, stepId: old.id, templateRef: puzzle.templateRef, response: v.response,
}), { outcome: v.decision === 'accept' ? 'accepted' : 'rejected', feedbackRefId: v.feedbackRefId });
const result = { result: 'pass', overlaySha256: sha(path), transfers: 2, orderingSteps: 1, typedRoutes: step.answerVariants.length,
  acceptedOrderings: 3, rejectedOrderings: 1, staleInputsRejected: true,
  scope: 'Real corrections in a synthetic evaluator harness. Qualified Malay and public rights review remain pending.' };
if (process.argv.includes('--write')) writeFileSync('artifacts/CNT-26/verification.json', JSON.stringify(result, null, 2) + '\n');
console.log('Verified two transfers and four typed ordering routes');
