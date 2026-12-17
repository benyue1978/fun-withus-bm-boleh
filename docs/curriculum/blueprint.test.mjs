import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';

const doc = readFileSync(new URL('./blueprint.md', import.meta.url), 'utf8');
const rows = doc.split('\n').filter(line => /^\| L\d\d \|/.test(line))
  .map(line => line.split('|').slice(1, -1).map(cell => cell.trim()));
const daily = rows.slice(0, 56);
const synthesis = rows.slice(56);

test('all lessons occur once in route order', () => {
  assert.equal(rows.length, 60);
  rows.forEach((row, index) => assert.equal(row[0], `L${String(index + 1).padStart(2, '0')}`));
  assert.equal(new Set(daily.map(row => row[1])).size, 8);
  for (let index = 0; index < 56; index += 7) {
    assert.equal(new Set(daily.slice(index, index + 7).map(row => row[1])).size, 1);
  }
});

test('daily targets and transfer settings are complete and distinct', () => {
  const targets = [];
  for (const row of daily) {
    assert.equal(row.length, 7);
    assert.ok(row.every(Boolean));
    assert.notEqual(row[3].toLowerCase(), row[4].toLowerCase());
    const meanings = row[6].split(';').map(value => value.trim().toLowerCase());
    assert.equal(meanings.length, 8);
    assert.ok(meanings.every(Boolean));
    targets.push(...meanings);
  }
  assert.equal(targets.length, 448);
  assert.equal(new Set(targets).size, 448);
});

test('synthesis reuses eight valid earlier targets without introducing new ones', () => {
  assert.match(doc, /Synthesis editions introduce no pack-level review prompts/);
  assert.match(doc, /Puzzle setting \| Spark setting/);
  for (const row of synthesis) {
    assert.equal(row.length, 6);
    assert.notEqual(row[2].toLowerCase(), row[3].toLowerCase());
    const refs = row[5].split(';').map(value => value.trim());
    assert.equal(new Set(refs).size, 8);
    for (const ref of refs) {
      const match = /^L(\d\d)-T(\d\d)$/.exec(ref);
      assert.ok(match);
      assert.ok(Number(match[1]) >= 1 && Number(match[1]) <= 56);
      assert.ok(Number(match[2]) >= 1 && Number(match[2]) <= 8);
    }
  }
});

test('primary games rotate across the daily route', () => {
  const rotation = daily.slice(0, 7).map(row => row[5]);
  assert.equal(new Set(rotation).size, 7);
  daily.forEach((row, index) => {
    const lesson = index + 1;
    if (lesson === 51) assert.equal(row[5], 'matching');
    else if (lesson === 54) assert.equal(row[5], 'mixed challenge');
    else assert.equal(row[5], rotation[index % 7]);
  });
});

test('template assignment meets the v1.3 distribution', () => {
  const counts = new Map();
  for (const [index, row] of rows.entries()) {
    const lesson = index + 1;
    const template = ['situational choice', 'meaning choice'].includes(row[5]) ? 'situation'
      : ['root and affix', 'reduplication'].includes(row[5]) ? 'word'
      : row[5] === 'sequence' ? 'ordering'
      : row[5] === 'matching' ? 'matching'
      : [7, 14, 21, 28, 35, 42, 49].includes(lesson) ? 'ordering' : 'matching';
    counts.set(template, (counts.get(template) ?? 0) + 1);
  }
  assert.deepEqual([...counts.values()].sort((a, b) => a - b), [15, 15, 15, 15]);
});
