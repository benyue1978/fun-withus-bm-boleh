import { Buffer } from "node:buffer";
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { checkContent01Senses } from '../scripts/content-01-sense-contract.mjs';

const read = path => readFileSync(path);
const draft = 'content/public-drafts/content-01/';
const evidence = 'artifacts/CONTENT-01/';
const packBytes = read(draft + 'pack.json');
const reviewBytes = read(evidence + 'sense-review-cae0aa3.json');
const packSha256 = createHash('sha256').update(packBytes).digest('hex');
const reviewSha256 = createHash('sha256').update(reviewBytes).digest('hex');
const fixture = () => ({
  packBytes, reviewBytes, locatorBytes: read(draft + 'source-locators.json'),
  authorHandoff: JSON.parse(read(evidence + 'author-handoff.json')),
  // Synthetic dispositions exercise the checker without claiming an actual coordinator decision.
  disposition: { packSha256, reviewSha256,
    findings: ['C01', 'C02', 'C03', 'C04', 'C05', 'C07', 'C08']
      .map(id => ({ id, severity: 'S2', disposition: 'verified' })) },
});

test('binds all independently assessed targets with scoped decisions', () => {
  const result = checkContent01Senses(fixture());
  assert.equal(result.targetCount, 56);
  assert.equal(Object.values(result.decisions).reduce((a, b) => a + b, 0), 56);
  assert.ok(result.decisions['contextual-inference'] > 0 && result.decisions.constructed > 0);
  assert.match(result.scope, /do not establish qualified Malay approval/);
});

test('rejects changed pack, source locators, report and reviewer identity', () => {
  for (const key of ['packBytes', 'locatorBytes', 'reviewBytes']) {
    const f = fixture();
    f[key] = Buffer.concat([f[key], Buffer.from(' ')]);
    assert.throws(() => checkContent01Senses(f), /pin mismatch|does not bind/);
  }
  const f = fixture();
  f.authorHandoff.author.actorId = JSON.parse(f.reviewBytes).reviewerActorId;
  assert.throws(() => checkContent01Senses(f), /Independent reviewer/);
});

test('rejects stale, incomplete, duplicate and blocking coordinator dispositions', () => {
  for (const mutate of [
    d => { d.packSha256 = '0'.repeat(64); },
    d => { d.reviewSha256 = '0'.repeat(64); },
    d => { d.findings.pop(); },
    d => { d.findings.push(d.findings[0]); },
    d => { d.findings[0].disposition = 'open'; },
    d => { d.findings[0].disposition = 'deferred'; },
  ]) {
    const f = fixture();
    mutate(f.disposition);
    assert.throws(() => checkContent01Senses(f), /Coordinator|finding/);
  }
});
