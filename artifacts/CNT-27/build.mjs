import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import console from 'node:console';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import { read, originalGraph } from './graph.mjs';
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const inputs = read('artifacts/CNT-27/input-revisions.json');
for (const p of inputs) assert.equal(sha(p.path), p.sha256);
const graph = originalGraph(), pins = [], replacements = [], removedReviewIds = [], editorialReviews = [];
function pin(kind, id) {
  const item = graph[kind].find(x => x.id === id);
  assert(item, 'Missing ' + kind + ':' + id);
  if (!pins.some(p => p.kind === kind && p.id === id)) pins.push({ kind, id, checksum: canonicalChecksum(item) });
  return item;
}
for (const [id, model] of [
  ['edition-02-review-1', 'Kami makan di kantin selepas kelas.'],
  ['edition-02-review-2', 'Ali minum selepas berjalan jauh.'],
  ['edition-02-review-5', 'Saya pergi ke kedai untuk membeli sabun.'],
  ['edition-28-review-3', 'Boleh jururawat bantu saya?'],
]) {
  const original = pin('reviewPrompts', id);
  const target = pin('targets', original.targetId);
  assert(model.toLocaleLowerCase('ms-MY').includes(target.forms[0]));
  const evidence = graph.evidenceLinks.find(e => e.subjectType === 'reviewPrompt' && e.subjectId === id);
  assert(evidence, 'Missing lexical evidence ' + id);
  pin('evidenceLinks', evidence.id);
  const source = pin('sources', evidence.sourceId);
  for (const rightsId of source.rightsRecordIds) pin('rightsRecords', rightsId);
  const newIds = original.editorialReviewIds.map(oldId => {
    const review = pin('editorialReviews', oldId);
    assert.equal(review.subjectId, id);
    removedReviewIds.push(oldId);
    const next = { ...review, id: oldId + '-cnt27', reviewerQualification: 'not-assessed', decision: 'not-reviewed',
      date: null, notes: 'Corrected provisional transfer model. Qualified review remains pending.' };
    editorialReviews.push(next);
    return next.id;
  });
  replacements.push({ id, value: { ...original, answerModel: model, editorialReviewIds: newIds } });
}
const overlay = { format: 'bm-boleh-transfer-models-override', formatVersion: 1,
  sourceIssue: 'https://github.com/benyue1978/fun-withus-bm-boleh/issues/190', inputs, pins,
  replacements, removedReviewIds, editorialReviews,
  limits: 'Lexical source evidence supports bounded senses only. Original corrected wording remains provisional.' };
writeFileSync('content/overrides/cnt-27-transfer-models.json', JSON.stringify(overlay, null, 2) + '\n');
console.log('Built four transfer-model replacements');
