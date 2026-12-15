import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { report } from '../../scripts/qa02-conformance.mjs';

test('all template vectors match the pinned expected/actual report', () => {
  const result = report();
  assert.ok(result.results.length >= 45);
  assert.deepEqual(result.results.filter(x => !x.pass), []);
  assert.deepEqual(result, JSON.parse(readFileSync('artifacts/QA-02/expected-actual.json', 'utf8')));
});
