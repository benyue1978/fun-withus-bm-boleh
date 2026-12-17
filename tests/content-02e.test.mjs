import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { bindWordChallenges } from '../scripts/word-challenge-descriptors.mjs';
import { projectLearnerPack } from '../scripts/public-contract-v1.3.mjs';

const read = path => JSON.parse(readFileSync('content/public-drafts/content-02e/' + path, 'utf8'));
const pack = read('pack.json');

test('covers seven distinct daily editions and 112 distinct transfer contexts', () => {
  assert.deepEqual(pack.editionIds, Array.from({ length: 7 }, (_, i) => 'l' + String(i + 36).padStart(2, '0')));
  assert.equal(new Set(pack.targets.map(t => t.forms[0])).size, 56);
  assert.equal(new Set(pack.reviewPrompts.map(p => p.transferContext)).size, 112);
  for (const prompt of pack.reviewPrompts) {
    const target = pack.targets.find(t => t.id === prompt.targetId);
    assert.ok(prompt.answerModel.toLocaleLowerCase('ms').includes(target.forms[0].toLocaleLowerCase('ms')), prompt.id);
  }
});

test('highlights bind exact Unicode scalar offsets and body hashes', () => {
  for (const highlight of pack.highlightRefs) {
    const spark = pack.sparks.find(s => s.id === highlight.sparkId);
    const target = pack.targets.find(t => t.id === highlight.targetId);
    assert.equal(createHash('sha256').update(spark.body).digest('hex'), highlight.bodyChecksum);
    assert.equal([...spark.body].slice(highlight.startOffset, highlight.endOffset).join('').toLocaleLowerCase('ms'),
      target.forms[0].toLocaleLowerCase('ms'));
  }
});

test('ordering and choice responses retain distinct typed identities', () => {
  for (const puzzle of pack.puzzleInstances) for (const step of puzzle.steps) {
    const accepted = step.answerVariants.find(a => a.decision === 'accept').response;
    const interaction = step.interaction;
    if (interaction.kind === 'sentence-ordering') {
      assert.notDeepEqual(interaction.items.map(i => i.id), accepted.orderedItemIds);
      assert.deepEqual(new Set(interaction.items.map(i => i.id)), new Set(accepted.orderedItemIds));
    } else if (interaction.kind === 'word-form-meaning') {
      const target = pack.targets.find(t => t.id === step.targetId);
      assert.equal(interaction.meanings.find(m => m.id === accepted.meaningId).text, target.glosses[0].text);
    }
  }
});

test('draft morphology descriptors bind and reject stale checksums', () => {
  const descriptors = read('word-challenges.json');
  const projection = projectLearnerPack(pack);
  assert.deepEqual(descriptors.map(d => [d.kind, d.editionId]), [['root-affix', 'l40'], ['reduplication', 'l41']]);
  assert.deepEqual(bindWordChallenges(descriptors, projection), descriptors);
  assert.throws(() => bindWordChallenges([{ ...descriptors[0], pack: { ...descriptors[0].pack, checksum: 'stale' } }], projection));
});

test('word-form comparisons distinguish derived and repeated meanings', () => {
  const step = (edition, number) => pack.puzzleInstances.find(p => p.editionId === edition).steps[number - 1];
  for (const [edition, number, prompt, alternative] of [
    ['l40', 5, /penting and kepentingan/, 'importance'],
    ['l40', 8, /sukar and kesukaran/, 'difficulty'],
    ['l41', 2, /masing-masing/, 'one']
  ]) {
    const s = step(edition, number);
    assert.match(s.prompt, prompt);
    assert.ok(s.interaction.meanings.some(m => m.text === alternative));
    const answer = s.answerVariants.find(a => a.decision === 'accept').response;
    assert.notEqual(s.interaction.meanings.find(m => m.id === answer.meaningId).text, alternative);
    assert.ok(pack.targets.find(t => t.id === s.targetId).evidenceLinkIds.some(id => id.endsWith('-grammar')));
  }
});
