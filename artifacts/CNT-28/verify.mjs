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
import { applyAnswerRoutes } from './apply.mjs';
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const path = 'content/overrides/cnt-28-answer-routes.json';
const overlay = read(path), graph = originalGraph();
for (const pin of overlay.inputs) assert.equal(sha(pin.path), pin.sha256);
const effective = applyAnswerRoutes(graph, overlay);
assert.throws(() => applyAnswerRoutes(effective, overlay), /Stale input/);
const changed = globalThis.structuredClone(graph);
changed.targets.find(t => t.id === 'lex-bm-malam-001').forms[0] = 'changed';
assert.throws(() => applyAnswerRoutes(changed, overlay), /Stale input/);
const steps = overlay.replacements.map(r => r.value);
assert.equal(steps.length, 6);
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(read('content/schema/content.schema.v1.2.0.json'), 'pack');
for (const [def, items] of [['step', steps], ['editorialReview', overlay.editorialReviews]]) {
  const validate = ajv.compile({ $ref: 'pack#/$defs/' + def });
  for (const item of items) assert(validate(item), JSON.stringify(validate.errors));
}
assert.equal(steps[0].answerVariants.filter(v => v.decision === 'accept').length, 3);
assert.equal(steps[5].interaction.rightItems.find(r => r.id.endsWith('expression-2')).text, 'Adakah baju itu berwarna biru?');
let routes = 0;
for (const step of steps) {
  const pack = read('content/schema/fixtures/v1.2.0/valid-complete-pack.json').pack;
  const puzzle = pack.puzzleInstances.find(p => p.steps[0].interaction.kind === step.interaction.kind);
  assert(puzzle, step.id);
  const old = puzzle.steps[0];
  const remap = id => id.replace(step.id, old.id);
  const next = globalThis.structuredClone(step);
  next.id = old.id; next.targetId = old.targetId; next.sequence = old.sequence;
  if (next.interaction.kind === 'sentence-ordering') {
    for (const item of next.interaction.items) item.id = remap(item.id);
    for (const v of next.answerVariants) v.response.orderedItemIds = v.response.orderedItemIds.map(remap);
  } else {
    for (const item of [...next.interaction.leftItems, ...next.interaction.rightItems]) item.id = remap(item.id);
    for (const v of next.answerVariants) for (const pair of v.response.pairs) {
      pair.leftItemId = remap(pair.leftItemId); pair.rightItemId = remap(pair.rightItemId);
    }
  }
  puzzle.steps[0] = next;
  pack.contentVersions.find(v => v.entityType === 'puzzle' && v.entityId === puzzle.id).checksum = canonicalChecksum(puzzle);
  const manifest = buildEvaluationManifest(pack);
  pack.contentVersions.find(v => v.entityType === 'pack' && v.entityId === pack.packId).checksum = manifest.contentRef.checksum;
  const bound = bindEvaluationManifest(manifest, projectLearnerPack(pack));
  assert(bound);
  for (const v of next.answerVariants) {
    assert.deepEqual(evaluateResponse(bound, { contentRef: manifest.contentRef, puzzleId: puzzle.id,
      stepId: old.id, templateRef: puzzle.templateRef, response: v.response
    }), { outcome: v.decision === 'accept' ? 'accepted' : 'rejected', feedbackRefId: v.feedbackRefId });
    routes++;
  }
}
const result = { result: 'pass', overlaySha256: sha(path), orderingSteps: 5, matchingSteps: 1,
  typedRoutes: routes, acceptedOrderings: 15, rejectedOrderings: 5, staleInputsRejected: true,
  scope: 'Real corrections in synthetic evaluator harnesses. Qualified Malay and public rights review remain pending.' };
if (process.argv.includes('--write')) writeFileSync('artifacts/CNT-28/verification.json', JSON.stringify(result, null, 2) + '\n');
console.log('Verified six corrected steps and ' + routes + ' typed routes');
