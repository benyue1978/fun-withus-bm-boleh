import assert from 'node:assert/strict';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';

// Apply once to a graph assembled from the pinned original drafts.
export function applyPuzzleBalance(graph, overlay) {
  assert.equal(overlay.format, 'bm-boleh-puzzle-override');
  assert.equal(overlay.formatVersion, 1);
  const result = globalThis.structuredClone(graph);
  for (const original of overlay.originalPuzzleChecksums) {
    const index = result.puzzleInstances.findIndex(p => p.id === original.id);
    assert(index >= 0, 'Missing original puzzle ' + original.id);
    assert.equal(canonicalChecksum(result.puzzleInstances[index]), original.checksum, 'Stale original ' + original.id);
    const replacement = overlay.puzzleInstances.find(p => p.id === original.id);
    assert(replacement, 'Missing replacement ' + original.id);
    assert.deepEqual(replacement.stepIds, result.puzzleInstances[index].stepIds);
    assert.deepEqual(replacement.targetIds, result.puzzleInstances[index].targetIds);
    result.puzzleInstances[index] = globalThis.structuredClone(replacement);
  }
  const removed = new Set(overlay.supersedes.editorialReviewIds);
  const found = result.editorialReviews.filter(r => removed.has(r.id));
  assert.equal(found.length, removed.size, 'Missing superseded editorial records');
  result.editorialReviews = [...result.editorialReviews.filter(r => !removed.has(r.id)), ...globalThis.structuredClone(overlay.editorialReviews)];
  return result;
}
