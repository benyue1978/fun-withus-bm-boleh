import { createHash } from 'node:crypto';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { validateBoundedBatch } from './bounded-batch-v1.1.mjs';

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const json = bytes => JSON.parse(bytes.toString());
const encode = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const lenses = ['language-source-evidence', 'static-graph-answer-integrity',
  'temporal-release-review-state', 'learner-journey-transfer-recovery', 'process-portable-handoff'];
const fail = message => { throw new Error(message); };
const gitBytes = (revision, path) => {
  if (!/^[a-f0-9]{40}$/.test(revision) || !/^[\w./-]+$/.test(path)
    || path.startsWith('/') || path.split('/').includes('..')) fail('Invalid revision or path');
  return execFileSync('git', ['show', revision + ':' + path], { maxBuffer: 64 * 1024 * 1024 });
};
const pin = (revision, path) => ({ path, sha256: sha(gitBytes(revision, path)), revision });
const bytes = p => {
  const result = gitBytes(p.revision, p.path);
  if (sha(result) !== p.sha256) fail('Stale pin: ' + p.path);
  return result;
};
const nonempty = x => typeof x === 'string' && !!x.trim();
const write = (path, value) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, encode(value));
};
const [phase, manifestPath, traceRevision] = process.argv.slice(2);
if (!['artifacts', 'traces', 'seal'].includes(phase) || !manifestPath)
  fail('Usage: node tools/content-operations/prepare-bounded-evidence.mjs artifacts|traces|seal manifest.json [prior-stage-commit]');
const manifest = json(readFileSync(manifestPath));
const { scopeId, kind, sourceIssue, author, reviewer, observedBy } = manifest;
if (!/^CONTENT-(01|02[A-H])$/.test(scopeId) || !['daily', 'synthesis'].includes(kind)
  || !nonempty(sourceIssue) || !nonempty(observedBy)
  || !nonempty(author?.actorId) || !nonempty(reviewer?.actorId)
  || author.actorId === reviewer.actorId || [author.actorId, reviewer.actorId].includes(observedBy))
  fail('Distinct observed actors and a bounded scope are required');
for (const role of [author, reviewer]) {
  if (!nonempty(role.observation) || !role.evidence) fail('Actual observation and evidence pin required');
  bytes(role.evidence);
}
if (manifest.disposition !== 'accepted' || manifest.verdict !== 'pass'
  || !Array.isArray(manifest.findings) || manifest.findings.some(f =>
    !nonempty(f.id) || !['S1','S2','S3'].includes(f.severity)
    || !['verified','open','deferred'].includes(f.disposition)
    || (['S1','S2'].includes(f.severity) && f.disposition !== 'verified')))
  fail('Independent acceptance and finding dispositions required');
const packBytes = bytes(manifest.pack);
const pack = json(packBytes);
// Structured evidence must agree with the supplied role and exact file hash.
// Markdown evidence remains a coordinator-reviewed citation.
for (const [kind, role] of [['author', author], ['reviewer', reviewer]]) {
  if (!role.evidence.path.endsWith('.json')) continue;
  const record = json(bytes(role.evidence));
  const actor = record[kind]?.actorId;
  if (actor && actor !== role.actorId) fail('Evidence actor mismatch: ' + kind);
  if (record.content?.sha256 && record.content.sha256 !== manifest.pack.sha256)
    fail('Evidence pack mismatch: ' + kind);
  if (kind === 'reviewer' && record.verdict && !['pass', 'agent-review-passed'].includes(record.verdict))
    fail('Review evidence is not passing');
  if (kind === 'reviewer' && Array.isArray(record.findings)) {
    for (const finding of manifest.findings) {
      const original = record.findings.find(f => f.id === finding.id);
      if (!original || original.severity !== finding.severity
        || (finding.disposition === 'verified' && (!['fixed', 'resolved', 'verified'].includes(original.disposition)
          || !['pass', 'verified'].includes(original.recheck?.result)))) fail('Review finding mismatch: ' + finding.id);
    }
  }
}
const contentSha256 = sha(Buffer.from(JSON.stringify(pack)));
const base = join('artifacts/PACK-04/inputs', scopeId);
if (phase === 'artifacts') {
  for (const [kind, role, roleId] of [['author', author, 'content-author'], ['reviewer', reviewer, 'content-review']]) {
    const artifact = { formatVersion: 1, kind, actorId: role.actorId, roleId, scopeId, sourceIssue,
      contentSha256, content: manifest.pack, evidence: role.evidence,
      ...(kind === 'reviewer' ? { verdict: 'pass', lenses, findings: manifest.findings } : {}) };
    write(join(base, kind + '-artifact.json'), artifact);
  }
  console.log('Artifact records written. Commit them before tracing.');
} else if (phase === 'traces') {
  if (!/^[a-f0-9]{40}$/.test(traceRevision ?? '')) fail('Full artifact commit required');
  for (const [kind, role, roleId] of [['author', author, 'content-author'], ['reviewer', reviewer, 'content-review']]) {
    const artifactPin = pin(traceRevision, join(base, kind + '-artifact.json'));
    const artifact = json(bytes(artifactPin));
    if (artifact.actorId !== role.actorId || artifact.contentSha256 !== contentSha256
      || JSON.stringify(artifact.evidence) !== JSON.stringify(role.evidence)) fail('Artifact mismatch');
    const trace = { formatVersion: 1, kind, actorId: role.actorId, roleId, scopeId, sourceIssue,
      contentSha256, runId: null, runIdAvailability: 'unavailable', observedBy, observation: role.observation,
      artifact: artifactPin };
    write(join(base, kind + '-trace.json'), trace);
  }
  console.log('Trace records written. Commit them before sealing.');
} else {
  if (!/^[a-f0-9]{40}$/.test(traceRevision ?? '')) fail('Full trace commit required');
  const authorTrace = pin(traceRevision, join(base, 'author-trace.json'));
  const reviewerTrace = pin(traceRevision, join(base, 'reviewer-trace.json'));
  const traces = [json(bytes(authorTrace)), json(bytes(reviewerTrace))];
  for (const [i, trace] of traces.entries()) {
    const role = i ? reviewer : author;
    if (trace.actorId !== role.actorId || trace.observedBy !== observedBy
      || trace.observation !== role.observation || trace.contentSha256 !== contentSha256)
      fail('Trace does not match observation manifest');
    bytes(trace.artifact);
  }
  const batch = { contractVersion: '1.1.0', scopeId, kind, pack, dependencies: manifest.dependencies,
    handoff: { scopeId, contentSha256, authorId: author.actorId, reviewerId: reviewer.actorId,
      authorRunId: null, reviewerRunId: null, sourceIssue, lenses, runIdAvailability: 'unavailable',
      authorTrace, reviewerTrace }, ...(kind === 'synthesis' ? { acceptedBatches: manifest.acceptedBatches } : {}) };
  const batchPath = join(base, 'batch.v1.1.json');
  const localRead = path => readFileSync(path);
  const validation = validateBoundedBatch(batch, localRead);
  if (validation.status !== 'valid-internal-batch') fail('Batch validation failed: ' + JSON.stringify(validation.errors.slice(0, 8)));
  write(batchPath, batch);
  write(join(base, 'review-receipt.json'), { scopeId, batchSha256: sha(encode(batch)),
    reviewerId: reviewer.actorId, reviewerRunId: null, reviewerTraceSha256: reviewerTrace.sha256,
    disposition: 'accepted', verdict: 'pass', lenses, findings: manifest.findings,
    evidenceReference: reviewer.evidence.path });
  console.log('Validated internal batch and receipt written:', base);
}
