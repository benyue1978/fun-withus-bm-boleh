import { Buffer } from 'node:buffer';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildScaffold04 } from '../scripts/editorial-scaffold-04.mjs';
import { currentBeginnerPackChecksum, resolveCurrentBeginnerScaffold } from '../src/learner/current-beginner-scaffolds.ts';

test('successor scaffolds are bound to exact candidate and remain unapproved', () => {
  const packet = buildScaffold04();
  assert.deepEqual(packet, JSON.parse(readFileSync('artifacts/EDIT-SCAFFOLD-04/handoff.json')));
  assert.equal(packet.subjects.length, 8);
  for (const subject of packet.subjects) {
    assert.deepEqual(subject.content.scaffold, resolveCurrentBeginnerScaffold(currentBeginnerPackChecksum, 'l01-puzzle', subject.id));
    assert.equal(subject.decisions.language.decision, 'pending');
    assert.equal(subject.decisions.rights.decision, 'pending');
  }
  assert.equal(resolveCurrentBeginnerScaffold('stale', 'l01-puzzle', 'l01-step-4'), null);
  assert.equal(resolveCurrentBeginnerScaffold(currentBeginnerPackChecksum, 'l02-puzzle', 'l01-step-4'), null);
  assert.equal(resolveCurrentBeginnerScaffold(currentBeginnerPackChecksum, 'l01-puzzle', '__proto__'), null);
});

test('rejects changed candidate bytes', () => {
  assert.throws(() => buildScaffold04(() => Buffer.from('{}')), /Stale successor manifest/);
});
