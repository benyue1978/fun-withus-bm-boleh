import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import console from 'node:console';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import { read, originalGraph, collection } from './graph.mjs';
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const inputs = read('artifacts/CNT-28/input-revisions.json');
for (const pin of inputs) assert.equal(sha(pin.path), pin.sha256);
const graph = originalGraph(), pins = [], replacements = [], removedReviewIds = [], editorialReviews = [];
function pin(kind, id) {
  const item = collection(graph, kind).find(x => x.id === id);
  assert(item, kind + ':' + id);
  if (!pins.some(p => p.kind === kind && p.id === id)) pins.push({ kind, id, checksum: canonicalChecksum(item) });
  return item;
}
function pinTarget(id) {
  const target = pin('targets', id);
  for (const eid of target.evidenceLinkIds) {
    const evidence = pin('evidenceLinks', eid), source = pin('sources', evidence.sourceId);
    for (const rid of source.rightsRecordIds) pin('rightsRecords', rid);
  }
}
function replaceReview(id, subjectType, subjectId) {
  const old = pin('editorialReviews', id);
  removedReviewIds.push(id);
  const next = { ...old, id: id + '-cnt28', subjectType, subjectId, reviewerQualification: 'not-assessed',
    decision: 'not-reviewed', date: null, notes: 'Corrected provisional task. Qualified language and rights review remain pending.' };
  editorialReviews.push(next);
  return next.id;
}
const orders = [
  ['edition-14-puzzle-01-step-02', [[1, 3, 2], [3, 1, 2]], 'Frasa masa boleh hadir sebelum subjek atau selepas subjek.'],
  ['edition-27-puzzle-01-step-01', [[3, 4, 1, 2], [1, 3, 4, 2]], 'Frasa sejak pagi boleh hadir sebelum atau selepas subjek.'],
  ['edition-27-puzzle-01-step-02', [[4, 1, 2, 3], [1, 4, 2, 3]], 'Frasa masa boleh hadir sebelum atau selepas subjek.'],
  ['edition-27-puzzle-01-step-03', [[4, 1, 2, 3], [1, 4, 2, 3]], 'Frasa masa boleh hadir sebelum atau selepas subjek.'],
  ['edition-27-puzzle-01-step-04', [[4, 5, 1, 2, 3], [1, 4, 5, 2, 3]], 'Frasa tempat di klinik boleh hadir pada awal ayat.'],
];
for (const [id, alternatives, hint] of orders) {
  const old = pin('step', id), next = globalThis.structuredClone(old);
  pinTarget(old.targetId);
  const sr = graph.editorialReviews.find(r => r.subjectType === 'step' && r.subjectId === id);
  assert(sr); replaceReview(sr.id, 'step', id);
  for (const v of next.answerVariants) v.editorialReviewIds = v.editorialReviewIds.map(r => replaceReview(r, 'answerVariant', v.id));
  const accept = next.answerVariants.find(v => v.decision === 'accept');
  const reject = next.answerVariants.find(v => v.decision === 'reject');
  assert(accept && reject);
  next.hints[0].text = hint;
  next.hints[1].text = 'Susun frasa yang berkaitan bersama untuk menyatakan maksud ayat.';
  reject.rationale = 'Semak kedudukan perkataan dan frasa supaya ayat menyatakan maksud yang diminta.';
  next.feedbackMessages.find(f => f.id === reject.feedbackRefId).text = reject.rationale;
  for (const order of alternatives) {
    const variantId = id + '-cnt28-front-' + order.join('');
    const reviewId = variantId + '-editorial';
    editorialReviews.push({ ...sr, id: reviewId, subjectType: 'answerVariant', subjectId: variantId,
      reviewerQualification: 'not-assessed', decision: 'not-reviewed', date: null,
      notes: 'Equivalent provisional ordering. Qualified language review remains pending.' });
    next.answerVariants.push({ ...accept, id: variantId,
      response: { kind: 'sentence-ordering', orderedItemIds: order.map(n => id + '-item-' + n) },
      rationale: 'Susunan ini menyatakan maksud yang sama dengan kedudukan frasa yang berbeza.', editorialReviewIds: [reviewId] });
  }
  replacements.push({ kind: 'step', id, value: next });
}
{
  const id = 'edition-30-puzzle-01-step-05', old = pin('step', id), next = globalThis.structuredClone(old);
  pinTarget(old.targetId);
  const sr = graph.editorialReviews.find(r => r.subjectType === 'step' && r.subjectId === id);
  assert(sr); replaceReview(sr.id, 'step', id);
  for (const v of next.answerVariants) v.editorialReviewIds = v.editorialReviewIds.map(r => replaceReview(r, 'answerVariant', v.id));
  next.interaction.rightItems.find(r => r.id.endsWith('expression-2')).text = 'Adakah baju itu berwarna biru?';
  const accept = next.answerVariants.find(v => v.decision === 'accept');
  accept.rationale = 'Soalan saiz meminta ukuran lebih besar, manakala soalan warna bertanya tentang baju itu.';
  next.feedbackMessages.find(f => f.id === accept.feedbackRefId).text = accept.rationale;
  replacements.push({ kind: 'step', id, value: next });
}
const overlay = { format: 'bm-boleh-answer-routes-override', formatVersion: 1,
  sourceIssue: 'https://github.com/benyue1978/fun-withus-bm-boleh/issues/193', inputs, pins,
  replacements, removedReviewIds, editorialReviews,
  limits: 'Original wording remains provisional. Lexical evidence does not establish qualified language approval or public rights.' };
writeFileSync('content/overrides/cnt-28-answer-routes.json', JSON.stringify(overlay, null, 2) + '\n');
console.log('Built six answer-route replacements');
