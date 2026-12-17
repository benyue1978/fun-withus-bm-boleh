import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dir = 'content/public-drafts/content-01/';
const pack = JSON.parse(readFileSync(dir + 'pack.json', 'utf8'));
test('accepted choices appear in varied positions and retain their target identity', () => {
  const positions = new Map();
  for (const puzzle of pack.puzzleInstances) for (const step of puzzle.steps) {
    const target = pack.targets.find(t => t.id === step.targetId);
    const accepted = step.answerVariants.find(a => a.decision === 'accept').response;
    const interaction = step.interaction;
    if (interaction.kind === 'situation-register-choice') {
      const index = interaction.options.findIndex(o => o.id === accepted.optionId);
      assert.equal(interaction.options[index].label, target.forms[0]);
      positions.set(interaction.kind + ':' + index, true);
    } else if (interaction.kind === 'word-form-meaning') {
      const index = interaction.meanings.findIndex(o => o.id === accepted.meaningId);
      assert.equal(interaction.meanings[index].text, target.glosses[0].text);
      positions.set(interaction.kind + ':' + index, true);
    } else if (interaction.kind === 'context-expression-matching') {
      const index = interaction.rightItems.findIndex(o => o.id === accepted.pairs[0].rightItemId);
      assert.equal(interaction.rightItems[index].text, target.forms[0]);
      positions.set(interaction.kind + ':' + index, true);
    } else if (interaction.kind === 'sentence-ordering') {
      assert.notDeepEqual(interaction.items.map(i => i.id), accepted.orderedItemIds);
    }
  }
  for (const kind of ['situation-register-choice', 'word-form-meaning', 'context-expression-matching'])
    for (const index of [0, 1]) assert.ok(positions.has(kind + ':' + index), kind + ':' + index);
});
test('all transfer models contain their proposed form', () => {
  for (const prompt of pack.reviewPrompts) {
    const target = pack.targets.find(t => t.id === prompt.targetId);
    assert.ok(prompt.answerModel.toLocaleLowerCase('ms').includes(target.forms[0].toLocaleLowerCase('ms')), prompt.id);
  }
});

test('classroom object glosses are English and match the intended senses', () => {
  const lessons = JSON.parse(readFileSync('content/public-drafts/content-01/lessons.json', 'utf8'));
  assert.deepEqual(lessons[5].rows.map(([form, gloss]) => [form, gloss]), [
    ['ini', 'this'], ['itu', 'that'], ['buku', 'book'], ['pen', 'pen'],
    ['beg', 'bag'], ['kerusi', 'chair'], ['meja', 'table'], ['benda', 'thing'],
  ]);
});
