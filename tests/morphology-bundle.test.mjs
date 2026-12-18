import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projectMorphologyPractice } from '../scripts/morphology-practice-bundle.mjs';

test('morphology projection binds the candidate and excludes editorial and source records', () => {
  const read = p => JSON.parse(readFileSync(p));
  const data = read('content/morphology-practice.v1.json');
  const descriptors = read('artifacts/PACK-04/candidate/wordChallenges.json');
  const result = projectMorphologyPractice(data, descriptors);
  assert.equal(result.lessons.length, 15);
  const serialized = JSON.stringify(result);
  for (const key of ['sourceIds', 'sources', 'rights', 'internal-review-pending']) assert.ok(!serialized.includes(key), key);
  assert.throws(() => projectMorphologyPractice({ ...data, packChecksum: '0'.repeat(64) }, descriptors));
  assert.throws(() => projectMorphologyPractice(data, descriptors.slice(1)));
});
