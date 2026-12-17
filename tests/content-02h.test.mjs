import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = 'content/public-drafts/content-02h/';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const pack = read(dir + 'pack.json');

test('the corrected final daily batch precedes synthesis without duplicate dates', () => {
  const pins = read(dir + 'source-packs.json');
  const finalDaily = read(pins.at(-1).path);
  const dates = [...finalDaily.editions, ...pack.editions].map(e => Date.parse(e.releaseLocalDate));
  for (let i = 1; i < dates.length; i++) assert.equal(dates[i] - dates[i - 1], 86_400_000);
});

test('four synthesis lessons reuse eight earlier targets without introducing new targets', () => {
  const sources = read(dir + 'source-packs.json').flatMap(p => read(p.path).targets);
  assert.deepEqual(pack.editionIds, ['l57', 'l58', 'l59', 'l60']);
  assert.equal(pack.targets.length, 0);
  for (const puzzle of pack.puzzleInstances) {
    assert.equal(puzzle.steps.length, 8);
    assert.equal(new Set(puzzle.targetIds).size, 8);
    for (const step of puzzle.steps) {
      assert.ok(sources.some(t => t.id === step.targetId));
      const accepted = step.answerVariants.find(a => a.decision === 'accept').response;
      const rejected = step.answerVariants.find(a => a.decision === 'reject').response;
      assert.notDeepEqual(accepted.pairs, rejected.pairs);
      assert.equal(accepted.pairs.length, 2);
    }
  }
});

test('story highlights bind Unicode offsets and original body hashes', () => {
  const targets = read(dir + 'source-packs.json').flatMap(p => read(p.path).targets);
  for (const mark of pack.highlightRefs) {
    const spark = pack.sparks.find(s => s.id === mark.sparkId);
    const target = targets.find(t => t.id === mark.targetId);
    assert.equal(hash(spark.body), mark.bodyChecksum);
    assert.equal([...spark.body].slice(mark.startOffset, mark.endOffset).join('').toLocaleLowerCase('ms'),
      target.forms[0].toLocaleLowerCase('ms'));
  }
});

test('synthesis story evidence retains the original claim limitations', () => {
  const prior = read(dir + 'source-packs.json').map(p => read(p.path));
  for (const spark of pack.sparks) {
    const mark = pack.highlightRefs.find(h => h.sparkId === spark.id);
    const sourcePack = prior.find(p => p.targets.some(t => t.id === mark.targetId));
    const target = sourcePack.targets.find(t => t.id === mark.targetId);
    const original = sourcePack.evidenceLinks.find(e => e.id === target.evidenceLinkIds[0]);
    const evidence = pack.evidenceLinks.find(e => e.id === spark.evidenceLinkIds[0]);
    assert.ok(evidence.claim.includes(original.claim));
    assert.equal(evidence.locator, original.locator);
  }
});

test('each reused target is matched in two distinct situations', () => {
  const contexts = read(dir + 'contexts.json');
  for (const [index, puzzle] of pack.puzzleInstances.entries()) {
    const seen = new Map();
    for (const step of puzzle.steps) {
      const accepted = step.answerVariants.find(a => a.decision === 'accept').response;
      for (const pair of accepted.pairs) {
        const left = step.interaction.leftItems.find(i => i.id === pair.leftItemId).text;
        const right = step.interaction.rightItems.find(i => i.id === pair.rightItemId).text;
        const key = right;
        seen.set(key, [...(seen.get(key) ?? []), left]);
      }
    }
    assert.equal(seen.size, contexts[index].length);
    for (const uses of seen.values()) assert.equal(new Set(uses).size, 2);
  }
});
