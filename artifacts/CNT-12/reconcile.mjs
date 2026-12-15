import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const previous = ['cnt-01-target-graph', 'cnt-04-target-graph', 'cnt-06-target-graph', 'cnt-08-arc3', 'cnt-10-arc3']
  .map(n => 'content/drafts/' + n + '.json');
const path = 'content/drafts/cnt-12-arc4.json', graph = read(path);
const forms = [...previous.flatMap(p => read(p).targets), ...graph.targets]
  .flatMap(t => t.forms.map(f => f.normalize('NFC').toLocaleLowerCase('ms-MY')));
assert.equal(forms.length, 120);
assert.equal(new Set(forms).size, 120);
assert.equal(graph.puzzleInstances.length, 3);
assert.equal(graph.reviewPrompts.length, 15);
assert.deepEqual(graph.puzzleInstances.map(p => p.editionId), ['edition-22', 'edition-23', 'edition-24']);
assert(graph.puzzleInstances.every(p => p.steps.length === 5));
writeFileSync('artifacts/CNT-12/arc4-reconciliation.json', JSON.stringify({
  result: 'pass', inputs: [...previous, path], editions: graph.puzzleInstances.map(p => p.editionId),
  targetCount: 15, puzzleCount: 3, stepCount: 15, transferCount: 15, cumulativeDistinctForms: 120,
  scope: 'Arc 4 first three editions and earlier unique target forms. Editions 25–28 and Sparks remain separate tasks.'
}, null, 2) + '\n');
console.log('Verified 120 distinct target forms and 15 Arc 4 transfers');
