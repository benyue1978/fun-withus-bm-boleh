import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import process from 'node:process';

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const nonempty = x => typeof x === 'string' && x.trim().length > 0;
const role = x => typeof x === 'string' ? x.trim().toLowerCase() : '';
const substantive = (x, min) => nonempty(x) && x.trim().length >= min && /[\p{L}\p{N}]/u.test(x);
const severities = ['S1', 'S2', 'S3', 'S4'];

// Evaluate recorded observations against a revealed key. This cannot establish
// that a reviewer actually performed the review.
export function evaluateReview(challengeBytes, key, report) {
  const challenge = JSON.parse(challengeBytes);
  const digest = sha256(challengeBytes);
  if (challenge.formatVersion !== 1 || !nonempty(challenge.authorRole) ||
      key?.challengeSha256 !== digest || report?.challengeSha256 !== digest ||
      !nonempty(report.reviewerRole) || role(report.reviewerRole) === role(challenge.authorRole) ||
      !nonempty(report.runReference) || !Array.isArray(challenge.cases) ||
      !challenge.cases.length || !Array.isArray(key.cases) || !Array.isArray(report.cases))
    throw new Error('Invalid review binding or roles');
  const cases = new Map();
  for (const item of challenge.cases) {
    if (!nonempty(item.id) || cases.has(item.id) || !nonempty(item.lens) ||
        !nonempty(item.contract) || !nonempty(item.source)) throw new Error('Invalid challenge');
    cases.set(item.id, item);
  }
  const expected = new Map(), observed = new Map();
  for (const item of key.cases) {
    if (!cases.has(item.id) || expected.has(item.id) || !['finding', 'clean'].includes(item.verdict) ||
        (item.verdict === 'finding' ? !severities.includes(item.severity) : item.severity !== null))
      throw new Error('Invalid key');
    expected.set(item.id, item);
  }
  for (const item of report.cases) {
    if (!cases.has(item.id) || observed.has(item.id) || !['finding', 'clean'].includes(item.verdict) ||
        (item.verdict === 'finding' ? !severities.includes(item.severity) : item.severity !== null) ||
        !substantive(item.evidence, 12) || !cases.get(item.id).source.includes(item.evidence) ||
        !substantive(item.rationale, 20)) throw new Error('Invalid observation');
    observed.set(item.id, item);
  }
  if (expected.size !== cases.size || observed.size !== cases.size) throw new Error('Incomplete review');
  const missed = [], falsePositives = [], severityMismatches = [];
  for (const [id, item] of expected) {
    const actual = observed.get(id);
    if (item.verdict === 'finding' && actual.verdict === 'clean') missed.push({ id, severity: item.severity });
    if (item.verdict === 'clean' && actual.verdict === 'finding') falsePositives.push(id);
    if (item.verdict === 'finding' && actual.verdict === 'finding' && actual.severity !== item.severity)
      severityMismatches.push({ id, expected: item.severity, observed: actual.severity });
  }
  const blocking = missed.some(x => ['S1', 'S2'].includes(x.severity)) ||
    severityMismatches.some(x => ['S1', 'S2'].includes(x.expected) && ['S3', 'S4'].includes(x.observed));
  return { status: blocking || falsePositives.length ? 'fail' : 'pass', cases: cases.size,
    missed, falsePositives, severityMismatches };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , challenge, key, report] = process.argv;
  if (!challenge || !key || !report) throw new Error('Usage: node scripts/review-quality.mjs challenge key report');
  const result = evaluateReview(readFileSync(challenge), JSON.parse(readFileSync(key)), JSON.parse(readFileSync(report)));
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  if (result.status !== 'pass') process.exitCode = 1;
}
