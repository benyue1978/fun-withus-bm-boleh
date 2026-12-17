import process from 'node:process';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { validateBoundedBatch } from '../tools/content-operations/bounded-batch-v1.1.mjs';

const read = path => readFileSync(path);
const parse = path => JSON.parse(read(path));
const sha = data => createHash('sha256').update(data).digest('hex');
const root = 'artifacts/PACK-04/inputs';

for (const scope of readdirSync(root).filter(s => {
  try { read(join(root, s, 'batch.v1.1.json')); return true; } catch { return false; }
})) {
  test(scope + ' binds accepted receipt, distinct actors and pinned traces', () => {
    const base = join(root, scope);
    const batchBytes = read(join(base, 'batch.v1.1.json'));
    const batch = JSON.parse(batchBytes);
    const receipt = parse(join(base, 'review-receipt.json'));
    const { handoff: h } = batch;
    assert.equal(validateBoundedBatch(batch, read).status, 'valid-internal-batch');
    assert.equal(receipt.batchSha256, sha(batchBytes));
    assert.equal(receipt.reviewerId, h.reviewerId);
    assert.equal(receipt.reviewerTraceSha256, h.reviewerTrace.sha256);
    assert.notEqual(h.authorId, h.reviewerId);
    for (const tracePin of [h.authorTrace, h.reviewerTrace]) {
      assert.equal(sha(read(tracePin.path)), tracePin.sha256);
      const trace = parse(tracePin.path);
      assert.notEqual(trace.observedBy, h.authorId);
      assert.notEqual(trace.observedBy, h.reviewerId);
      assert.equal(sha(read(trace.artifact.path)), trace.artifact.sha256);
      const artifact = parse(trace.artifact.path);
      assert.equal(sha(read(artifact.evidence.path)), artifact.evidence.sha256);
    }
  });
}

test('preparation rejects a self-observed handoff before writing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pack-04-test-'));
  try {
    const file = join(dir, 'manifest.json');
    writeFileSync(file, JSON.stringify({ scopeId: 'CONTENT-02A', kind: 'daily',
      sourceIssue: 'synthetic', observedBy: 'author',
      author: { actorId: 'author' }, reviewer: { actorId: 'reviewer' } }));
    const result = spawnSync(process.execPath,
      ['tools/content-operations/prepare-bounded-evidence.mjs', 'artifacts', file], { encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Distinct observed actors/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
