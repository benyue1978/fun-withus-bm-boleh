import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const dir = 'content/public-drafts/content-02h/';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const pack = read(dir + 'pack.json');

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
