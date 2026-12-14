import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));
const fixturePath = path.join(directory, 'day-08-fixture.v1.0.0.json');
const fixture = JSON.parse(readFileSync(fixturePath, 'utf8'));
const sha256 = (value) => createHash('sha256').update(value, 'utf8').digest('hex');
const options = fixture.puzzle.step.interaction.options;
const optionIds = new Set(options.map(({ id }) => id));
const answerIds = new Set(fixture.puzzle.step.answerVariants.map(({ id }) => id));
const sourceIds = new Set(fixture.provenance.sourceRecords.map(({ id }) => id));
const targetId = fixture.target.id;

assert.equal(fixture.format, 'bm-boleh-day08-design-fixture');
assert.equal(fixture.fixtureVersion, '1.0.0');
assert.equal(fixture.status, 'provisional');
assert.equal(fixture.learnerPackEligible, false);
assert.equal(fixture.schemaConformance.claim, 'none');
assert.deepEqual(options.map(({ key }) => key), ['a', 'b', 'c']);
assert.equal(new Set(options.map(({ id }) => id)).size, options.length, 'option IDs must be unique');
assert.equal(new Set(fixture.puzzle.step.answerVariants.map(({ response }) => response.optionId)).size, options.length);
assert.equal(fixture.puzzle.editionId, fixture.edition.id);
assert.equal(fixture.puzzle.step.targetId, targetId);
assert.equal(fixture.spark.editionId, fixture.edition.id);
assert.equal(fixture.reviewPrompt.introducedByEditionId, fixture.edition.id);
assert.equal(fixture.reviewPrompt.targetId, targetId);
assert.deepEqual(fixture.spark.highlights.map(({ targetId: linkedTargetId }) => linkedTargetId), [targetId]);
assert.equal(fixture.saveAction.targetId, targetId);
assert.equal(fixture.saveAction.savedTargetRecord.targetId, targetId);
assert.notEqual(fixture.saveAction.savedTargetRecord.recordId, targetId, 'saved record must reference, not duplicate, the target');
assert.deepEqual(fixture.saveAction.journeyStates, ['unsaved', 'write-pending', 'saved-after-write-acknowledgement']);
assert.equal(fixture.saveAction.failureRecovery.state, 'pending-retry');
assert.equal(fixture.saveAction.failureRecovery.runtimeProof, false);

for (const option of options) {
  assert.ok(fixture.puzzle.step.answerVariants.some(({ response }) => response.optionId === option.id), `missing answer candidate for ${option.id}`);
  assert.ok(fixture.puzzle.step.feedbackMessages.some(({ optionId }) => optionId === option.id), `missing feedback for ${option.id}`);
}
for (const variant of fixture.puzzle.step.answerVariants) {
  assert.ok(optionIds.has(variant.response.optionId), `dangling option reference in ${variant.id}`);
  assert.equal(variant.editorialDecision, 'not-reviewed');
}
for (const feedback of fixture.puzzle.step.feedbackMessages) {
  assert.ok(optionIds.has(feedback.optionId), `dangling feedback option ${feedback.id}`);
}
for (const highlight of fixture.spark.highlights) {
  assert.equal(highlight.sparkId, fixture.spark.id);
  assert.equal(highlight.targetId, targetId);
  const codepoints = Array.from(fixture.spark.bodyExcerpt.text);
  assert.equal(codepoints.slice(highlight.startOffset, highlight.endOffset).join(''), highlight.surfaceText);
  assert.equal(sha256(fixture.spark.bodyExcerpt.text), highlight.bodyChecksum);
}
for (const link of fixture.provenance.evidenceLinks) {
  if (link.subjectType === 'target') assert.equal(link.subjectId, targetId);
  if (link.subjectType === 'answerVariant') assert.ok(answerIds.has(link.subjectId), `dangling answer evidence ${link.id}`);
  if (link.sourceId !== null) assert.ok(sourceIds.has(link.sourceId), `dangling source reference ${link.id}`);
}
assert.equal(fixture.provenance.evidenceLinks.filter(({ supportStatus }) => supportStatus === 'supported-within-stated-scope').length, 1);
assert.ok(fixture.provenance.evidenceLinks.some(({ supportStatus }) => supportStatus === 'unverified'));
assert.equal(fixture.provenance.rightsRecord.status, 'unknown');
assert.equal(fixture.provenance.editorialReview.status, 'not-reviewed');
assert.equal(fixture.reviewPrompt.answerModel.status, 'not-defined');
assert.equal(fixture.puzzle.step.evaluation.status, 'not-generated');

console.log('DES-02 fixture validation: PASS (IDs/references, ordered choices, answer/feedback closure, Unicode highlight/checksum, save-to-target linkage and retry states, provisional editorial and rights gates).');
console.log('DES-02 fixture validation: schemaConformance=none; learnerPackEligible=false; releaseEligibility=blocked.');
