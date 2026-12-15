import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import console from 'node:console';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import { read, originalGraph, collection } from './graph.mjs';
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const inputs = read('artifacts/CNT-26/input-revisions.json');
for (const pin of inputs) assert.equal(sha(pin.path), pin.sha256);
const graph = originalGraph();
const pins = [], replacements = [], removedReviewIds = [], editorialReviews = [];
const pin = (kind, id) => {
  const item = collection(graph, kind).find(x => x.id === id);
  assert(item, kind + ':' + id);
  if (!pins.some(p => p.kind === kind && p.id === id)) pins.push({ kind, id, checksum: canonicalChecksum(item) });
  return item;
};
function pinTarget(targetId) {
  const target = pin('targets', targetId);
  for (const id of target.evidenceLinkIds) {
    const evidence = pin('evidenceLinks', id);
    const source = pin('sources', evidence.sourceId);
    for (const rightsId of source.rightsRecordIds) pin('rightsRecords', rightsId);
  }
}
function replaceReview(oldId, subjectType, subjectId, suffix) {
  const old = pin('editorialReviews', oldId);
  removedReviewIds.push(oldId);
  const next = { ...old, id: oldId + '-cnt26-' + suffix, subjectType, subjectId,
    reviewerQualification: 'not-assessed', decision: 'not-reviewed', date: null,
    notes: 'Corrected provisional task. Qualified language and rights review remain pending.' };
  editorialReviews.push(next);
  return next.id;
}
for (const [id, model] of [
  ['review-11-04', 'Berapakah harga semua buah yang dipamerkan?'],
  ['edition-15-review-3', 'Selamat pagi, encik. Adakah encik pemandu teksi ini?'],
]) {
  const old = pin('reviewPrompts', id);
  pinTarget(old.targetId);
  const next = { ...old, answerModel: model,
    editorialReviewIds: old.editorialReviewIds.map(r => replaceReview(r, 'reviewPrompt', id, 'transfer')) };
  replacements.push({ kind: 'reviewPrompts', id, value: next });
}
const step = pin('step', 'edition-14-puzzle-01-step-01');
pinTarget(step.targetId);
const next = globalThis.structuredClone(step);
const stepReview = graph.editorialReviews.find(r => r.subjectType === 'step' && r.subjectId === step.id);
replaceReview(stepReview.id, 'step', step.id, 'step');
const [accept, reject] = next.answerVariants;
for (const v of next.answerVariants)
  v.editorialReviewIds = v.editorialReviewIds.map(r => replaceReview(r, 'answerVariant', v.id, 'variant'));
const item = n => step.id + '-item-' + n;
reject.response.orderedItemIds = [2, 3, 1].map(item);
reject.rationale = 'Letakkan subjek Kami sebelum tindakan pergi dalam ayat ini.';
next.feedbackMessages.find(f => f.id === reject.feedbackRefId).text = reject.rationale;
next.hints[1].text = 'Frasa masa boleh berada sebelum subjek atau selepas subjek.';
for (const [name, order] of [['time-middle', [1, 3, 2]], ['time-first', [3, 1, 2]]]) {
  const id = step.id + '-cnt26-' + name;
  const reviewId = step.id + '-cnt26-' + name + '-editorial';
  editorialReviews.push({ ...stepReview, id: reviewId, subjectType: 'answerVariant', subjectId: id,
    reviewerQualification: 'not-assessed', decision: 'not-reviewed', date: null,
    notes: 'Equivalent provisional ordering. Qualified language review remains pending.' });
  next.answerVariants.push({ ...accept, id, response: { kind: 'sentence-ordering', orderedItemIds: order.map(item) },
    rationale: 'Susunan ini menyatakan orang, tindakan dan waktu perjalanan.', editorialReviewIds: [reviewId] });
}
replacements.push({ kind: 'step', id: step.id, value: next });
const overlay = { format: 'bm-boleh-answer-integrity-override', formatVersion: 1,
  sourceIssue: 'https://github.com/benyue1978/fun-withus-bm-boleh/issues/188', inputs, pins,
  replacements, removedReviewIds, editorialReviews,
  limits: 'Original wording remains provisional. Lexical source evidence does not establish qualified language approval or public rights.' };
writeFileSync('content/overrides/cnt-26-answer-integrity.json', JSON.stringify(overlay, null, 2) + '\n');
console.log('Built three answer-integrity replacements');
