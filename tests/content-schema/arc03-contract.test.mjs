import assert from 'node:assert/strict';
import test from 'node:test';
import { runArc03Conformance } from '../../scripts/arc03-conformance.mjs';

test('ARC-03 contracts four portable typed puzzle templates against pinned ARC-02B v1.2.0', () => {
  const result = runArc03Conformance();
  assert.equal(result.templates, 4);
  assert.ok(result.outcomes.accepted >= 4);
  assert.ok(result.outcomes.rejected >= 4);
  assert.ok(result.outcomes.unmatched >= 14);
  assert.ok(result.cases >= 25);
});
