import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projectLearnerPack } from '../scripts/public-contract-v1.3.mjs';
import { bindWordChallenges } from '../scripts/word-challenge-descriptors.mjs';

const dir = 'content/public-drafts/content-02b/';
const read = name => JSON.parse(readFileSync(dir + name, 'utf8'));
const pack = read('pack.json');
test('the seven editions bind distinct forms and original transfer models', () => {
  assert.deepEqual(pack.editionIds, ['l15','l16','l17','l18','l19','l20','l21']);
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
  assert.deepEqual(descriptors.map(d => d.kind), ['root-affix','reduplication']);
  assert.deepEqual(bindWordChallenges(descriptors, projection), descriptors);
  assert.throws(() => bindWordChallenges([{ ...descriptors[0], pack: { ...descriptors[0].pack, checksum: 'stale' } }], projection));
});

test('reviewed travel, clock, appointment and location senses are assessed', () => {
  const expected = {
    l15: ['klinik'],
    l17: ['platform'],
    l18: ['laluan', 'perhentian seterusnya', 'menukar bas', 'tiba', 'berangkat', 'pulang', 'destinasi', 'arah'],
    l19: ['minit', 'pukul tujuh setengah', 'pukul tujuh suku', 'kurang suku pukul lapan', 'tengah hari', 'tengah malam', 'awal', 'terawal'],
    l21: ['menukar masa', 'membatalkan temu janji', 'mengesahkan masa']
  };
  for (const [edition, forms] of Object.entries(expected)) {
    const targets = pack.targets.filter(t => t.introducedByStepId.startsWith(edition + '-'));
    for (const form of forms) {
      const target = targets.find(t => t.forms[0] === form);
      assert.ok(target, edition + ': ' + form);
      const models = pack.reviewPrompts.filter(p => p.targetId === target.id);
      assert.equal(models.length, 2);
      assert.ok(models.every(p => p.answerModel.toLocaleLowerCase('ms').includes(form)));
    }
  }
  const clock = pack.puzzleInstances.find(p => p.editionId === 'l19').steps;
  assert.match(clock[6].prompt, /awal and terawal/);
  assert.match(clock[7].prompt, /awal and terawal/);
  for (const step of clock.slice(6)) {
    assert.deepEqual(new Set(step.interaction.meanings.map(m => m.text)), new Set(['early', 'earliest']));
  }
  const registry = read('source-registry.json');
  for (const source of registry) {
    assert.ok(Number.isInteger(source.revision));
    assert.match(source.sha256, /^[a-f0-9]{64}$/);
    const record = pack.rightsRecords.find(r => r.subjectId === source.id);
    assert.equal(record.licenseOrConsent, source.license);
  }
});
