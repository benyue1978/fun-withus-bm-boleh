import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';
import { buildFingerprint } from './public-release.mjs';
import { prepareReleaseSuccessor01Local } from './production-pack.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = 'artifacts/RELEASE-PACKET-01/manifest.json';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const inputs = [
  'artifacts/RELEASE-REVIEWED-01/candidate/manifest.json',
  'artifacts/RELEASE-REVIEWED-01/candidate/pack.json',
  'artifacts/RELEASE-REVIEWED-01/candidate/reviewed-projection.json',
  'artifacts/RELEASE-SUCCESSOR-REVIEW-01/decisions.json',
  'artifacts/AGENT-EDIT-01/editorial-summary.json',
  'content/learner-copy/lesson-support.release-successor-01.v1.json',
  'artifacts/RELEASE-CANDIDATE-01/README.md',
  'artifacts/RELEASE-RIGHTS-01/inventory.json',
  'artifacts/RELEASE-RIGHTS-01/review.md',
  'artifacts/RELEASE-RIGHTS-DECISIONS-01/bindings.json',
  'artifacts/RELEASE-RIGHTS-DECISIONS-01/sources.json',
  'artifacts/RELEASE-LICENSE-PROBE-01/results.json',
  'artifacts/RELEASE-EXPRESSION-CHECK-01/results.json',
  'artifacts/RELEASE-SIDECAR-REVIEW-01/README.md',
  'content/public-release.json',
  'content/production-launch.json',
  'vercel.json',
  'playwright.release-successor-01.config.ts',
  'tests/browser/assembled-candidate.spec.ts',
  'tests/release-successor-runtime.test.mjs',
  'tests/release-reviewed-01.test.mjs',
];

export function createReleasePacket() {
  const candidate = prepareReleaseSuccessor01Local(root);
  const pins = inputs.map(path => ({ path, sha256: sha(readFileSync(new URL('../' + path, import.meta.url))) }));
  const readConfig = path => JSON.parse(readFileSync(new URL('../' + path, import.meta.url)));
  if (readConfig('content/public-release.json').authorization !== null ||
      readConfig('content/production-launch.json').authorization !== null ||
      readConfig('vercel.json').git?.deploymentEnabled !== false)
    throw new Error('This packet describes an unapproved, undeployed candidate only');
  return {
    formatVersion: 1, id: 'RELEASE-PACKET-01', status: 'blocked',
    candidate: { packId: candidate.metadata.packId, packVersion: candidate.metadata.packVersion,
      contentChecksum: candidate.metadata.contentChecksum },
    buildFingerprint: buildFingerprint(root), inputs: pins,
    blockers: [
      'Public-distribution rights and final credits require source-specific evidence and approval.',
      'Public editorial evidence must be bound to the final rights-adjusted subject and all required sidecars.',
      'Public build and production authorization are disabled; hosted verification remains unperformed.',
    ],
    deploymentAuthorized: false,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const bytes = Buffer.from(JSON.stringify(createReleasePacket(), null, 2) + '\n');
  const file = new URL('../' + output, import.meta.url);
  if (process.argv.includes('--write')) writeFileSync(file, bytes);
  else if (!process.argv.includes('--check') || !readFileSync(file).equals(bytes))
    throw new Error('Release packet differs; review and regenerate explicitly with --write');
  process.stdout.write('Release packet ' + (process.argv.includes('--write') ? 'written' : 'verified') + ' (blocked)\n');
}
