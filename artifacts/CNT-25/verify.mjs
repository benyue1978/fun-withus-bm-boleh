import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import console from 'node:console';
import process from 'node:process';
import Ajv2020 from 'ajv/dist/2020.js';
import { applyTransportTransfer } from './apply.mjs';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const overlayPath = 'content/overrides/cnt-25-transport-transfer.json';
const overlay = read(overlayPath);
for (const pin of overlay.inputs) assert.equal(sha(pin.path), pin.sha256);
const graph = { ...read('content/drafts/cnt-05-puzzles-sparks.json'),
  evidenceLinks: read('artifacts/CNT-05/provenance-overlay.json').evidenceLinks };
const effective = applyTransportTransfer(graph, overlay);
const prompt = effective.reviewPrompts.find(p => p.id === overlay.original.promptId);
assert.equal(effective.reviewPrompts.length, graph.reviewPrompts.length);
assert.equal(prompt.targetId, 'lex-bm-bas-001');
assert.equal(prompt.answerModel, 'Saya akan menaiki bas ekspres.');
assert(prompt.transferContext.includes('Bas Ekspres'));
assert.throws(() => applyTransportTransfer(effective, overlay));
const stale = globalThis.structuredClone(graph);
stale.evidenceLinks.find(e => e.id === overlay.original.evidenceId).locator = 'changed';
assert.throws(() => applyTransportTransfer(stale, overlay), /Stale transport input/);
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(read('content/schema/content.schema.v1.2.0.json'), 'pack');
for (const [definition, item] of [['reviewPrompt', prompt], ['editorialReview', overlay.editorialReview]]) {
  const validate = ajv.compile({ $ref: 'pack#/$defs/' + definition });
  assert(validate(item), JSON.stringify(validate.errors));
}
const result = { result: 'pass', overlaySha256: sha(overlayPath), promptId: prompt.id,
  targetId: prompt.targetId, originalModel: graph.reviewPrompts.find(p => p.id === prompt.id).answerModel,
  replacementModel: prompt.answerModel, unchangedPromptCount: effective.reviewPrompts.length,
  staleInputsRejected: true, scope: 'Provisional agent correction. Qualified language and rights review remain separate.' };
if (process.argv.includes('--write')) writeFileSync('artifacts/CNT-25/verification.json', JSON.stringify(result, null, 2) + '\n');
console.log('Verified corrected transfer and stale-input rejection');
