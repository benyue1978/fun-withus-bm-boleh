import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildEditorialHandoff, highlightSurface } from '../scripts/editorial-candidate-133.mjs';

const read = path => readFileSync(path);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const base = 'artifacts/EDIT-CANDIDATE-133';
const candidate = 'artifacts/LANG-FIX-03-BUILD/candidate';
const { files, summary } = buildEditorialHandoff();
const pack = JSON.parse(read(candidate + '/pack.json'));
const packets = files.map(f => JSON.parse(f.bytes));
const lessons = packets.flatMap(p => p.lessons);

test('portable packets reproduce exactly and cover all lessons and subjects', () => {
  assert.deepEqual(JSON.parse(read(base + '/manifest.json')), summary);
  for (const f of files) assert.equal(read(base + '/' + f.name).toString(), f.bytes);
  assert.deepEqual(packets.map(p => p.lessons.length), [7,7,7,7,7,7,7,7,4]);
  assert.deepEqual(lessons.map(l => l.edition.id), pack.editions.map(e => e.id));
  const subjects = lessons.flatMap(l => l.subjects);
  assert.equal(subjects.length, summary.subjectCount);
  assert.equal(new Set(subjects.map(s => s.key)).size, subjects.length);
  for (const s of subjects) {
    assert.equal(hash(JSON.stringify(s.content)), s.contentSha256);
    assert.equal(hash(JSON.stringify(s.references)), s.referencesSha256);
    for (const lens of ['language', 'culture', 'rights']) assert.equal(s.decisions[lens].decision, 'pending');
  }
  for (const puzzle of pack.puzzleInstances) {
    const lesson = lessons.find(l => l.edition.id === puzzle.editionId);
    const keys = new Set(lesson.subjects.map(s => s.type + '/' + s.id));
    for (const step of puzzle.steps) {
      assert.ok(keys.has('step/' + step.id));
      for (const v of step.answerVariants) assert.ok(keys.has('answer-variant/' + v.id));
      for (const h of step.hints) assert.ok(keys.has('hint/' + h.id));
      for (const f of step.feedbackMessages) assert.ok(keys.has('feedback/' + f.id));
    }
    for (const id of lesson.edition.reviewPromptIds) assert.ok(keys.has('transfer/' + id));
  }
  assert.ok(lessons.flatMap(l => l.subjects).some(s => s.type === 'target' && s.content.lessonUses.length > 1));
});

test('stale candidate or omitted input fails closed', () => {
  assert.throws(() => buildEditorialHandoff(path => path.endsWith('/manifest.json') ? Buffer.from('{}') : read(path)), /Stale candidate manifest/);
  assert.throws(() => buildEditorialHandoff(path => path.endsWith('/pack.json') ? Buffer.from('{}') : read(path)), /Stale candidate file/);
  assert.throws(() => buildEditorialHandoff(path => path.endsWith('/dialogue-practice.json') ? Buffer.from('{}') : read(path)), /Stale candidate file/);
});

test('reviewed story occurrences and inherited evidence are complete and bound', () => {
  const projection = JSON.parse(read(candidate + '/reviewed-projection.json'));
  const expected = new Map(projection.highlightRefs.map(h => [h.id, h]));
  const highlights = lessons.flatMap(l => l.subjects.filter(s => s.type === 'highlight'));
  assert.equal(highlights.length, 522);
  assert.equal(new Set(highlights.map(h => h.id)).size, expected.size);
  for (const h of highlights) {
    assert.deepEqual(h.content.highlight, expected.get(h.id));
    const spark = projection.sparks.find(s => s.id === h.content.highlight.sparkId);
    assert.equal(h.content.surface, highlightSurface(spark.body, h.content.highlight.startOffset, h.content.highlight.endOffset));
    assert.ok(h.references.provenance.every(p => p.relation === 'inherited' || p.subjectId === h.id));
    for (const p of h.references.provenance.filter(p => p.subjectId === h.content.highlight.sparkId))
      assert.ok(p.relation === 'inherited' && p.via.includes('highlight-spark/' + p.subjectId));
    if (h.id.includes('-gloss-')) assert.equal(h.content.internalGlossDecision.decision, 'accept');
  }
  const evidence = new Map(pack.evidenceLinks.map(e => [e.id, e]));
  const rights = new Map(pack.rightsRecords.map(r => [r.id, r]));
  for (const lesson of lessons) {
    const puzzle = pack.puzzleInstances.find(p => p.id === lesson.edition.puzzleInstanceId);
    for (const s of lesson.subjects.filter(s => s.type === 'puzzle' || s.type === 'transfer')) {
      const targetIds = s.type === 'puzzle' ? puzzle.steps.map(step => step.targetId)
        : [pack.reviewPrompts.find(p => p.id === s.id).targetId];
      const subjectIds = new Set(targetIds.flatMap(id => [id, ...pack.linguisticRecords.filter(r => r.targetId === id).map(r => r.id)]));
      for (const link of pack.evidenceLinks.filter(e => subjectIds.has(e.subjectId))) {
        assert.ok(s.references.evidence.some(e => e.id === link.id));
        assert.ok(s.references.provenance.some(p => p.evidenceId === link.id && p.relation === 'inherited' && p.via.length));
        assert.ok(s.references.rights.some(r => rights.get(r.id)?.subjectId === link.sourceId));
      }
      for (const link of s.references.evidence) assert.deepEqual(link, evidence.get(link.id));
    }
  }
});

test('highlight offsets count Unicode scalars', () => {
  assert.equal(highlightSurface('A😀bç', 1, 3), '😀b');
  assert.throws(() => highlightSurface('A😀bç', 1, 5), /Invalid highlight offsets/);
});
