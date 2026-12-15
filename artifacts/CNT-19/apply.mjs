import assert from 'node:assert/strict';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';

// Apply once to a graph assembled from the pinned original drafts.
export function applyPuzzleBalance(graph, overlay) {
  assert.equal(overlay.format, 'bm-boleh-puzzle-override');
  assert.equal(overlay.formatVersion, 1);
  const result = globalThis.structuredClone(graph);
  const sameIds = (actual, expected, label) => {
    assert.equal(new Set(actual).size, actual.length, 'Duplicate ' + label);
    assert.deepEqual([...actual].sort(), [...expected].sort(), 'Mismatched ' + label);
  };
  const originalIds = overlay.originalPuzzleChecksums.map(p => p.id);
  sameIds(originalIds, overlay.supersedes.puzzleIds, 'original puzzle IDs');
  sameIds(overlay.puzzleInstances.map(p => p.id), originalIds, 'replacement puzzle IDs');
  const originals = originalIds.map(id => {
    const puzzle = result.puzzleInstances.find(p => p.id === id);
    assert(puzzle, 'Missing original puzzle ' + id);
    return puzzle;
  });
  const answers = originals.flatMap(p => p.steps.flatMap(s => s.answerVariants.map(v => v.id)));
  const steps = originals.flatMap(p => p.steps.map(s => s.id));
  sameIds(answers, overlay.supersedes.answerVariantIds, 'superseded answer IDs');
  const reviews = result.editorialReviews.filter(r =>
    r.subjectType === 'step' && steps.includes(r.subjectId) ||
    r.subjectType === 'answerVariant' && answers.includes(r.subjectId));
  sameIds(reviews.map(r => r.id), overlay.supersedes.editorialReviewIds, 'superseded review IDs');
  sameIds(overlay.originalEditorialChecksums.map(r => r.id), overlay.supersedes.editorialReviewIds, 'review checksum IDs');
  for (const pin of overlay.originalEditorialChecksums) {
    const review = reviews.find(r => r.id === pin.id);
    assert(review && canonicalChecksum(review) === pin.checksum, 'Stale original editorial review ' + pin.id);
  }
  for (const original of overlay.originalPuzzleChecksums) {
    const index = result.puzzleInstances.findIndex(p => p.id === original.id);
    assert.equal(canonicalChecksum(result.puzzleInstances[index]), original.checksum, 'Stale original ' + original.id);
    const replacement = overlay.puzzleInstances.find(p => p.id === original.id);
    for (const key of ['editionId', 'authoringLocale', 'learningLocale']) {
      assert.equal(replacement[key], result.puzzleInstances[index][key], 'Changed puzzle identity ' + key);
    }
    assert.deepEqual(replacement.stepIds, result.puzzleInstances[index].stepIds);
    assert.deepEqual(replacement.targetIds, result.puzzleInstances[index].targetIds);
    const identity = steps => steps.map(({ id, sequence, targetId }) => ({ id, sequence, targetId }));
    assert.deepEqual(identity(replacement.steps), identity(result.puzzleInstances[index].steps), 'Changed step identity');
    result.puzzleInstances[index] = globalThis.structuredClone(replacement);
  }
  const removed = new Set(overlay.supersedes.editorialReviewIds);
  result.editorialReviews = [...result.editorialReviews.filter(r => !removed.has(r.id)), ...globalThis.structuredClone(overlay.editorialReviews)];
  return result;
}
