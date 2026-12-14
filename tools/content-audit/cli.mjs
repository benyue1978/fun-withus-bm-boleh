import { isDeepStrictEqual } from 'node:util';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditStandaloneFiles, buildSelfTestReport, REPO_ROOT, dependencyPins, standaloneExitCode } from './audit.mjs';

const args = process.argv.slice(2);
const valueAfter = (name) => {
  const index = args.indexOf(name);
  if (index < 0) return null;
  if (!args[index + 1] || args[index + 1].startsWith('--')) throw new Error(`${name} requires a value.`);
  return args[index + 1];
};
const has = (name) => args.includes(name);

function writeJson(destination, value) {
  const output = `${JSON.stringify(value, null, 2)}\n`;
  const fullPath = path.resolve(REPO_ROOT, destination);
  mkdirSync(path.dirname(fullPath), { recursive: true });
  writeFileSync(fullPath, output);
  return fullPath;
}

function printSummary(report) {
  const totals = report.totals;
  process.stdout.write(`content-audit: PASS deterministic checks; ${totals.structuralPass}/${totals.schemaCases} schema versions structurally valid; ${totals.recordedCandidatesBlocked} synthetic candidates blocked; ${totals.sparkWordCountFindings} Spark word-count findings; ARC-03 ${report.arc03.responseCases} cases.\n`);
  process.stdout.write('content-audit: recorded status checks do not establish rights, qualified review, language quality, or release eligibility.\n');
}

function main() {
  try {
    const packPath = valueAfter('--pack');
    if (packPath) {
      const projectionPath = valueAfter('--projection');
      const evaluatorPath = valueAfter('--evaluator');
      const { result, files } = auditStandaloneFiles({ packPath, projectionPath, evaluatorPath });
      const report = {
        format: 'bm-boleh-content-audit-result',
        auditVersion: '1.0.0',
        runMode: 'standalone-pack',
        files,
        dependencies: dependencyPins(),
        policies: {
          sparkWordCount: { min: 180, max: 250, unit: 'unicode-word-token-v1' },
          candidateStatus: 'Recorded source rights and editorial fields are gates; this tool does not verify their truth, reviewer qualification, language quality, or legal rights.',
          temporalStatus: 'Dates are recorded but not interpreted as current rights or review validity; the accepted schema does not define complete effective-date and review-expiry semantics.',
          release: 'A clear recorded-field result is not release authorization. Production and learner release remain separate decisions.',
        },
        result,
      };
      const output = valueAfter('--write-report');
      if (output) writeJson(output, report);
      if (has('--json')) process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
      else process.stdout.write(`content-audit: ${result.candidateStatus === 'blocked' ? 'BLOCKED' : 'PASS'} ${files[0].path} (${result.structuralStatus}; ${result.errorIds.length} error IDs, ${result.blockerIds.length} blocker IDs).\n`);
      process.exitCode = standaloneExitCode(result);
    } else {
      const expectedPath = valueAfter('--expected') ?? 'artifacts/QA-01/expected-report.json';
      const actual = buildSelfTestReport();
      if (has('--write-report')) {
        writeJson(valueAfter('--write-report'), actual);
        printSummary(actual);
      } else {
        const expectedFullPath = path.resolve(REPO_ROOT, expectedPath);
        const expected = JSON.parse(readFileSync(expectedFullPath, 'utf8'));
        if (!isDeepStrictEqual(actual, expected)) {
          process.stderr.write(`content-audit: FAIL deterministic report differs from ${path.relative(REPO_ROOT, expectedFullPath)}; regenerate only after reviewing the changed inputs.\n`);
          process.exitCode = 1;
        } else printSummary(actual);
      }
      if (has('--json')) process.stdout.write(`${JSON.stringify(actual, null, 2)}\n`);
    }
  } catch (error) {
    process.stderr.write(`content-audit: FAIL ${error.message}\n`);
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
