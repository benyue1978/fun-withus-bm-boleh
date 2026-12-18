import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const packet = JSON.parse(readFileSync('artifacts/PILOT-PREP-02/decision-template.json', 'utf8'));

test('pilot proposal pins the reviewed source bytes', () => {
  assert.match(packet.baseline, /^[a-f0-9]{40}$/);
  assert.equal(packet.bindings.length, 6);
  for (const { path, sha256 } of packet.bindings) {
    assert.equal(createHash('sha256').update(readFileSync(path)).digest('hex'), sha256, path);
  }
});

test('proposal preserves both windows and original minimum without claiming approval', () => {
  assert.equal(packet.issue, 331);
  assert.equal(packet.acceptanceIssue, 231);
  assert.equal(packet.status, 'proposed-unapproved');
  assert.deepEqual(packet.proposal, {
    enrollmentTarget: 30, primaryDays: 14, extendedDays: 30,
    issue231MinimumRealLearners: 30, extendedConsentRequired: true, issue231ObservationDays: 30,
  });
  assert.ok(Object.values(packet.ownerDecision).every(value => value === null));
  assert.ok(Object.values(packet.results).every(value => value === null));
});
