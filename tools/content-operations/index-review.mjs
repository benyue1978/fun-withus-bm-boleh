import { writeFileSync } from 'node:fs';
import process from 'node:process';
import { readArtifact, sha256 } from './coordinate.mjs';

const prefix = 'artifacts/CONTENT-OPS-04/fixture/';
const pin = (path) => ({ path, sha256: sha256(readArtifact(path)) });
export function reviewIndex(reportPath, stage) {
  const report = JSON.parse(readArtifact(reportPath));
  const actor = report.reviewer;
  return { stage, actorId: actor.actorId, roleId: actor.roleId, runId: actor.runId,
    dispatchId: actor.actorId, dispatchIdSource: 'runner-exposed agent identifier',
    inputs: [pin(report.content.path)], outputs: [pin(reportPath)],
    reviewedHash: report.content.sha256, lenses: report.lenses.map((l) => l.lensId),
    findings: report.findings.map((f) => ({ id: f.id, severity: f.severity,
      disposition: f.recheck.result === 'verified' ? 'verified' : 'open',
      fixReference: f.fixReference })),
    evidenceSource: 'Derived from the independently authored review report; see outputs.' };
}
if (process.argv.includes('--write')) {
  for (const [stage, file] of [['review', 'review.json'], ['recheck', 'recheck.json']]) {
    writeFileSync(prefix + stage + '-index.json', JSON.stringify(reviewIndex(prefix + file, stage), null, 2) + '\n');
  }
}
