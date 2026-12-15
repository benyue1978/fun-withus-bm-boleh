import assert from 'node:assert/strict';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import { collection } from './graph.mjs';
export function applyAnswerIntegrity(graph, overlay) {
  assert.equal(overlay.format, 'bm-boleh-answer-integrity-override');
  assert.equal(overlay.formatVersion, 1);
  const result = globalThis.structuredClone(graph);
  for (const pin of overlay.pins) {
    const original = collection(result, pin.kind).find(x => x.id === pin.id);
    assert(original && canonicalChecksum(original) === pin.checksum, 'Stale input ' + pin.kind + ':' + pin.id);
  }
  for (const replacement of overlay.replacements) {
    const { kind, id, value } = replacement;
    assert.equal(value.id, id);
    const old = collection(result, kind).find(x => x.id === id);
    assert(old);
    for (const key of kind === 'step' ? ['id', 'sequence', 'targetId'] :
      ['id', 'targetId', 'introducedByEditionId', 'transferContext']) assert.equal(value[key], old[key]);
    if (kind === 'step') {
      const puzzle = result.puzzleInstances.find(p => p.steps.some(s => s.id === id));
      puzzle.steps[puzzle.steps.findIndex(s => s.id === id)] = globalThis.structuredClone(value);
    } else result[kind][result[kind].findIndex(x => x.id === id)] = globalThis.structuredClone(value);
  }
  const removed = new Set(overlay.removedReviewIds);
  assert.equal(result.editorialReviews.filter(r => removed.has(r.id)).length, removed.size);
  result.editorialReviews = result.editorialReviews.filter(r => !removed.has(r.id)).concat(globalThis.structuredClone(overlay.editorialReviews));
  return result;
}
