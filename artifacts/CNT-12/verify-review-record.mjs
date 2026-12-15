import assert from 'node:assert/strict';
import console from 'node:console';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import Ajv2020 from 'ajv/dist/2020.js';
const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const review = read('artifacts/CNT-12/review.json'), manifest = read('artifacts/CNT-12/author-manifest.json');
const validate = new Ajv2020({ strict: false }).compile(read('content/reviews/review-report.schema.json'));
assert(validate(review), JSON.stringify(validate.errors));
assert.equal(review.content.sha256, sha(review.content.path));
assert.equal(review.author.actorId, manifest.actorId);
assert.notEqual(review.author.actorId, review.reviewer.actorId);
assert.equal(review.verdict, 'pass');
assert.deepEqual(review.dependencies, manifest.dependencies);
for (const p of [review.schema, review.authorSkill, review.reviewerSkill]) assert.equal(sha(p.path), p.sha256);
for (const f of review.findings) {
  assert.equal(f.recheck.contentSha256, review.content.sha256);
  if (f.severity === 'S1' || f.severity === 'S2') {
    assert.equal(f.disposition, 'fixed');
    assert.equal(f.recheck.result, 'verified');
    assert.notEqual(f.recheck.actorId, review.author.actorId);
  }
}
for (const f of manifest.reviewFindings) {
  const match = review.findings.find((x) => x.id === f.id);
  assert(match && match.disposition === 'fixed' && match.recheck.result === 'verified');
  assert.equal(f.disposition, 'fixed-verified');
}
console.log('Independent review schema, findings, identity and hashes verified');
