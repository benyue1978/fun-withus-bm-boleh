import { Buffer } from 'node:buffer';
import { URL } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { transform, sourcePath, outputPath } from '../scripts/build-release-dialogue-fix-01.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
test('only the L50 opening changes', () => {
  const source = JSON.parse(read(sourcePath));
  const output = JSON.parse(transform(read(sourcePath)));
  const expected = globalThis.structuredClone(source);
  expected.lessons.find(x => x.editionId === 'l50').nodes.find(x => x.id === 'start').choices[0].text =
    'Saya mahu menonton filem di pawagam.';
  assert.deepEqual(output, expected);
  assert.equal(output.packChecksum, source.packChecksum);
  assert.deepEqual(read(outputPath), transform(read(sourcePath)));
});
test('both L50 accepted openings lead to their matching follow-up', () => {
  const lesson = JSON.parse(read(outputPath)).lessons.find(x => x.editionId === 'l50');
  const start = lesson.nodes.find(x => x.id === 'start');
  assert.equal(start.choices[0].text, 'Saya mahu menonton filem di pawagam.');
  assert.equal(start.choices[1].text, 'Saya mahu menonton filem.');
  for (const choice of start.choices.slice(0, 2)) {
    assert.equal(choice.accepted, true);
    const node = lesson.nodes.find(x => x.id === choice.next);
    assert.ok(node);
    assert.match(node.scene, choice.next === 'route-1' ? /when to meet/ : /where to watch it/);
    assert.equal(node.choices.filter(x => x.accepted && x.next === null).length, 2);
  }
});
test('rejects unpinned source', () => {
  assert.throws(() => transform(Buffer.from('{}')), /Unexpected source revision/);
});
