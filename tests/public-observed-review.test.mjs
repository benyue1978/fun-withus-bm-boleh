import assert from 'node:assert/strict';
import process from 'node:process';
import { Buffer } from 'node:buffer';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { evaluateRelease } from '../tools/content-release/public-v2-gate.mjs';
import { evaluatePublicAuthorization, buildFingerprint } from '../scripts/public-release.mjs';
import { writeSyntheticPublicAuthorization } from './synthetic-public-authorization.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
test('observed full-pack review is bound to public authorization and rejects stale or fabricated records', () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'observed-review-'));
  try {
    execFileSync('git', ['clone', '--quiet', '--shared', process.cwd(), root]);
    writeSyntheticPublicAuthorization(root, { observed: true });
    const read = p => readFileSync(path.join(root, p));
    const json = p => JSON.parse(read(p));
    const auth = json('synthetic/authorization.json');
    const bindings = json('synthetic/bindings.json');
    const report = json('synthetic/report.json');
    const resolveArtifact = p => ({ bytes: read(p), revision: bindings.revisions[p] });
    const request = { report, resolveArtifact, sourceIssue: bindings.sourceIssue, observedHandoff: bindings.observedHandoff };
    assert.equal(evaluateRelease(request).status, 'release-eligible');
    assert.ok(evaluatePublicAuthorization({ authorization: auth, resolveArtifact, buildSha256: buildFingerprint(root) }).projection);
    for (const mutate of [
      r => { r.observedHandoff = null; },
      r => { r.observedHandoff.reportSha256 = '0'.repeat(64); },
      r => { r.observedHandoff.reviewer.sha256 = '0'.repeat(64); },
      r => { r.report.reviewer.actorId = r.report.author.actorId; },
      r => { r.report.author.runId = 'invented-run'; },
      r => { r.report.reviewer.runIdAvailability = 'available'; },
      r => { r.report.dependencies[0].sha256 = '0'.repeat(64); },
    ]) {
      const copy = { ...request, report: globalThis.structuredClone(report), observedHandoff: globalThis.structuredClone(bindings.observedHandoff) };
      mutate(copy);
      assert.equal(evaluateRelease(copy).status, 'blocked');
    }
    // Rehash the entire reviewer chain so these cases exercise semantic bindings.
    const rebindReviewer = mutate => {
      const observedHandoff = globalThis.structuredClone(bindings.observedHandoff);
      const overrides = new Map();
      const replace = (pin, value) => {
        const bytes = Buffer.from(JSON.stringify(value));
        overrides.set(pin.path, bytes);
        return { ...pin, sha256: hash(bytes) };
      };
      const trace = json(observedHandoff.reviewer.path);
      const artifact = json(trace.artifact.path);
      const evidence = json(artifact.evidence.path);
      mutate(evidence, trace);
      artifact.evidence = replace(artifact.evidence, evidence);
      trace.artifact = replace(trace.artifact, artifact);
      observedHandoff.reviewer = replace(observedHandoff.reviewer, trace);
      return { ...request, observedHandoff, resolveArtifact: p => ({
        bytes: overrides.get(p) ?? read(p), revision: bindings.revisions[p],
      }) };
    };
    for (const mutate of [
      evidence => { evidence.actorId = report.author.actorId; },
      evidence => { evidence.verdict = 'blocked'; },
      evidence => { evidence.lenses = []; },
      evidence => { evidence.findings = [{ id: 'invented' }]; },
      (_evidence, trace) => { trace.runId = 'invented-run'; },
      (_evidence, trace) => { trace.observedBy = report.reviewer.actorId; },
    ]) assert.equal(evaluateRelease(rebindReviewer(mutate)).status, 'blocked');
    const tracePath = bindings.observedHandoff.reviewer.path;
    const traceBytes = read(tracePath);
    const bad = { ...request, resolveArtifact: p => p === tracePath
      ? { bytes: Buffer.from('{}'), revision: bindings.revisions[p] } : resolveArtifact(p) };
    assert.notEqual(hash(traceBytes), hash('{}'));
    assert.ok(evaluateRelease(bad).codes.includes('OBSERVATION-STALE'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('public authorization rejects legacy reports even when the envelope is fully rebound', () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'legacy-review-'));
  try {
    execFileSync('git', ['clone', '--quiet', '--shared', process.cwd(), root]);
    writeSyntheticPublicAuthorization(root, { observed: false });
    const read = p => readFileSync(path.join(root, p));
    const auth = JSON.parse(read('synthetic/authorization.json'));
    assert.throws(() => evaluatePublicAuthorization({ authorization: auth,
      resolveArtifact: p => ({ bytes: read(p) }), buildSha256: buildFingerprint(root) }), /observed report required/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
