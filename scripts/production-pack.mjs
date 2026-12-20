import { isDeepStrictEqual } from 'node:util';
import { packContentChecksum } from './canonical-content.mjs';
import { projectLearnerPack, buildEvaluationManifest } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { validateMorphologyPractice } from './validate-morphology-practice.mjs';
import { projectDialoguePractice } from './dialogue-practice.mjs';
import { selectLessonSupport } from './select-lesson-support.ts';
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

// Opt-in local release-candidate build. This does not authorize distribution.
export function prepareAgentEdit01Local(root) {
  if (process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_TARGET_ENV)
    throw new Error('Internal candidate is not authorized for Vercel');
  const directory = 'artifacts/AGENT-EDIT-01/candidate';
  const manifestBytes = readWithin(root, directory + '/manifest.json');
  if (hash(manifestBytes) !== 'f1d0e0b06f865614c587fe151c18f6936dba9604b1dc796d9569d5d5bf732334')
    throw new Error('AGENT-EDIT-01 manifest pin mismatch');
  const manifest = JSON.parse(manifestBytes);
  const allowed = ['pack.json', 'projection.json', 'reviewed-projection.json', 'evaluator.json',
    'word-challenges.json', 'morphology-practice.json', 'dialogue-practice.json', 'credits.json',
    'gloss-plan.json', 'gloss-decisions.json', 'audit.json'];
  if (manifest.packVersion !== '1.3.5' || manifest.contentChecksum !==
    '027673f6c70889580a54bb554864fc1a50b96aa2b2b36ba06ad00b9ed4a803ce' ||
    manifest.files.length !== allowed.length) throw new Error('Invalid AGENT-EDIT-01 manifest');
  const files = {};
  for (const file of manifest.files) {
    if (!allowed.includes(file.name) || Object.hasOwn(files, file.name)) throw new Error('Invalid AGENT-EDIT-01 file');
    const bytes = readWithin(root, directory + '/' + file.name);
    if (hash(bytes) !== file.sha256) throw new Error('AGENT-EDIT-01 artifact pin mismatch: ' + file.name);
    files[file.name] = JSON.parse(bytes);
  }
  const pack = files['pack.json'], checksum = packContentChecksum(pack);
  const projection = projectLearnerPack(pack), evaluator = buildEvaluationManifest(pack);
  const reviewed = applyReadingGlosses(pack, projection, checksum, files['gloss-plan.json'], files['gloss-decisions.json']);
  if (checksum !== manifest.contentChecksum || pack.packId !== manifest.packId ||
    !isDeepStrictEqual(projection, files['projection.json']) ||
    !isDeepStrictEqual(evaluator, files['evaluator.json']) ||
    !isDeepStrictEqual(reviewed, files['reviewed-projection.json'])) throw new Error('Invalid AGENT-EDIT-01 binding');
  assertCleanProjection(reviewed);
  const words = bindWordChallenges(files['word-challenges.json'], projection);
  validateMorphologyPractice(files['morphology-practice.json'], words);
  projectDialoguePractice(files['dialogue-practice.json'], checksum);
  const result = bundle(pack, reviewed, evaluator, words);
  const support = selectLessonSupport(result.metadata, file => {
    try { return { bytes: readWithin(root, file) }; }
    catch (error) { if (error.code === 'ENOENT') return null; throw error; }
  });
  if (support.path !== 'content/learner-copy/lesson-support.agent-edit-01.v1.json' ||
    hash(support.bytes) !== '3a1dc27d42c6d8a0d89c4eec90d1b5735e7ce25cfaac076bc60d75de835c41e3') throw new Error('AGENT-EDIT-01 support pin mismatch');
  return { ...result, lessonSupport: support.value,
    localPractice: { morphology: files['morphology-practice.json'], dialogue: files['dialogue-practice.json'] },
    sourceCredits: files['credits.json'] };
}

