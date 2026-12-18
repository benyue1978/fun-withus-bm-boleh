import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projectDialoguePractice } from '../scripts/dialogue-practice.mjs';

const data = JSON.parse(readFileSync(new URL('../content/dialogue-practice.v1.json', import.meta.url)));
test('dialogue projection binds checksum and preserves reachable routes', () => {
  const projection = projectDialoguePractice(data, data.packChecksum);
  assert.equal(projection.lessons.length, 8);
  assert.equal(projection.references.length, data.sources.length);
  assert.equal(projection.rights, undefined);
  assert.throws(() => projectDialoguePractice(data, '0'.repeat(64)));
});
test('dialogue rejects broken, cyclic and unreachable routes', () => {
  for (const next of ['missing', 'start']) {
    const copy = structuredClone(data);
    copy.lessons[0].nodes[0].choices[0].next = next;
    assert.throws(() => projectDialoguePractice(copy, copy.packChecksum));
  }
  const copy = structuredClone(data);
  copy.lessons[0].nodes.push({ ...copy.lessons[0].nodes[0], id: 'unreachable' });
  assert.throws(() => projectDialoguePractice(copy, copy.packChecksum));
});

test('legacy local packs omit dialogue and public builds reject mismatches', async () => {
  const { selectDialoguePractice } = await import('../scripts/dialogue-practice.mjs');
  const legacy = '0'.repeat(64);
  assert.equal(selectDialoguePractice(data, legacy), null);
  assert.equal(selectDialoguePractice(data, legacy, false), null);
  assert.throws(() => selectDialoguePractice(data, legacy, true), /Invalid dialogue practice/);
  assert.equal(selectDialoguePractice(data, data.packChecksum, true).lessons.length, 8);
});
