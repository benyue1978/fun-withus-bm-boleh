import { applyReadingGlosses } from './reading-glosses.mjs';
import { assemblePublicCandidate } from '../tools/content-operations/assemble-public-candidate.mjs';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { assertCleanProjection } from '../tools/content-release/gate.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const jsonBytes = value => Buffer.from(JSON.stringify(value) + '\n');

function readWithin(root, relative) {
  if (typeof relative !== 'string' || path.isAbsolute(relative) || relative.split(/[\\/]/).includes('..'))
    throw new Error('Unsafe candidate path');
  const full = realpathSync(path.join(root, relative));
  if (!full.startsWith(realpathSync(root) + path.sep)) throw new Error('Unsafe candidate path');
  return readFileSync(full);
}

// Internal evaluation uses the same validated projection and evaluator as the
// release path, but is explicitly prohibited on hosted Vercel builds.
export function prepareAssembledInternalPack(manifestBytes, expectedSha256, read, glossManifest = null, glossDecisions = null) {
  if (!/^[a-f0-9]{64}$/.test(expectedSha256 ?? '') || hash(manifestBytes) !== expectedSha256)
    throw new Error('Internal candidate manifest pin mismatch');
  const { entries } = JSON.parse(manifestBytes);
  const candidate = assemblePublicCandidate(entries, read);
  if (candidate.status !== 'internal-candidate-only') throw new Error('Invalid internal candidate');
  assertCleanProjection(candidate.learnerProjection);
  const projection = glossManifest ? applyReadingGlosses(candidate.pack, candidate.learnerProjection, candidate.checksum, glossManifest, glossDecisions)
    : candidate.learnerProjection;
  assertCleanProjection(projection);
  return bundle(candidate.pack, projection, candidate.evaluationManifest, candidate.wordChallenges);
}

function bundle(pack, projectionData, manifest, wordChallenges) {
  const projectionBytes = jsonBytes(projectionData), manifestBytes = jsonBytes(manifest);
  const asset = (kind, bytes) => {
    const sha256 = hash(bytes);
    return { path: 'content/learner/' + kind + '-' + sha256 + '.json', sha256, bytes };
  };
  const projection = asset('projection', projectionBytes), evaluator = asset('evaluator', manifestBytes);
  const metadata = {
    storyTopics: Object.fromEntries((pack.arcs ?? []).filter(a => typeof a.title === 'string').map(a => [a.id, a.title])),
    wordChallenges,
    formatVersion: 1, packId: pack.packId, packVersion: pack.packVersion,
    contentVersionId: projectionData.contentVersionRef.id, contentChecksum: projectionData.contentVersionRef.checksum,
    projection: { path: projection.path, sha256: projection.sha256 },
    evaluator: { path: evaluator.path, sha256: evaluator.sha256 },
  };
  return { metadata, assets: [projection, evaluator] };
}

// The accepted build is a local-only artifact. Verify the manifest and every
// referenced file before exposing any projection or sidecar to the bundler.
export function prepareLangFix03Local(root, config) {
  if (process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_TARGET_ENV)
    throw new Error('Internal candidate is not authorized for Vercel');
  if (config?.manifest !== 'artifacts/LANG-FIX-03-BUILD/candidate/manifest.json'
    || config.sha256 !== 'c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e')
    throw new Error('LANG-FIX-03 manifest pin mismatch');
  const bytes = readWithin(root, config.manifest);
  if (hash(bytes) !== config.sha256) throw new Error('LANG-FIX-03 manifest pin mismatch');
  const manifest = JSON.parse(bytes);
  const files = {};
  const allowed = ['pack.json', 'reviewed-projection.json', 'evaluator.json', 'word-challenges.json',
    'morphology-practice.json', 'dialogue-practice.json', 'credits.json', 'projection.json',
    'gloss-plan.json', 'gloss-decisions.json', 'audit.json'];
  if (manifest.packVersion !== '1.3.3' || manifest.contentChecksum !==
    '3409c02b0b4167078a55443784543716c66b6ecde30482e45adfa600b27c82e8'
    || manifest.files.length !== allowed.length) throw new Error('Invalid LANG-FIX-03 manifest');
  for (const file of manifest.files) {
    if (!allowed.includes(file.name) || Object.hasOwn(files, file.name)) throw new Error('Invalid LANG-FIX-03 file');
    const data = readWithin(root, 'artifacts/LANG-FIX-03-BUILD/candidate/' + file.name);
    if (hash(data) !== file.sha256) throw new Error('LANG-FIX-03 artifact pin mismatch: ' + file.name);
    files[file.name] = JSON.parse(data);
  }
  const projection = files['reviewed-projection.json'], evaluator = files['evaluator.json'];
  assertCleanProjection(projection);
  if (projection.contentVersionRef.checksum !== manifest.contentChecksum
    || evaluator.contentRef.checksum !== manifest.contentChecksum) throw new Error('Invalid LANG-FIX-03 binding');
  const result = bundle(files['pack.json'], projection, evaluator, files['word-challenges.json']);
  return { ...result, localPractice: { morphology: files['morphology-practice.json'],
    dialogue: files['dialogue-practice.json'] }, sourceCredits: files['credits.json'] };
}

