import { writeFileSync } from 'node:fs';
import process from 'node:process';
import { runReleaseSelfTest } from './self-test.mjs';

const report = JSON.stringify(runReleaseSelfTest(), null, 2) + '\n';
if (process.argv.includes('--write')) writeFileSync('artifacts/CONTENT-OPS-03/test-report.json', report);
else process.stdout.write(report);
