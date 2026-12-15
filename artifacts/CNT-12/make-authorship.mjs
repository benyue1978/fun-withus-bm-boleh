import { readFileSync, writeFileSync } from 'node:fs';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const write = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
const graph = read('content/drafts/cnt-12-arc4.json');
const items = [];
for (const [kind, subjects] of [
  ['target', graph.targets], ['linguisticRecord', graph.linguisticRecords],
  ['step', graph.puzzleInstances.flatMap((p) => p.steps)],
  ['answerVariant', graph.puzzleInstances.flatMap((p) => p.steps.flatMap((s) => s.answerVariants))],
  ['reviewPrompt', graph.reviewPrompts],
]) for (const subject of subjects) items.push({ id: subject.id, kind, rightsStatus: 'pending', editorialDecision: 'not-reviewed' });
write('artifacts/CNT-12/authorship.json', {
  actorId: '/root/content_ops02', roleId: 'content-author', runId: 'not-exposed-by-runtime',
  origin: 'Original provisional agent-authored glosses, examples and learning copy. Lexical sense references are pinned separately.',
  permittedUses: ['internal draft evaluation'],
  limits: 'Original copy remains pending rights reconciliation and qualified editorial review. No source sentences copied or public release authorized.',
  items,
});