export function prepareLangFix04Local(root, config) {
  if (process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_TARGET_ENV)
    throw new Error('Internal candidate is not authorized for Vercel');
  if (config?.manifest !== 'artifacts/LANG-FIX-04-BUILD/candidate/manifest.json'
    || config.sha256 !== '639401f51f1dbf4374bac5e6bdab0ce07948acfea3e9fef17396720c420d8781')
    throw new Error('LANG-FIX-04 manifest pin mismatch');
  const bytes = readWithin(root, config.manifest);
  if (hash(bytes) !== config.sha256) throw new Error('LANG-FIX-04 manifest pin mismatch');
  const manifest = JSON.parse(bytes);
  const files = {};
  const allowed = ['pack.json', 'reviewed-projection.json', 'evaluator.json', 'word-challenges.json',
    'morphology-practice.json', 'dialogue-practice.json', 'credits.json', 'projection.json',
    'gloss-plan.json', 'gloss-decisions.json', 'audit.json'];
  if (manifest.packVersion !== '1.3.4' || manifest.contentChecksum !==
    'c698520b69344b3d563dab89aae09e8dedd401f78ab15467990b278785c0bc88'
    || manifest.files.length !== allowed.length) throw new Error('Invalid LANG-FIX-04 manifest');
  for (const file of manifest.files) {
    if (!allowed.includes(file.name) || Object.hasOwn(files, file.name)) throw new Error('Invalid LANG-FIX-04 file');
    const data = readWithin(root, 'artifacts/LANG-FIX-04-BUILD/candidate/' + file.name);
    if (hash(data) !== file.sha256) throw new Error('LANG-FIX-04 artifact pin mismatch: ' + file.name);
    files[file.name] = JSON.parse(data);
  }
  const projection = files['reviewed-projection.json'], evaluator = files['evaluator.json'];
  assertCleanProjection(projection);
  if (projection.contentVersionRef.checksum !== manifest.contentChecksum
    || evaluator.contentRef.checksum !== manifest.contentChecksum) throw new Error('Invalid LANG-FIX-04 binding');
  const result = bundle(files['pack.json'], projection, evaluator, files['word-challenges.json']);
  return { ...result, localPractice: { morphology: files['morphology-practice.json'],
    dialogue: files['dialogue-practice.json'] }, sourceCredits: files['credits.json'] };
}

// Runtime selects one pinned local candidate. The unconfigured shell is used by
// smoke tests and public builds use the separate public-release gate.
export async function prepareProductionPack(root, mode = 'local-assembled') {
  const hosted = process.env.VERCEL_ENV || process.env.VERCEL || process.env.VERCEL_TARGET_ENV;
  if (process.env.VERCEL_ENV === 'production') throw new Error('Internal candidate is not authorized for Vercel Production');
  if (hosted) throw new Error('Internal candidate is not authorized for Vercel');
  if (mode === 'unconfigured-test') return null;
  if (mode !== 'local-assembled') throw new Error('Unsupported runtime candidate mode');
  const config = JSON.parse(readWithin(root, 'content/local-assembled-candidate.json'));
  if (config.formatVersion !== 1 || config.purpose !== 'local-internal-evaluation')
    throw new Error('Unsupported local candidate configuration');
  return prepareLangFix04Local(root, config);
}
