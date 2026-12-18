import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assemblePublicCandidate } from '../tools/content-operations/assemble-public-candidate.mjs';
import { bindWordChallenges } from '../scripts/word-challenge-descriptors.mjs';

test('public runtime registry matches the accepted 60-lesson candidate', () => {
  const read = path => readFileSync(path);
  const { entries } = JSON.parse(read('artifacts/PACK-04/candidate-manifest.json'));
  const candidate = assemblePublicCandidate(entries, read);
  const registry = JSON.parse(read('content/runtime-word-challenges.json'));
  assert.equal(registry.length, 15);
  assert.deepEqual(bindWordChallenges(registry, candidate.learnerProjection), candidate.wordChallenges);
});
