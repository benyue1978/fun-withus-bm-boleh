import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import console from 'node:console';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const inputs = read('artifacts/CNT-25/input-revisions.json');
for (const pin of inputs) assert.equal(sha(pin.path), pin.sha256, 'Stale input ' + pin.path);
const draft = read('content/drafts/cnt-05-puzzles-sparks.json');
const original = draft.reviewPrompts.find(p => p.id === 'edition-06-review-2');
const review = draft.editorialReviews.find(r => r.id === original.editorialReviewIds[0]);
const evidence = read('artifacts/CNT-05/provenance-overlay.json').evidenceLinks.find(e => e.subjectId === original.id);
assert(review && evidence);
const newReview = { ...review, id: original.id + '-cnt25-editorial',
  notes: 'Provisional corrected answer model. Qualified language and rights review remain pending.' };
const replacement = { ...original, answerModel: 'Saya akan menaiki bas ekspres.', editorialReviewIds: [newReview.id] };
const overlay = { format: 'bm-boleh-transfer-override', formatVersion: 1,
  sourceIssue: 'https://github.com/benyue1978/fun-withus-bm-boleh/issues/184',
  inputs, original: { promptId: original.id, promptChecksum: canonicalChecksum(original),
    reviewId: review.id, reviewChecksum: canonicalChecksum(review),
    evidenceId: evidence.id, evidenceChecksum: canonicalChecksum(evidence) },
  replacement, editorialReview: newReview,
  finding: 'The original model states ticket possession without identifying the express bus type requested by the prompt.',
  limits: 'Lexical evidence supports bas only. The corrected original wording remains provisional.' };
writeFileSync('content/overrides/cnt-25-transport-transfer.json', JSON.stringify(overlay, null, 2) + '\n');
console.log('Built the Day 06 transfer override');
