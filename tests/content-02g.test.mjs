import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projectLearnerPack } from '../scripts/public-contract-v1.3.mjs';
import { bindWordChallenges } from '../scripts/word-challenge-descriptors.mjs';

const dir = 'content/public-drafts/content-02g/';
const read = name => JSON.parse(readFileSync(dir + name, 'utf8'));
const pack = read('pack.json');
test('the seven editions bind distinct forms and original transfer models', () => {
  assert.deepEqual(pack.editionIds, ['l50','l51','l52','l53','l54','l55','l56']);
  assert.equal(new Set(pack.targets.flatMap(t => t.forms)).size, 56);
  assert.equal(new Set(pack.reviewPrompts.map(p => p.transferContext)).size, 112);
  for (const prompt of pack.reviewPrompts) {
    const form = pack.targets.find(t => t.id === prompt.targetId).forms[0];
    assert.ok(prompt.answerModel.toLocaleLowerCase('ms').includes(form.toLocaleLowerCase('ms')), prompt.id);
  }
});
test('answer identities survive display shuffling and ordering', () => {
  for (const puzzle of pack.puzzleInstances) for (const step of puzzle.steps) {
    const target = pack.targets.find(t => t.id === step.targetId);
    const accepted = step.answerVariants.find(a => a.decision === 'accept').response;
    const interaction = step.interaction;
    if (interaction.kind === 'situation-register-choice')
      assert.equal(interaction.options.find(o => o.id === accepted.optionId).label, target.forms[0]);
    if (interaction.kind === 'word-form-meaning')
      assert.equal(interaction.meanings.find(o => o.id === accepted.meaningId).text, target.glosses[0].text);
    if (interaction.kind === 'context-expression-matching')
      assert.equal(interaction.rightItems.find(o => o.id === accepted.pairs[0].rightItemId).text, target.forms[0]);
    if (interaction.kind === 'sentence-ordering') {
      assert.notDeepEqual(interaction.items.map(o => o.id), accepted.orderedItemIds);
      assert.ok(accepted.orderedItemIds.map(id => interaction.items.find(o => o.id === id).text).join(' ').toLowerCase().includes(target.forms[0].toLowerCase()));
    }
  }
});
test('draft challenge descriptors bind the exact projection', () => {
  const descriptors = read('word-challenges.json');
  const projection = projectLearnerPack(pack);
  assert.deepEqual(descriptors.map(d => d.kind), ['reduplication']);
  assert.deepEqual(bindWordChallenges(descriptors, projection), descriptors);
  assert.throws(() => bindWordChallenges([{ ...descriptors[0], pack: { ...descriptors[0].pack, checksum: 'stale' } }], projection));
});

test('blueprint templates and clarification contrasts remain explicit', () => {
  assert.deepEqual(pack.puzzleInstances.map(p => p.templateRef.id), [
    'situation-register.v1', 'context-expression-matching.v1', 'sentence-ordering.v1',
    'context-expression-matching.v1', 'context-expression-matching.v1',
    'word-form-meaning.v1', 'context-expression-matching.v1',
  ]);
  const steps = pack.puzzleInstances.find(p => p.editionId === 'l55').steps;
  assert.match(steps[6].prompt, /betul and betul-betul/);
  assert.match(steps[7].prompt, /satu and satu-satu/);
});
test('each target evidence resolves to a licensed source and rights record', () => {
  for (const target of pack.targets) for (const id of target.evidenceLinkIds) {
    const evidence = pack.evidenceLinks.find(e => e.id === id);
    assert.equal(evidence.subjectId, target.id);
    const source = pack.sources.find(s => s.id === evidence.sourceId);
    assert.ok(source);
    assert.ok(source.rightsRecordIds.some(rid => pack.rightsRecords.some(r =>
      r.id === rid && r.subjectId === source.id && r.status === 'eligible')));
  }
});

test('clarification reduplication choices distinguish emphasis and distribution', () => {
  const steps = pack.puzzleInstances.find(p => p.editionId === 'l55').steps;
  assert.deepEqual(steps[6].interaction.meanings.map(m => m.text).sort(),
    ['is that really right', 'is that right (without emphasis)'].sort());
  assert.deepEqual(steps[7].interaction.meanings.map(m => m.text).sort(),
    ['let me clarify one by one', 'let me clarify one item only'].sort());
});

test('release dates follow the preceding curriculum batch without overlap', () => {
  assert.deepEqual(pack.editions.map(e => e.releaseLocalDate),
    Array.from({ length: 7 }, (_, i) => '2027-03-' + (22 + i)));
});
