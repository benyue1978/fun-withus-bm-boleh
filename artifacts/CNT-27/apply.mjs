import assert from 'node:assert/strict';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
export function applyTransferModels(graph, overlay) {
  assert.equal(overlay.format, 'bm-boleh-transfer-models-override');
  assert.equal(overlay.formatVersion, 1);
  const result = globalThis.structuredClone(graph);
  for (const pin of overlay.pins) {
    const item = result[pin.kind]?.find(x => x.id === pin.id);
    assert(item && canonicalChecksum(item) === pin.checksum, 'Stale transfer input ' + pin.kind + ':' + pin.id);
  }
  for (const replacement of overlay.replacements) {
    const index = result.reviewPrompts.findIndex(p => p.id === replacement.id);
    assert(index >= 0);
    const old = result.reviewPrompts[index], next = replacement.value;
    for (const key of ['id', 'targetId', 'transferContext', 'introducedByEditionId']) assert.equal(next[key], old[key]);
    result.reviewPrompts[index] = globalThis.structuredClone(next);
  }
  const removed = new Set(overlay.removedReviewIds);
  assert.equal(result.editorialReviews.filter(r => removed.has(r.id)).length, removed.size);
  result.editorialReviews = result.editorialReviews.filter(r => !removed.has(r.id)).concat(globalThis.structuredClone(overlay.editorialReviews));
  return result;
}
