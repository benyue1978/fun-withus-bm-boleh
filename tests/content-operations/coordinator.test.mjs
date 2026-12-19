import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { validateActorSeparation, validateRun } from '../../tools/content-operations/coordinate.mjs';

const record = JSON.parse(readFileSync('artifacts/CONTENT-OPS-04/agent-run-record.json', 'utf8'));
test('historical evidence fails closed after its pinned dependencies change', () => {
  // The original review and contract stay pinned to their historical bytes.
  // A changed dependency requires a new reviewed run before this can validate.
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  for (const path of ['docs/architecture/review-v1.md', 'artifacts/QA-01/expected-report.json']) {
    const pin = record.dependencies.find(dependency => dependency.path === path);
    assert.ok(pin, path);
    assert.notEqual(hash(readFileSync(path)), pin.sha256, path);
  }
  assert.throws(() => validateRun(record, 'intake'), /STALE-ARTIFACT/);
  assert.throws(() => validateRun(record), /STALE-ARTIFACT/);
});
test('missing capabilities and stale dependencies block intake', () => {
  assert.throws(() => validateRun({ ...record, capabilities: [] }, 'intake'), /RUNNER-CAPABILITY/);
  const bad = JSON.parse(JSON.stringify(record));
  bad.dependencies[0].sha256 = '0'.repeat(64);
  assert.throws(() => validateRun(bad, 'intake'), /DEPENDENCY-REVISION/);
  assert.throws(() => validateRun({ ...record, events: [] }), /DISPATCH-EVIDENCE-MISSING/);
});
test('author cannot review or recheck their own work', () => {
  const author = { actorId: 'author', dispatchId: 'a' };
  const reviewer = { actorId: 'reviewer', dispatchId: 'r' };
  assert.doesNotThrow(() => validateActorSeparation(author, reviewer, author, reviewer));
  assert.throws(() => validateActorSeparation(author, author, author, reviewer), /SELF-REVIEW/);
  assert.throws(() => validateActorSeparation(author, reviewer, author, author), /SELF-REVIEW/);
});
