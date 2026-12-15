import { writeFileSync } from 'node:fs';
import process from 'node:process';
import { readArtifact, sha256 } from './coordinate.mjs';

const prefix = 'artifacts/CONTENT-OPS-04/';
const pin = (path) => ({ path, sha256: sha256(readArtifact(path)) });
const read = (path) => JSON.parse(readArtifact(path));
const pr = process.argv[2];
if (!/^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/[1-9]\d*$/.test(pr ?? ''))
  throw new Error('Pass the actual pull request URL');
const contract = read(prefix + 'runner-contract.json');
const issue = read(prefix + 'fixture/trigger-issue.json');
const recheck = read(prefix + 'fixture/recheck.json');
const audit = read(prefix + 'replay-audit.json');
const write = (p, value) => writeFileSync(p, JSON.stringify(value, null, 2) + '\n');
const manifestPath = prefix + 'candidate-manifest.json';
write(manifestPath, {
  status: 'blocked', publicRelease: false, sourceIssue: issue.url, pullRequest: pr,
  contentSha256: recheck.content.sha256, contentPath: recheck.content.path,
  blockers: [...recheck.findings.filter((f) => f.recheck.result !== 'verified').map((f) => f.id),
    ...audit.errorIds, ...audit.blockerIds],
  replayAudit: prefix + 'replay-audit.json', gateEvidence: prefix + 'gate-evidence.json',
  projection: { path: prefix + 'fixture/learner-projection.json', scope: 'synthetic gate vector only' },
  limits: 'No public release, qualified editor approval, rights clearance or learner validation.'
});
const record = {
  format: 'bm-boleh-content-operations-run', version: '1.0.0',
  contractSha256: pin(prefix + 'runner-contract.json').sha256,
  capabilities: contract.requiredCapabilities, reviewerRole: contract.roles.reviewer,
  sourceIssue: { url: issue.url, backlogId: 'CONTENT-OPS-04-FIXTURE', snapshot: pin(prefix + 'fixture/trigger-issue.json') },
  scope: 'Bounded replay of the accepted Day 08 packet for #117; no CNT authoring.',
  outputPaths: [prefix + 'fixture/fixed-packet.json', prefix + 'candidate-manifest.json'],
  dependencies: contract.dependencies, pullRequest: pr,
  events: ['fixture/author.json', 'fixture/review-index.json', 'fixture/fix.json', 'fixture/recheck-index.json'].map((p) => pin(prefix + p)),
  finalPacket: prefix + 'fixture/fixed-packet.json',
  gateEvidence: pin(prefix + 'gate-evidence.json'), replayAudit: pin(prefix + 'replay-audit.json'),
  candidateManifest: pin(manifestPath), status: 'blocked'
};
write(prefix + 'agent-run-record.json', record);