// The coherent successor is also restricted to local evaluation.
export function prepareReleaseSuccessor01Local(root) {
  if (process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_TARGET_ENV)
    throw new Error('Internal candidate is not authorized for Vercel');
  const directory = 'artifacts/RELEASE-REVIEWED-01/candidate';
  const manifestBytes = readWithin(root, directory + '/manifest.json');
  if (hash(manifestBytes) !== '7f574b35601e7f63dcd9bc8ab1f72e046eebce875c3aa21f22611bb8c5b1a7e2')
    throw new Error('RELEASE-SUCCESSOR-01 manifest pin mismatch');
  const manifest = JSON.parse(manifestBytes);
  const allowed = ['pack.json', 'projection.json', 'reviewed-projection.json', 'evaluator.json',
    'word-challenges.json', 'morphology-practice.json', 'dialogue-practice.json', 'credits.json',
    'gloss-plan.json', 'gloss-decisions.json', 'audit.json'];
  if (manifest.packVersion !== '1.3.6' || manifest.contentChecksum !==
    '5e7ff8f67fbef347bfef87cbb0d327a0484599d06613d10b24195bd210be2cdb' ||
    manifest.files.length !== allowed.length) throw new Error('Invalid RELEASE-SUCCESSOR-01 manifest');
  const files = {};
  for (const file of manifest.files) {
    if (!allowed.includes(file.name) || Object.hasOwn(files, file.name)) throw new Error('Invalid successor file');
    const bytes = readWithin(root, directory + '/' + file.name);
    if (hash(bytes) !== file.sha256) throw new Error('Successor artifact pin mismatch: ' + file.name);
    files[file.name] = JSON.parse(bytes);
  }
  const pack = files['pack.json'], checksum = packContentChecksum(pack);
  const projection = projectLearnerPack(pack), evaluator = buildEvaluationManifest(pack);
  const reviewed = applyReadingGlosses(pack, projection, checksum, files['gloss-plan.json'], files['gloss-decisions.json']);
  if (checksum !== manifest.contentChecksum || !isDeepStrictEqual(projection, files['projection.json']) ||
    !isDeepStrictEqual(evaluator, files['evaluator.json']) ||
    !isDeepStrictEqual(reviewed, files['reviewed-projection.json'])) throw new Error('Invalid successor binding');
  assertCleanProjection(reviewed);
  const words = bindWordChallenges(files['word-challenges.json'], projection);
  validateMorphologyPractice(files['morphology-practice.json'], words);
  projectDialoguePractice(files['dialogue-practice.json'], checksum);
  const result = bundle(pack, reviewed, evaluator, words);
  const support = selectLessonSupport(result.metadata, file => {
    try { return { bytes: readWithin(root, file) }; }
    catch (error) { if (error.code === 'ENOENT') return null; throw error; }
  });
  if (support.path !== 'content/learner-copy/lesson-support.release-successor-01.v1.json' ||
    hash(support.bytes) !== manifest.support.sha256 ||
    manifest.support.sha256 !== '5b695410e9166339335ec9812110cf5bd9570de61b2464ef4a3fe9df17dc9d5b')
    throw new Error('Successor support pin mismatch');
  return { ...result, lessonSupport: support.value,
    localPractice: { morphology: files['morphology-practice.json'], dialogue: files['dialogue-practice.json'] },
    sourceCredits: files['credits.json'] };
}

// Runtime selects one pinned local candidate. The unconfigured shell is used by
// smoke tests and public builds use the separate public-release gate.
export async function prepareProductionPack(root, mode = 'local-assembled') {
  const hosted = process.env.VERCEL_ENV || process.env.VERCEL || process.env.VERCEL_TARGET_ENV;
  if (process.env.VERCEL_ENV === 'production') throw new Error('Internal candidate is not authorized for Vercel Production');
  if (hosted) throw new Error('Internal candidate is not authorized for Vercel');
  if (mode === 'unconfigured-test') return null;
  if (mode === 'agent-edit-01') return prepareAgentEdit01Local(root);
  if (mode === 'release-successor-01') return prepareReleaseSuccessor01Local(root);
  if (mode !== 'local-assembled') throw new Error('Unsupported runtime candidate mode');
  const config = JSON.parse(readWithin(root, 'content/local-assembled-candidate.json'));
  if (config.formatVersion !== 1 || config.purpose !== 'local-internal-evaluation')
    throw new Error('Unsupported local candidate configuration');
  return prepareLangFix04Local(root, config);
}
