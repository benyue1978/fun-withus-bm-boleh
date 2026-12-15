import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { evaluateRelease, assertCleanProjection, REQUIRED_LENSES } from './gate.mjs';
import { makeReleaseFixture } from './fixtures.mjs';

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
export function runReleaseSelfTest() {
  const fixture = makeReleaseFixture();
  const cases = [];
  function check(name, input, expected) {
    const result = evaluateRelease(input);
    const passed = expected ? result.status === 'blocked' && result.codes.includes(expected)
      : result.status === 'release-eligible' && !!result.projection;
    if (!passed) throw new Error('Release fixture failed: ' + name + ' ' + result.codes.join(','));
    cases.push({ name, status: result.status, codes: result.codes });
    return result;
  }
  const pass = check('recorded-candidate', fixture);
  assertCleanProjection(pass.projection);
  const mutate = (fn) => { const report = JSON.parse(JSON.stringify(fixture.report)); fn(report); return { ...fixture, report }; };
  check('stale-content', mutate((r) => { r.content.sha256 = '0'.repeat(64); }), 'STALE-CONTENT');
  check('stale-revision', mutate((r) => { r.dependencies[0].revision = '0'.repeat(40); }), 'STALE-DEPENDENCY');
  check('stale-schema', mutate((r) => { r.schema.sha256 = '0'.repeat(64); }), 'STALE-SCHEMA');
  check('stale-author-skill', mutate((r) => { r.authorSkill.sha256 = '0'.repeat(64); }), 'STALE-AUTHOR-SKILL');
  check('stale-reviewer-skill', mutate((r) => { r.reviewerSkill.sha256 = '0'.repeat(64); }), 'STALE-REVIEWER-SKILL');
  check('self-review', mutate((r) => { r.reviewer.actorId = r.author.actorId; }), 'SELF-REVIEW');
  for (const lens of REQUIRED_LENSES) check('missing-' + lens, mutate((r) => {
    r.lenses = r.lenses.filter((l) => l.lensId !== lens);
  }), 'LENS-MISSING:' + lens);
  check('missing-source', mutate((r) => { r.sourceIssue = ''; }), 'SOURCE-ISSUE-MISSING');
  check('missing-dependency', mutate((r) => { r.dependencies = []; }), 'HANDOFF-MISSING');
  check('missing-artifact', mutate((r) => { r.artifactPaths.push('missing.json'); }), 'ARTIFACT-MISSING');
  check('malformed', mutate((r) => { r.verdict = 'released'; }), 'REPORT-MALFORMED');
  for (const severity of ['S1', 'S2']) check('open-' + severity, mutate((r) => {
    r.lenses[0].findingIds.push('F1');
    r.findings.push({ id: 'F1', severity, lensId: REQUIRED_LENSES[0], evidence: 'Synthetic finding',
      disposition: 'open', fixReference: 'none', recheck: { actorId: 'unassigned', roleId: 'review',
        result: 'pending', evidence: 'Pending', contentSha256: r.content.sha256 } });
  }), 'FINDING-BLOCKING');
  function changePack(fn) {
    const pack = JSON.parse(fixture.bytes);
    fn(pack);
    const bytes = Buffer.from(JSON.stringify(pack));
    const input = mutate((r) => { r.content.sha256 = hash(bytes); });
    input.resolveArtifact = (p) => p === input.report.content.path ? { bytes, revision: 'synthetic' } : fixture.resolveArtifact(p);
    return input;
  }
  for (const status of ['unknown', 'revoked']) check('rights-' + status,
    changePack((p) => { p.rightsRecords[0].status = status; }), status === 'revoked' ? 'RIGHTS-REVOKED' : 'RIGHTS-UNKNOWN');
  check('invalid-graph', changePack((p) => { p.editions[0].arcId = 'missing-arc'; }), 'GRAPH-AUDIT-FAILED');
  return { format: 'bm-boleh-release-gate-self-test', version: '1.0.0', status: 'pass',
    projection: 'allowlist checked', cases,
    limits: 'Synthetic recorded conditions only; no real review, rights clearance or release is established.' };
}
