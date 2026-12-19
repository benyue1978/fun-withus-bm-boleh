import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { evaluateReview } from '../scripts/review-quality.mjs';

const read = file => readFileSync('artifacts/REVIEW-QA-01/' + file);
const challenge = read('challenge.json');
const key = JSON.parse(read('key-adjudicated.json'));
const report = JSON.parse(read('report.json'));

test('the recorded blind review passes the independently adjudicated key', () => {
  assert.equal(evaluateReview(challenge, key, report).status, 'pass');
});
test('the original key remains available and exposes the disputed finding', () => {
  const original = JSON.parse(read('key.json'));
  assert.deepEqual(evaluateReview(challenge, original, report).falsePositives, ['RQ-C']);
});
test('missing evidence, role collision and stale bindings fail closed', () => {
  const sameRole = globalThis.structuredClone(report);
  sameRole.reviewerRole = "  " + JSON.parse(challenge).authorRole.toUpperCase() + "  ";
  assert.throws(() => evaluateReview(challenge, key, sameRole), /roles/);
  const stale = globalThis.structuredClone(report);
  stale.challengeSha256 = '0'.repeat(64);
  assert.throws(() => evaluateReview(challenge, key, stale), /binding/);
  const fabricated = globalThis.structuredClone(report);
  fabricated.cases[0].evidence = 'not in source';
  assert.throws(() => evaluateReview(challenge, key, fabricated), /observation/);
  const trivial = globalThis.structuredClone(report);
  trivial.cases[0].evidence = ';';
  trivial.cases[0].rationale = 'unrelated';
  assert.throws(() => evaluateReview(challenge, key, trivial), /observation/);
  const incomplete = globalThis.structuredClone(report);
  incomplete.cases.pop();
  assert.throws(() => evaluateReview(challenge, key, incomplete), /Incomplete/);
});
test('missed blocking findings and false positives fail calibration', () => {
  const missed = globalThis.structuredClone(report);
  missed.cases[0].verdict = 'clean';
  missed.cases[0].severity = null;
  assert.equal(evaluateReview(challenge, key, missed).status, 'fail');
  const falsePositive = globalThis.structuredClone(report);
  falsePositive.cases[4].verdict = 'finding';
  falsePositive.cases[4].severity = 'S3';
  assert.equal(evaluateReview(challenge, key, falsePositive).status, 'fail');
});
