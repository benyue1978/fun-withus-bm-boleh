import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { validateActorSeparation, validateRun } from '../../tools/content-operations/coordinate.mjs';

const record = JSON.parse(readFileSync('artifacts/CONTENT-OPS-04/agent-run-record.json', 'utf8'));
test('intake and final evidence validate', () => {
  assert.equal(validateRun(record, 'intake').status, 'intake-validated');
  assert.equal(validateRun(record).status, 'blocked');
});
test('missing capabilities and stale dependencies block intake', () => {
  assert.throws(() => validateRun({ ...record, capabilities: [] }, 'intake'), /RUNNER-CAPABILITY/);
  const bad = JSON.parse(JSON.stringify(record));
  bad.dependencies[0].sha256 = '0'.repeat(64);
  assert.throws(() => validateRun(bad, 'intake'), /DEPENDENCY-REVISION/);
  assert.throws(() => validateRun({ ...record, events: [] }), /DISPATCH-EVIDENCE/);
});
test('author cannot review or recheck their own work', () => {
  const author = { actorId: 'author', dispatchId: 'a' };
  const reviewer = { actorId: 'reviewer', dispatchId: 'r' };
  assert.doesNotThrow(() => validateActorSeparation(author, reviewer, author, reviewer));
  assert.throws(() => validateActorSeparation(author, author, author, reviewer), /SELF-REVIEW/);
  assert.throws(() => validateActorSeparation(author, reviewer, author, author), /SELF-REVIEW/);
});
