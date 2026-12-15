import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import console from 'node:console';
import Ajv2020 from 'ajv/dist/2020.js';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const report = read('artifacts/CNT-26/review.json');
const overlay = read(report.content.path);
const validate = new Ajv2020({ strict: false }).compile(read('content/reviews/review-report.schema.json'));
assert(validate(report), JSON.stringify(validate.errors));
assert.equal(report.verdict, 'pass');
assert.equal(report.content.sha256, sha(report.content.path));
assert.notEqual(report.author.actorId, report.reviewer.actorId);
assert.deepEqual(report.dependencies, overlay.inputs);
for (const pin of [...report.dependencies, report.schema, report.authorSkill, report.reviewerSkill])
  assert.equal(sha(pin.path), pin.sha256, 'Changed ' + pin.path);
for (const finding of report.findings) if (['S1', 'S2'].includes(finding.severity)) {
  assert.equal(finding.disposition, 'fixed');
  assert.equal(finding.recheck.result, 'verified');
  assert.equal(finding.recheck.contentSha256, report.content.sha256);
  assert.notEqual(finding.recheck.actorId, report.author.actorId);
}
console.log('Verified independent review record and exact input hashes');
