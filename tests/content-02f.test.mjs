import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { projectLearnerPack } from '../scripts/public-contract-v1.3.mjs';
import { bindWordChallenges } from '../scripts/word-challenge-descriptors.mjs';

const dir = 'content/public-drafts/content-02f/';
const read = name => JSON.parse(readFileSync(dir + name, 'utf8'));
const pack = read('pack.json');
test('the seven editions bind distinct forms and original transfer models', () => {
  assert.deepEqual(pack.editionIds, ['l43','l44','l45','l46','l47','l48','l49']);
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

test('root and repeated forms have meaningful comparisons and source links', () => {
  const examples = [['l47-step-2', /rehat and berehat/], ['l47-step-6', /perlu and memerlukan/],
    ['l48-step-1', /barang and barang-barang/], ['l48-step-8', /terima kasih and terima kasih banyak-banyak/]];
  for (const [id, pattern] of examples) {
    const step = pack.puzzleInstances.flatMap(p => p.steps).find(s => s.id === id);
    assert.match(step.prompt, pattern);
    const target = pack.targets.find(t => t.id === step.targetId);
    assert.ok(target.evidenceLinkIds.some(e => e.endsWith('-grammar')));
  }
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


test('review fixes bind grammatical phrases, distinct emphasis and noun senses', () => {
  const target = id => pack.targets.find(t => t.id === id);
  const source = id => pack.evidenceLinks.find(e => e.id === target(id).evidenceLinkIds[0]).sourceId;
  assert.equal(target('l47-t07').forms[0], 'pintu masuk yang mudah diakses');
  assert.ok(pack.reviewPrompts.filter(p => p.targetId === 'l47-t07')
    .every(p => p.answerModel.toLowerCase().includes('pintu masuk yang mudah diakses')));
  assert.equal(source('l48-t06'), 'source-wikidata-arah-noun');
  assert.equal(source('l49-t04'), 'source-wikidata-tempat-noun');
  const step = pack.puzzleInstances.find(p => p.editionId === 'l48').steps[7];
  assert.deepEqual(new Set(step.interaction.meanings.map(m => m.text)),
    new Set(['thank you very much', 'thank you without added emphasis']));
});
