import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateBoundedBatch } from '../../tools/content-operations/bounded-batch-v1.mjs';
import { createBoundedFixture, refreshHash, hash } from '../bounded-batch-fixture.mjs';

test('daily bounded batch passes without full pack cardinality', () => {
  const result = validateBoundedBatch(createBoundedFixture(), readFileSync);
  assert.deepEqual(result, { status: 'valid-internal-batch', errors: [] });
});
test('daily rejects reference, scope, checksum, span, transfer and rights defects', () => {
  const mutations = [
    ['reference', p => { p.editions[0].sparkId = 'missing'; }],
    ['duplicate', p => { p.targets[0].id = p.targets[1].id; }],
    ['scope', p => { p.editions[0].editionType = 'synthesis'; }],
    ['checksum', p => { p.highlightRefs[0].bodyChecksum = '0'.repeat(64); }],
    ['offset', p => { p.highlightRefs[0].endOffset = 999999; }],
    ['transfer', p => { p.reviewPrompts[1].transferContext = p.reviewPrompts[0].transferContext; }],
    ['attribution', p => { p.sources[0].attributionText = ' '; }],
    ['creator', p => { p.sources[0].creatorAttribution = ' '; }],
    ['usage', p => { p.sources[0].usageMode = ' '; }],
    ['rights', p => { p.rightsRecords[0].status = 'revoked'; }],
    ['story', p => { p.sparks[0].body = 'Short.'; }]
  ];
  for (const [name, mutate] of mutations) {
    const batch = createBoundedFixture(); mutate(batch.pack); refreshHash(batch);
    assert.equal(validateBoundedBatch(batch, readFileSync).status, 'blocked', name);
  }
});
test('synthesis requires accepted, independently reviewed earlier batch', () => {
  const daily = createBoundedFixture(), synthesis = createBoundedFixture('synthesis');
  const bytes = Buffer.from(JSON.stringify(daily));
  const receipt = { scopeId: daily.scopeId, batchSha256: hash(bytes), reviewerId: daily.handoff.reviewerId,
    reviewerRunId: daily.handoff.reviewerRunId, disposition: 'accepted', verdict: 'pass',
    lenses: daily.handoff.lenses, findings: [], evidenceReference: 'synthetic-review' };
  let receiptBytes = Buffer.from(JSON.stringify(receipt));
  const pin = (path, bytes) => ({ path, sha256: hash(bytes), revision: 'synthetic' });
  synthesis.acceptedBatches = [{ ...pin('daily', bytes), reviewReceipt: pin('receipt', receiptBytes) }];
  const read = p => p === 'daily' ? bytes : p === 'receipt' ? receiptBytes : readFileSync(p);
  assert.equal(validateBoundedBatch(synthesis, read).status, 'valid-internal-batch');
  receiptBytes = Buffer.from(JSON.stringify({ ...receipt, reviewerId: daily.handoff.authorId }));
  synthesis.acceptedBatches[0].reviewReceipt = pin('receipt', receiptBytes);
  assert.equal(validateBoundedBatch(synthesis, read).status, 'blocked');
  synthesis.acceptedBatches = [];
  assert.equal(validateBoundedBatch(synthesis, read).status, 'blocked');
});
test('rejects stale pins and self-review', () => {
  const batch = createBoundedFixture();
  batch.dependencies[0].sha256 = '0'.repeat(64);
  assert.equal(validateBoundedBatch(batch, readFileSync).status, 'blocked');
  const self = createBoundedFixture(); self.handoff.reviewerId = self.handoff.authorId;
  assert.equal(validateBoundedBatch(self, readFileSync).status, 'blocked');
});
