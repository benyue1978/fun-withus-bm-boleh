import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import Ajv2020 from 'ajv/dist/2020.js';

const clone = (value) => JSON.parse(JSON.stringify(value));
const read = (path) => JSON.parse(readFileSync(path, 'utf8'));
const hash = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');
const schema = read('content/reviews/review-report.schema.json');
const report = read('artifacts/CONTENT-OPS-02/sample-review.json');
const validate = new Ajv2020({ allErrors: true }).compile(schema);

test('sample satisfies the portable review schema and pins exact input bytes', () => {
  assert.equal(validate(report), true, JSON.stringify(validate.errors));
  assert.equal(hash(report.content.path), report.content.sha256);
  for (const pin of [report.schema, ...report.dependencies]) {
    assert.equal(hash(pin.path), pin.sha256, pin.path);
  }
  for (const pin of [report.authorSkill, report.reviewerSkill]) {
    assert.equal(hash(pin.path), pin.sha256, pin.path);
  }
  assert.notEqual(report.author.actorId, report.reviewer.actorId);
  const ids = new Set(report.findings.map((finding) => finding.id));
  assert.equal(ids.size, report.findings.length);
  for (const lens of report.lenses) {
    for (const id of lens.findingIds) {
      assert.ok(ids.has(id));
      assert.equal(report.findings.find((finding) => finding.id === id).lensId, lens.lensId);
    }
  }
  for (const finding of report.findings.filter((item) => item.disposition === 'fixed')) {
    assert.equal(finding.recheck.result, 'verified');
    assert.notEqual(finding.recheck.actorId, report.author.actorId);
    assert.ok(finding.fixReference.includes(finding.recheck.contentSha256));
  }
  assert.equal(report.verdict, 'blocked');
  assert.ok(report.findings.some((finding) => finding.disposition === 'open' && finding.severity === 'S2'));
});

test('every lens is required exactly once', () => {
  for (let i = 0; i < report.lenses.length; i++) {
    const missing = clone(report);
    missing.lenses.splice(i, 1);
    assert.equal(validate(missing), false);
    const duplicate = clone(report);
    duplicate.lenses[i] = duplicate.lenses[(i + 1) % duplicate.lenses.length];
    assert.equal(validate(duplicate), false);
  }
});

test('unknown fields and missing evidence are rejected', () => {
  const invalid = clone(report);
  invalid.lenses[0].evidence = [];
  assert.equal(validate(invalid), false);
  const extra = clone(report);
  extra.qualifiedEditorApproved = true;
  assert.equal(validate(extra), false);
});
