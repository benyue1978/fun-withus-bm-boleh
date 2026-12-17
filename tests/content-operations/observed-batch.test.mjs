import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Buffer } from 'node:buffer';
import { validateBoundedBatch } from '../../tools/content-operations/bounded-batch-v1.1.mjs';
import { createBoundedFixture, hash } from '../bounded-batch-fixture.mjs';

// Synthetic observations exercise bindings only. They are not real agent evidence.
function observed(kind = 'daily') {
  const batch = createBoundedFixture(kind);
  batch.contractVersion = '1.1.0';
  const files = new Map();
  const put = (path, value) => {
    const bytes = Buffer.from(JSON.stringify(value));
    files.set(path, bytes);
    return { path, sha256: hash(bytes), revision: 'synthetic-fixture' };
  };
  const h = batch.handoff;
  h.authorRunId = null;
  h.reviewerRunId = null;
  h.runIdAvailability = 'unavailable';
  for (const [kind, actorId, roleId] of [['author', h.authorId, 'content-author'], ['reviewer', h.reviewerId, 'content-review']]) {
    const prefix = batch.scopeId + '-' + kind;
    const content = put(batch.scopeId + '-content', batch.pack);
    const evidence = put(prefix + '-evidence', { synthetic: kind });
    const artifact = put(prefix + '-artifact', { formatVersion: 1, kind, actorId, roleId,
      scopeId: batch.scopeId, sourceIssue: h.sourceIssue, contentSha256: h.contentSha256, content, evidence,
      ...(kind === 'reviewer' ? { verdict: 'pass', lenses: h.lenses, findings: [] } : {}) });
    h[kind + 'Trace'] = put(prefix + '-trace', { formatVersion: 1, kind, actorId, roleId,
      scopeId: batch.scopeId, sourceIssue: h.sourceIssue, contentSha256: h.contentSha256,
      runId: null, runIdAvailability: 'unavailable', observedBy: 'synthetic-coordinator',
      observation: 'Synthetic dispatch observation for test only', artifact });
  }
  const read = p => files.get(p) ?? readFileSync(p);
  return { batch, files, put, read };
}
test('explicitly unavailable run IDs require bound independent coordinator observations', () => {
  const f = observed();
  assert.deepEqual(validateBoundedBatch(f.batch, f.read), { status: 'valid-internal-batch', errors: [] });
  for (const mutate of [
    h => { h.authorRunId = 'invented'; },
    h => { h.reviewerId = h.authorId; },
    h => { h.reviewerTrace.sha256 = '0'.repeat(64); },
    h => { h.reviewerTrace = h.authorTrace; },
  ]) {
    const x = observed(); mutate(x.batch.handoff);
    assert.equal(validateBoundedBatch(x.batch, x.read).status, 'blocked');
  }
  for (const change of [{ actorId: 'other' }, { contentSha256: '0'.repeat(64) },
    { observedBy: f.batch.handoff.authorId }, { runId: 'invented' }, { scopeId: 'other' }]) {
    const x = observed(), ref = x.batch.handoff.reviewerTrace;
    const trace = JSON.parse(x.read(ref.path));
    x.batch.handoff.reviewerTrace = x.put(ref.path, { ...trace, ...change });
    assert.equal(validateBoundedBatch(x.batch, x.read).status, 'blocked');
  }
});
test('rejects unrelated evidence and unresolved reviewer findings', () => {
  for (const change of [{ actorId: 'other' }, { scopeId: 'other' }, { contentSha256: '0'.repeat(64) },
    { verdict: 'blocked' }, { lenses: [] }, { findings: [{ severity: 'S2', disposition: 'open' }] }]) {
    const f = observed(), traceRef = f.batch.handoff.reviewerTrace;
    const trace = JSON.parse(f.read(traceRef.path));
    const artifact = JSON.parse(f.read(trace.artifact.path));
    trace.artifact = f.put(trace.artifact.path, { ...artifact, ...change });
    f.batch.handoff.reviewerTrace = f.put(traceRef.path, trace);
    assert.equal(validateBoundedBatch(f.batch, f.read).status, 'blocked');
  }
});
test('rejects evidence aliases with identical bytes', () => {
  const f = observed();
  const author = JSON.parse(f.read(JSON.parse(f.read(f.batch.handoff.authorTrace.path)).artifact.path));
  const ref = f.batch.handoff.reviewerTrace;
  const trace = JSON.parse(f.read(ref.path));
  const reviewer = JSON.parse(f.read(trace.artifact.path));
  f.files.set('./author-evidence', f.read(author.evidence.path));
  reviewer.evidence = { ...author.evidence, path: './author-evidence' };
  trace.artifact = f.put(trace.artifact.path, reviewer);
  f.batch.handoff.reviewerTrace = f.put(ref.path, trace);
  assert.equal(validateBoundedBatch(f.batch, f.read).status, 'blocked');
});
test('synthesis binds the accepted observed batch and reviewer trace', () => {
  const f = observed(), s = observed('synthesis');
  const bytes = Buffer.from(JSON.stringify(f.batch));
  const receipt = { scopeId: f.batch.scopeId, batchSha256: hash(bytes), reviewerId: f.batch.handoff.reviewerId,
    reviewerRunId: null, reviewerTraceSha256: f.batch.handoff.reviewerTrace.sha256,
    disposition: 'accepted', verdict: 'pass', lenses: f.batch.handoff.lenses, findings: [], evidenceReference: 'synthetic' };
  const receiptBytes = Buffer.from(JSON.stringify(receipt));
  const pin = (path, bytes) => ({ path, sha256: hash(bytes), revision: 'synthetic' });
  s.batch.acceptedBatches = [{ ...pin('daily', bytes), reviewReceipt: pin('receipt', receiptBytes) }];
  const read = p => p === 'daily' ? bytes : p === 'receipt' ? receiptBytes : f.files.get(p) ?? s.read(p);
  assert.equal(validateBoundedBatch(s.batch, read).status, 'valid-internal-batch');
  s.batch.acceptedBatches[0].reviewReceipt.sha256 = '0'.repeat(64);
  assert.equal(validateBoundedBatch(s.batch, read).status, 'blocked');
});
