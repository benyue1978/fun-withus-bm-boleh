import { writeFileSync } from 'node:fs';
import process from 'node:process';
import { evaluateRelease } from '../content-release/gate.mjs';
import { makeReleaseFixture } from '../content-release/fixtures.mjs';
import { runReleaseSelfTest } from '../content-release/self-test.mjs';
import { sha256 } from './coordinate.mjs';

const result = evaluateRelease(makeReleaseFixture());
if (result.status !== 'release-eligible') throw new Error('Synthetic gate vector blocked');
const projection = JSON.stringify(result.projection) + '\n';
const evidence = { format: 'bm-boleh-coordinator-gate-evidence', fixtureOnly: true,
  vectorStatus: result.status, projectionSha256: sha256(projection), selfTest: runReleaseSelfTest(),
  limits: 'Synthetic gate vector only; the replayed source packet remains blocked.' };
if (process.argv.includes('--write')) {
  writeFileSync('artifacts/CONTENT-OPS-04/fixture/learner-projection.json', projection);
  writeFileSync('artifacts/CONTENT-OPS-04/gate-evidence.json', JSON.stringify(evidence, null, 2) + '\n');
} else process.stdout.write(JSON.stringify(evidence, null, 2) + '\n');
