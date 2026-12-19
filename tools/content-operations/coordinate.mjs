import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import Ajv2020 from 'ajv/dist/2020.js';
import { REQUIRED_LENSES, evaluateRelease, assertCleanProjection, repositoryResolver } from '../content-release/gate.mjs';
import { makeReleaseFixture } from '../content-release/fixtures.mjs';
import { runReleaseSelfTest } from '../content-release/self-test.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const contractPath = 'artifacts/CONTENT-OPS-04/runner-contract.json';
export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const nonempty = (s) => typeof s === 'string' && s.trim().length > 0;
export function readArtifact(p) {
  if (!nonempty(p) || path.isAbsolute(p) || p.split(/[\\/]/).includes('..')) throw new Error('Unsafe artifact path');
  const full = realpathSync(path.join(root, p));
  if (!full.startsWith(realpathSync(root) + path.sep)) throw new Error('Unsafe artifact path');
  return readFileSync(full);
}
const json = (p) => JSON.parse(readArtifact(p));
function requireCondition(ok, code) { if (!ok) throw new Error(code); }
function verifyPin(pin) {
  requireCondition(pin && /^[a-f0-9]{64}$/.test(pin.sha256) && sha256(readArtifact(pin.path)) === pin.sha256, 'STALE-ARTIFACT');
  return pin;
}
function execFileSyncReplay(record) {
  return execFileSync(process.execPath, ['tools/content-operations/replay-evidence.mjs', record.finalPacket], { cwd: root });
}
function verifyReviewIndex(event) {
  if (!event.evidenceSource) return;
  const report = json(event.outputs[0].path);
  const validate = new Ajv2020({ allErrors: true }).compile(json('content/reviews/review-report.schema.json'));
  requireCondition(validate(report) && report.reviewer.actorId === event.actorId &&
    report.reviewer.roleId === event.roleId && report.reviewer.runId === event.runId &&
    report.content.sha256 === event.reviewedHash && report.content.path === event.inputs[0].path &&
    isDeepStrictEqual(report.lenses.map((l) => l.lensId), event.lenses) &&
    isDeepStrictEqual(report.findings.map((f) => ({ id: f.id, severity: f.severity,
      disposition: f.recheck.result === 'verified' ? 'verified' : 'open', fixReference: f.fixReference })), event.findings),
    'REVIEW-INDEX-MISMATCH');
  for (const pin of [report.content, report.schema, report.authorSkill, report.reviewerSkill, ...report.dependencies])
    verifyPin(pin);
}
export function validateActorSeparation(author, review, fix, recheck) {
  requireCondition(author.actorId !== review.actorId && author.dispatchId !== review.dispatchId &&
    fix.actorId === author.actorId && recheck.actorId !== author.actorId &&
    recheck.dispatchId !== author.dispatchId, 'SELF-REVIEW');
}
export function validateRun(record, stage = 'final') {
  const contract = json(contractPath);
  requireCondition(record.contractSha256 === sha256(readArtifact(contractPath)), 'STALE-CONTRACT');
  requireCondition(contract.requiredCapabilities.every((c) => record.capabilities?.includes(c)), 'RUNNER-CAPABILITY-MISSING');
  requireCondition(record.reviewerRole === contract.roles.reviewer && nonempty(record.scope) &&
    Array.isArray(record.outputPaths) && record.outputPaths.length && record.outputPaths.every(nonempty), 'INTAKE-BOUNDARY');
  const issue = JSON.parse(readArtifact(verifyPin(record.sourceIssue.snapshot).path));
  requireCondition(issue.url === record.sourceIssue.url && nonempty(record.sourceIssue.backlogId) &&
    issue.body?.split(/\s+/).includes(record.sourceIssue.backlogId), 'SOURCE-ISSUE-MISMATCH');
  requireCondition(Array.isArray(record.dependencies) && record.dependencies.length === contract.dependencies.length, 'DEPENDENCY-MISSING');
  if (stage !== 'intake')
    requireCondition(Array.isArray(record.events) && record.events.length === 4, 'DISPATCH-EVIDENCE-MISSING');
  for (const dep of contract.dependencies) {
    const pin = record.dependencies.find((d) => d.id === dep.id && d.path === dep.path);
    requireCondition(pin && pin.sha256 === dep.sha256 && pin.revision === dep.revision, 'DEPENDENCY-REVISION');
    verifyPin(pin);
  }
  if (stage === 'intake') return { status: 'intake-validated' };
  const events = record.events.map((p) => JSON.parse(readArtifact(verifyPin(p).path)));
  const stages = ['author', 'review', 'fix', 'recheck'];
  for (const [i, event] of events.entries()) {
    requireCondition(event.stage === stages[i] && nonempty(event.actorId) && nonempty(event.dispatchId) &&
      nonempty(event.runId) && event.roleId === (i === 0 || i === 2 ? contract.roles.author : contract.roles.reviewer), 'ACTOR-EVIDENCE');
    requireCondition(Array.isArray(event.inputs) && event.inputs.length && Array.isArray(event.outputs) && event.outputs.length, 'HANDOFF-MISSING');
    [...event.inputs, ...event.outputs].forEach(verifyPin);
  }
  const [author, review, fix, recheck] = events;
  verifyReviewIndex(review);
  verifyReviewIndex(recheck);
  validateActorSeparation(author, review, fix, recheck);
  const includes = (pins, hash) => pins.some((p) => p.sha256 === hash);
  const initialHash = author.outputs[0].sha256;
  const finalHash = fix.outputs[0].sha256;
  requireCondition(record.finalPacket === fix.outputs[0].path, 'PACKET-ISSUE-MISMATCH');
  requireCondition(includes(review.inputs, initialHash) && review.reviewedHash === initialHash &&
    includes(fix.inputs, initialHash) && includes(fix.inputs, review.outputs[0].sha256) && includes(recheck.inputs, finalHash) &&
    recheck.reviewedHash === finalHash && initialHash !== finalHash, 'REVIEW-BINDING');
  for (const event of [review, recheck]) {
    requireCondition(Array.isArray(event.lenses) && REQUIRED_LENSES.every((l) => event.lenses.includes(l)) &&
      event.lenses.length === REQUIRED_LENSES.length, 'LENS-MISSING');
    requireCondition(Array.isArray(event.findings), 'FINDINGS-MISSING');
  }
  for (const finding of review.findings) {
    const fixed = recheck.findings.find((f) => f.id === finding.id);
    if (fix.findingIds?.includes(finding.id)) {
      requireCondition(fixed?.disposition === 'verified' && nonempty(fixed.fixReference), 'RECHECK-MISSING');
    } else {
      requireCondition(record.status === 'blocked' && fixed?.disposition === 'open', 'UNRESOLVED-FINDING');
    }
  }
  requireCondition(record.status === 'blocked' || record.status === 'release-eligible', 'INVALID-STATUS');
  const gate = json(verifyPin(record.gateEvidence).path);
  if (gate.fixtureOnly) {
    const vector = evaluateRelease(makeReleaseFixture());
    const projectionBytes = readArtifact('artifacts/CONTENT-OPS-04/fixture/learner-projection.json');
    requireCondition(gate.vectorStatus === 'release-eligible' && vector.status === 'release-eligible' &&
      gate.projectionSha256 === sha256(projectionBytes) &&
      projectionBytes.toString() === JSON.stringify(vector.projection) + '\n' &&
      isDeepStrictEqual(gate.selfTest, runReleaseSelfTest()), 'GATE-EVIDENCE');
    assertCleanProjection(JSON.parse(projectionBytes));
    requireCondition(json(record.finalPacket).sourceIssue === record.sourceIssue.url, 'PACKET-ISSUE-MISMATCH');
    const replay = json(verifyPin(record.replayAudit).path);
    requireCondition(replay.packetSha256 === finalHash && replay.candidateStatus === 'blocked' &&
      replay.sourceIssue === record.sourceIssue.url && record.status === 'blocked', 'FIXTURE-CANNOT-RELEASE');
    requireCondition(isDeepStrictEqual(replay, JSON.parse(execFileSyncReplay(record))), 'REPLAY-AUDIT');
  } else {
    const report = json(verifyPin(gate.report).path);
    const bindings = json(verifyPin(gate.bindings).path);
    const result = evaluateRelease({ report, sourceIssue: record.sourceIssue.url,
      resolveArtifact: repositoryResolver(bindings.revisions), editorEvidence: bindings.editorEvidence ?? null });
    requireCondition(report.content.sha256 === finalHash && result.status === record.status &&
      gate.status === result.status, 'GATE-EVIDENCE');
    if (result.projection) {
      const projection = json(verifyPin(gate.projection).path);
      assertCleanProjection(projection);
      requireCondition(isDeepStrictEqual(projection, result.projection), 'PROJECTION-MISMATCH');
    }
  }
  requireCondition(/^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/[1-9]\d*$/.test(record.pullRequest), 'PR-LINK-MISSING');
  const manifest = JSON.parse(readArtifact(verifyPin(record.candidateManifest).path));
  requireCondition(manifest.status === record.status && manifest.pullRequest === record.pullRequest && manifest.sourceIssue === record.sourceIssue.url &&
    manifest.contentSha256 === finalHash && manifest.publicRelease === false, 'CANDIDATE-MANIFEST');
  if (record.status === 'blocked') requireCondition(Array.isArray(manifest.blockers) && manifest.blockers.length, 'BLOCKERS-MISSING');
  return { status: record.status, reviewedHash: finalHash, actors: [author.actorId, review.actorId, recheck.actorId] };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const record = json(process.argv[2] ?? 'artifacts/CONTENT-OPS-04/agent-run-record.json');
    process.stdout.write(JSON.stringify(validateRun(record, process.argv.includes('--intake') ? 'intake' : 'final')) + '\n');
  } catch (error) { process.stderr.write('content-operations: blocked ' + error.message + '\n'); process.exitCode = 1; }
}
