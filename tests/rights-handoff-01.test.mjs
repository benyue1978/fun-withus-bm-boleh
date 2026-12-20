import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { canonicalChecksum, packContentChecksum } from '../scripts/canonical-content.mjs';
import { buildRightsHandoff } from '../scripts/build-rights-handoff.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const baselinePath = 'artifacts/LANG-FIX-03-BUILD/candidate/pack.json';
const evidence = Buffer.from('SYNTHETIC TEST EVIDENCE ONLY');

function fixture() {
  const before = JSON.parse(readFileSync(baselinePath));
  const after = globalThis.structuredClone(before);
  for (const right of after.rightsRecords) right.permittedUses.push('public-distribution');
  const sourceChecksum = packContentChecksum(before);
  const records = [...before.sources.map((r, i) => ['sourceRecord', r, after.sources[i]]),
    ...before.rightsRecords.map((r, i) => ['rightsRecord', r, after.rightsRecords[i]])]
    .map(([kind, old, next]) => ({ kind, id: old.id, beforeSha256: canonicalChecksum(old),
      afterSha256: canonicalChecksum(next), decision: 'approved', evidenceReference: 'synthetic/evidence', evidenceSha256: hash(evidence) }));
  const review = { formatVersion: 1, sourceChecksum, intendedUse: 'public-distribution',
    reviewer: { id: 'synthetic-reviewer', role: 'rights-reviewer', qualification: 'qualified-rights-reviewer' }, records };
  const displayEntries = after.sources.flatMap(source => source.rightsRecordIds.map(id => {
    const right = after.rightsRecords.find(r => r.id === id);
    return { sourceId: source.id, rightsRecordId: id, display: { title: source.title,
      creator: source.creatorAttribution, publisher: source.publisher ?? source.creatorAttribution,
      sourceUrl: source.canonicalUrl, licenseUrl: null, license: 'Synthetic test license',
      attribution: right.attribution, scopeNotice: 'Synthetic test scope' } };
  }));
  const legacy = JSON.parse(readFileSync('artifacts/LANG-FIX-03-BUILD/candidate/credits.json'));
  const subject = { formatVersion: 2, packId: after.packId, packVersion: after.packVersion,
    contentChecksum: packContentChecksum(after), entries: displayEntries, formatChanges: legacy.formatChanges };
  const displayApproval = { formatVersion: 1, decision: 'approved', reviewer: review.reviewer,
    subjectSha256: canonicalChecksum(subject), evidenceReference: 'synthetic/evidence', evidenceSha256: hash(evidence) };
  const resolveEvidence = file => file === 'synthetic/evidence' ? evidence : readFileSync(file);
  return { contentBytes: Buffer.from(JSON.stringify(after) + '\n'), review, displayEntries, displayApproval, resolveEvidence };
}

test('synthetic reviewed handoff retains provenance and projects only display fields', () => {
  const input = fixture();
  const result = buildRightsHandoff(input);
  assert.equal(result.history.records.length, 390);
  assert.equal(result.credits.entries.length, 195);
  assert.equal(result.learnerCredits.formatChanges.length, 11);
  assert.equal(result.learnerCredits.entries[0].rightsRecordId, undefined);
  assert.equal(result.learnerCredits.entries[0].permittedUses, undefined);
  assert.equal(result.learnerCredits.displayReview, undefined);
});

test('agent rights review requires the same evidence and public-use grants', () => {
  const input = fixture();
  input.review.reviewer.qualification = 'agent-rights-reviewer';
  input.displayApproval.reviewer = { ...input.review.reviewer };
  assert.equal(buildRightsHandoff(input).history.review.reviewer.qualification, 'agent-rights-reviewer');
  const invalid = { ...input.review, reviewer: { ...input.review.reviewer, qualification: 'unverified' } };
  assert.throws(() => buildRightsHandoff({ ...input, review: invalid }));
  assert.throws(() => buildRightsHandoff({ ...input, displayApproval: { ...input.displayApproval,
    reviewer: { ...input.displayApproval.reviewer, qualification: 'unverified' } } }));
  const pack = JSON.parse(input.contentBytes);
  pack.rightsRecords[0].permittedUses = ['learner-projection'];
  assert.throws(() => buildRightsHandoff({ ...input, contentBytes: Buffer.from(JSON.stringify(pack)) }));
});

test('missing approvals, stale evidence, incomplete display and ungranted rights fail closed', () => {
  const input = fixture();
  assert.throws(() => buildRightsHandoff({ ...input, displayApproval: null }));
  assert.throws(() => buildRightsHandoff({ ...input, displayApproval: { ...input.displayApproval, evidenceSha256: 'a'.repeat(64) } }));
  assert.throws(() => buildRightsHandoff({ ...input, displayEntries: input.displayEntries.slice(1) }));
  assert.throws(() => buildRightsHandoff({ ...input, review: { ...input.review, records: input.review.records.slice(1) } }));
  const pack = JSON.parse(input.contentBytes);
  pack.rightsRecords[0].permittedUses = ['learner-projection'];
  assert.throws(() => buildRightsHandoff({ ...input, contentBytes: Buffer.from(JSON.stringify(pack)) }));
  assert.throws(() => buildRightsHandoff({ ...input, resolveEvidence: file => file.includes('pack.json') ? Buffer.from('{}') : input.resolveEvidence(file) }));
});

test('even a matching display approval cannot promote learner-only rights', () => {
  const input = fixture();
  const bytes = readFileSync(baselinePath);
  const pack = JSON.parse(bytes);
  const legacy = JSON.parse(readFileSync('artifacts/LANG-FIX-03-BUILD/candidate/credits.json'));
  const subject = { formatVersion: 2, packId: pack.packId, packVersion: pack.packVersion,
    contentChecksum: packContentChecksum(pack), entries: input.displayEntries, formatChanges: legacy.formatChanges };
  assert.throws(() => buildRightsHandoff({ ...input, contentBytes: bytes,
    displayApproval: { ...input.displayApproval, subjectSha256: canonicalChecksum(subject) } }),
  /Invalid candidate public asset binding/);
});
