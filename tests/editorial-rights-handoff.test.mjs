import test from 'node:test';
import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildHandoff, serializeHandoff } from '../scripts/editorial-rights-handoff.mjs';

test('packet is deterministic, complete, scoped and unapproved', () => {
  const packet = buildHandoff();
  const dialogue = JSON.parse(readFileSync('content/dialogue-practice.v1.json'));
  assert.equal(packet.coverage.morphologyExamples, 30);
  assert.equal(packet.coverage.dialogueGraphs, 8);
  assert.equal(packet.coverage.dialogueChoices, dialogue.lessons.reduce((n, l) =>
    n + l.nodes.reduce((m, node) => m + node.choices.length, 0), 0));
  assert.equal(new Set(packet.items.map(i => i.id)).size, packet.items.length);
  for (const item of packet.items) {
    assert.ok(item.sources.every(s => s.id && s.url && s.scope));
    assert.equal(item.alternatives.status, 'unresolved');
    assert.ok(Array.isArray(item.alternatives.candidates));
    assert.equal(item.decisions.language.decision, 'pending');
    assert.equal(item.decisions.culture.decision, 'pending');
    assert.equal(item.decisions.rights.decision, 'pending');
  }
  assert.equal(packet.status, 'unapproved');
  assert.equal(serializeHandoff(packet), readFileSync('artifacts/EXT-02/review-packet.json', 'utf8'));
  assert.equal(serializeHandoff(packet), serializeHandoff(buildHandoff()));
});

test('stale or incomplete source inputs fail closed', () => {
  assert.throws(() => buildHandoff(path => path.includes('dialogue') ? Buffer.from('{}') : readFileSync(path)), /Stale input/);
  assert.throws(() => buildHandoff(() => Buffer.from('{}')), /Stale input/);
});
