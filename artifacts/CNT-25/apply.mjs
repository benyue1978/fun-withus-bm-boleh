import assert from 'node:assert/strict';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
export function applyTransportTransfer(graph, overlay) {
  assert.equal(overlay.format, 'bm-boleh-transfer-override');
  assert.equal(overlay.formatVersion, 1);
  const result = globalThis.structuredClone(graph), pin = overlay.original;
  const prompt = result.reviewPrompts.find(p => p.id === pin.promptId);
  const review = result.editorialReviews.find(r => r.id === pin.reviewId);
  const evidence = result.evidenceLinks.find(e => e.id === pin.evidenceId);
  for (const [item, checksum] of [[prompt, pin.promptChecksum], [review, pin.reviewChecksum], [evidence, pin.evidenceChecksum]])
    assert(item && canonicalChecksum(item) === checksum, 'Stale transport input');
  assert.equal(review.subjectId, prompt.id);
  assert.equal(evidence.subjectId, prompt.id);
  assert.deepEqual(prompt.editorialReviewIds, [review.id]);
  for (const key of ['id', 'targetId', 'introducedByEditionId', 'transferContext'])
    assert.equal(overlay.replacement[key], prompt[key], 'Changed transfer identity ' + key);
  assert.equal(overlay.editorialReview.subjectId, prompt.id);
  assert.deepEqual(overlay.replacement.editorialReviewIds, [overlay.editorialReview.id]);
  result.reviewPrompts[result.reviewPrompts.indexOf(prompt)] = globalThis.structuredClone(overlay.replacement);
  result.editorialReviews = result.editorialReviews.filter(r => r.id !== review.id).concat(globalThis.structuredClone(overlay.editorialReview));
  return result;
}
