import { readFileSync, writeFileSync } from 'node:fs';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const write = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
const graph = read('content/drafts/cnt-14-arc4.json');
const items = [];
for (const [kind, subjects] of [
  ['target', graph.targets], ['linguisticRecord', graph.linguisticRecords],
  ['step', graph.puzzleInstances.flatMap((p) => p.steps)],
  ['answerVariant', graph.puzzleInstances.flatMap((p) => p.steps.flatMap((s) => s.answerVariants))],
  ['reviewPrompt', graph.reviewPrompts],
]) for (const subject of subjects) items.push({ id: subject.id, kind, rightsStatus: 'pending', editorialDecision: 'not-reviewed' });
write('artifacts/CNT-14/authorship.json', {
  actorId: '/root', roleId: 'content-author', runId: 'not-exposed-by-runtime',
  origin: 'Original provisional agent-authored glosses, examples and learning copy. Lexical sense references are pinned separately.',
  permittedUses: ['internal draft evaluation'],
  limits: 'Original copy remains pending rights reconciliation and qualified editorial review. No source sentences copied or public release authorized.',
  items,
});
const previous = read('content/drafts/cnt-12-arc4.json');
const earlier = ['cnt-01-target-graph', 'cnt-04-target-graph', 'cnt-06-target-graph', 'cnt-08-arc3', 'cnt-10-arc3'].flatMap((p) => read('content/drafts/' + p + '.json').targets);
const arc = [...previous.targets, ...graph.targets];
const forms = [...earlier, ...arc].flatMap((t) => t.forms.map((f) => f.normalize('NFC').toLocaleLowerCase('ms-MY')));
if (new Set(forms).size !== forms.length) throw Error('Duplicate target form');
const puzzles = [...previous.puzzleInstances, ...graph.puzzleInstances];
const transfers = [...previous.reviewPrompts, ...graph.reviewPrompts];
if (arc.length !== 35 || puzzles.length !== 7 || transfers.length !== 35) throw Error('Arc allocation');
write('artifacts/CNT-14/arc4-reconciliation.json', {
  result: 'pass', editions: puzzles.map((p) => p.editionId), targetCount: arc.length, puzzleCount: puzzles.length,
  stepCount: puzzles.flatMap((p) => p.steps).length, transferCount: transfers.length, cumulativeDistinctForms: forms.length,
  inputs: ['content/drafts/cnt-12-arc4.json', 'content/drafts/cnt-14-arc4.json'],
  scope: 'Arc 4 target, puzzle and transfer allocation only. Spark copy is a separate CNT-13 and CNT-15 deliverable.',
});
