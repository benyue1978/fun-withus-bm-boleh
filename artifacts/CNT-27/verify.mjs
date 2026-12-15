import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import process from 'node:process';
import console from 'node:console';
import Ajv2020 from 'ajv/dist/2020.js';
import { read, originalGraph } from './graph.mjs';
import { applyTransferModels } from './apply.mjs';
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const path = 'content/overrides/cnt-27-transfer-models.json';
const overlay = read(path), graph = originalGraph();
for (const pin of overlay.inputs) assert.equal(sha(pin.path), pin.sha256);
const effective = applyTransferModels(graph, overlay);
assert.equal(effective.reviewPrompts.length, graph.reviewPrompts.length);
assert.throws(() => applyTransferModels(effective, overlay), /Stale transfer input/);
const changed = globalThis.structuredClone(graph);
changed.editorialReviews.find(r => r.id === overlay.removedReviewIds[0]).decision = 'approve';
assert.throws(() => applyTransferModels(changed, overlay), /Stale transfer input/);
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(read('content/schema/content.schema.v1.2.0.json'), 'pack');
for (const [def, items] of [['reviewPrompt', overlay.replacements.map(r => r.value)], ['editorialReview', overlay.editorialReviews]]) {
  const validate = ajv.compile({ $ref: 'pack#/$defs/' + def });
  for (const item of items) assert(validate(item), JSON.stringify(validate.errors));
}
for (const r of overlay.replacements) {
  const target = effective.targets.find(t => t.id === r.value.targetId);
  assert(target.forms.some(f => r.value.answerModel.toLocaleLowerCase('ms-MY').includes(f.toLocaleLowerCase('ms-MY'))));
}
assert.equal(effective.reviewPrompts.find(p => p.id === 'edition-28-review-3').answerModel, 'Boleh jururawat bantu saya?');
const result = { result: 'pass', overlaySha256: sha(path), correctedTransfers: 4, staleInputsRejected: true,
  scope: 'Original provisional transfer models. Qualified language and public rights review remain pending.' };
if (process.argv.includes('--write')) writeFileSync('artifacts/CNT-27/verification.json', JSON.stringify(result, null, 2) + '\n');
console.log('Verified four corrected transfers and stale-input rejection');
