import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import console from 'node:console';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const write = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
const basePath = 'content/drafts/cnt-14-arc4.json';
const base = read(basePath), rows = read('artifacts/CNT-19/copy.json');
const originals = base.puzzleInstances.filter(p => ['edition-25', 'edition-26'].includes(p.editionId));
assert.equal(originals.length, 2);
const editorialReviews = [], supersededReviewIds = [], supersededAnswerIds = [], originalEditorialChecksums = [];
let i = 0;
const puzzles = originals.map(original => {
  const puzzle = globalThis.structuredClone(original);
  puzzle.templateRef = { id: 'context-expression-matching.v1', version: 1 };
  puzzle.prompt = 'Padankan setiap situasi dengan ayat yang sesuai.';
  puzzle.steps = puzzle.steps.map(step => {
    const row = rows[i], order = i++ % 2 ? [1, 0] : [0, 1];
    const [context1, context2, expression1, expression2, hint1, hint2, accept, reject] = row;
    const left = [1, 2].map(n => step.id + '-cnt19-context-' + n);
    const right = [1, 2].map(n => step.id + '-cnt19-expression-' + n);
    const previous = base.editorialReviews.filter(r => r.subjectType === 'step' && r.subjectId === step.id ||
      r.subjectType === 'answerVariant' && step.answerVariants.some(v => v.id === r.subjectId));
    supersededReviewIds.push(...previous.map(r => r.id));
    originalEditorialChecksums.push(...previous.map(r => ({ id: r.id, checksum: canonicalChecksum(r) })));
    supersededAnswerIds.push(...step.answerVariants.map(v => v.id));
    const kind = 'context-expression-matching';
    step.prompt = puzzle.prompt;
    step.interaction = { kind, leftItems: [context1, context2].map((text, n) => ({ id: left[n], text })),
      rightItems: order.map(n => ({ id: right[n], text: [expression1, expression2][n] })) };
    step.answerVariants = ['accept', 'reject'].map((decision, n) => {
      const id = step.id + '-cnt19-answer-' + decision;
      const feedbackRefId = step.id + '-feedback-' + decision;
      const reviewId = id + '-editorial';
      editorialReviews.push({ id: reviewId, subjectType: 'answerVariant', subjectId: id, locale: 'ms-MY',
        reviewerQualification: 'not-assessed', decision: 'not-reviewed', date: null,
        notes: 'Original provisional replacement. Qualified language and rights review remain pending.' });
      return { id, response: { kind, pairs: left.map((leftItemId, j) => ({ leftItemId, rightItemId: right[n ? 1 - j : j] })) },
        decision, rationale: n ? reject : accept, feedbackRefId, editorialReviewIds: [reviewId] };
    });
    const oldStepReview = previous.find(r => r.subjectType === 'step');
    editorialReviews.push({ ...oldStepReview, id: step.id + '-cnt19-editorial',
      notes: 'Original provisional replacement. Qualified language and rights review remain pending.' });
    step.hints = [hint1, hint2].map((text, n) => ({ id: step.id + '-hint-' + (n + 1), level: n + 1, locale: 'ms-MY', text }));
    step.feedbackMessages = [accept, reject].map((text, n) => ({ id: step.id + '-feedback-' + (n ? 'reject' : 'accept'), locale: 'ms-MY', text }));
    return step;
  });
  return puzzle;
});
assert.equal(i, 10);
const pins = read('artifacts/CNT-19/input-revisions.json');
for (const pin of pins) assert.equal(sha(pin.path), pin.sha256, 'Stale input ' + pin.path);
write('content/overrides/cnt-19-template-balance.json', {
  format: 'bm-boleh-puzzle-override', formatVersion: 1, sourceIssue: 'https://github.com/benyue1978/fun-withus-bm-boleh/issues/176',
  intakeRevision: '62e1514c4bfd94113b0bf87d974a8443ad3c894e',
  inputs: pins,
  originalPuzzleChecksums: originals.map(p => ({ id: p.id, checksum: canonicalChecksum(p) })),
  originalEditorialChecksums,
  supersedes: { puzzleIds: originals.map(p => p.id), answerVariantIds: supersededAnswerIds,
    editorialReviewIds: supersededReviewIds },
  puzzleInstances: puzzles, editorialReviews,
  limits: 'Original source evidence remains lexical only. New copy is provisional and has no qualified-editor or public rights approval.'
});
console.log('Built two replacement puzzles and ten steps');
