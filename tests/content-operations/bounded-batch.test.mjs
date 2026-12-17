import { Buffer } from 'node:buffer';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import process from 'node:process';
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

test('CLI validates a real synthetic fixture and rejects missing input cleanly', () => {
  const dir = mkdtempSync('.bounded-test-');
  try {
    const file = dir + '/batch.json';
    writeFileSync(file, JSON.stringify(createBoundedFixture()));
    const cli = 'tools/content-operations/validate-bounded-batch.mjs';
    const result = spawnSync(process.execPath, [cli, file], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).status, 'valid-internal-batch');
    const missing = spawnSync(process.execPath, [cli, '../invalid'], { encoding: 'utf8' });
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /Unsafe path/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
test('assets require rights and nested synthesis is rejected before recursion', () => {
  const daily = createBoundedFixture();
  daily.pack.contentAssets.push({ id: 'asset-one', kind: 'illustration', mimeType: 'image/png',
    checksum: 'a'.repeat(64), attribution: 'Synthetic only', rightsRecordIds: [] });
  refreshHash(daily);
  assert.ok(validateBoundedBatch(daily, readFileSync).errors.some(e => e.id === 'BATCH-RIGHTS-REFERENCE'));
  const outer = createBoundedFixture('synthesis');
  const inner = createBoundedFixture('synthesis');
  const bytes = Buffer.from(JSON.stringify(inner));
  outer.acceptedBatches = [{ path: 'inner', sha256: hash(bytes), revision: 'synthetic',
    reviewReceipt: { path: 'receipt', sha256: 'a'.repeat(64), revision: 'synthetic' } }];
  const reads = [];
  const read = p => { reads.push(p); return p === 'inner' ? bytes : readFileSync(p); };
  assert.equal(validateBoundedBatch(outer, read).status, 'blocked');
  assert.ok(!reads.includes('receipt'));
});
