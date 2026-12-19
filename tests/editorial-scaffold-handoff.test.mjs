import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { buildScaffoldHandoff } from '../scripts/editorial-scaffold-handoff.mjs';
import { beginnerPackChecksum, resolveBeginnerScaffold } from '../src/learner/beginner-scaffolds.ts';

const read = file => readFileSync(file);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const handoff = buildScaffoldHandoff();
const candidate = JSON.parse(read('artifacts/LANG-FIX-03-BUILD/candidate/pack.json'));
const packet = JSON.parse(read('artifacts/EDIT-CANDIDATE-133/LANG-01.json'));

test('supplement reproduces and binds every runtime scaffold to its original context', () => {
  assert.equal(read('artifacts/EDIT-SCAFFOLD-01/handoff.json').toString(), JSON.stringify(handoff, null, 2) + '\n');
  assert.equal(handoff.contentChecksum, beginnerPackChecksum);
  const puzzle = candidate.puzzleInstances.find(p => p.id === 'l01-puzzle');
  assert.equal(handoff.subjects.length, puzzle.steps.length);
  assert.equal(new Set(handoff.subjects.map(s => s.id)).size, puzzle.steps.length);
  for (const s of handoff.subjects) {
    const step = puzzle.steps.find(p => p.id === s.id);
    const lesson = packet.lessons.find(l => l.edition.id === handoff.lessonId);
    const original = lesson.subjects.find(x => x.key === s.content.stepSubjectKey);
    const target = lesson.subjects.find(x => x.key === s.content.targetSubjectKey);
    assert.deepEqual(s.content.scaffold, resolveBeginnerScaffold(beginnerPackChecksum, puzzle.id, s.id));
    assert.deepEqual(s.content.step, step);
    assert.equal(target.id, step.targetId);
    assert.deepEqual(s.content.target, target.content);
    assert.deepEqual(s.references, original.references);
    assert.equal(s.contentSha256, hash(JSON.stringify(s.content)));
    assert.equal(s.referencesSha256, hash(JSON.stringify(s.references)));
    for (const lens of ['language', 'culture', 'rights']) assert.equal(s.decisions[lens].decision, 'pending');
  }
  for (const input of handoff.inputs) assert.equal(hash(read(input.path)), input.sha256);
  for (const p of candidate.puzzleInstances.filter(p => p.id !== puzzle.id))
    for (const step of p.steps) assert.equal(resolveBeginnerScaffold(beginnerPackChecksum, p.id, step.id), null);
});

test('changed source, historical packet or candidate and missing runtime bindings fail closed', () => {
  for (const suffix of ['beginner-scaffolds.ts', 'EDIT-CANDIDATE-133/manifest.json',
    'EDIT-CANDIDATE-133/LANG-01.json', 'LANG-FIX-03-BUILD/candidate/manifest.json', 'LANG-FIX-03-BUILD/candidate/pack.json']) {
    assert.throws(() => buildScaffoldHandoff(file => file.endsWith(suffix) ? Buffer.from('{}') : read(file)),
      /Stale scaffold handoff input/);
  }
  assert.throws(() => buildScaffoldHandoff(read, (checksum, puzzle, step) =>
    step === 'l01-step-4' ? null : resolveBeginnerScaffold(checksum, puzzle, step)), /Missing scaffold context/);
  assert.throws(() => buildScaffoldHandoff(read, () => ({ clue: 'bad', example: 'bad', words: 1 })),
    /Unexpected scaffold binding/);
});
