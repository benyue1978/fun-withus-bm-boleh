import { applyLangFix } from './lang-fix-01.mjs';
import { applyReadingGlosses } from './reading-glosses.mjs';
import { assemblePublicCandidate } from '../tools/content-operations/assemble-public-candidate.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { evaluateRelease, repositoryResolver, assertCleanProjection } from '../tools/content-release/gate.mjs';
import { buildEvaluationManifest as buildLegacyManifest } from './evaluation-manifest.mjs';
import { buildEvaluationManifest as buildPublicManifest } from './public-contract-v1.3.mjs';
import { evaluateRelease as evaluatePublicRelease } from '../tools/content-release/public-v1.3-gate.mjs';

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
export function prepareAssembledInternalPack(manifestBytes, expectedSha256, read, glossManifest = null, glossDecisions = null, langFix = null) {
  if (!/^[a-f0-9]{64}$/.test(expectedSha256 ?? '') || hash(manifestBytes) !== expectedSha256)
    throw new Error('Internal candidate manifest pin mismatch');
  const { entries } = JSON.parse(manifestBytes);
  const candidate = assemblePublicCandidate(entries, read);
  if (candidate.status !== 'internal-candidate-only') throw new Error('Invalid internal candidate');
  assertCleanProjection(candidate.learnerProjection);
  const projection = glossManifest ? applyReadingGlosses(candidate.pack, candidate.learnerProjection, candidate.checksum, glossManifest, glossDecisions)
    : candidate.learnerProjection;
  assertCleanProjection(projection);
  if (langFix) {
    const corrected = applyLangFix(candidate.pack, projection, candidate.wordChallenges, langFix);
    assertCleanProjection(corrected.projection);
    return bundle(corrected.pack, corrected.projection, corrected.evaluationManifest, corrected.wordChallenges);
  }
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
export function prepareLangFix02Local(root, config) {
  if (process.env.VERCEL || process.env.VERCEL_ENV || process.env.VERCEL_TARGET_ENV)
    throw new Error('Internal candidate is not authorized for Vercel');
  if (config?.manifest !== 'artifacts/LANG-FIX-02-BUILD/candidate/manifest.json'
    || config.sha256 !== '29a00c0c077877a40bebe39895e6a6d1a41aaeb1a84fe586c88b3c3e5f8c002c')
    throw new Error('LANG-FIX-02 manifest pin mismatch');
  const bytes = readWithin(root, config.manifest);
  if (hash(bytes) !== config.sha256) throw new Error('LANG-FIX-02 manifest pin mismatch');
  const manifest = JSON.parse(bytes);
  const files = {};
  const allowed = ['pack.json', 'reviewed-projection.json', 'evaluator.json', 'word-challenges.json',
    'morphology-practice.json', 'dialogue-practice.json', 'credits.json', 'projection.json',
    'gloss-plan.json', 'gloss-decisions.json', 'audit.json'];
  if (manifest.packVersion !== '1.3.2' || manifest.contentChecksum !==
    'f767fd3bf53efecafa6a0383fad669aaa20d694ee3582c38ba209b14ca0cd1d8'
    || manifest.files.length !== allowed.length) throw new Error('Invalid LANG-FIX-02 manifest');
  for (const file of manifest.files) {
    if (!allowed.includes(file.name) || Object.hasOwn(files, file.name)) throw new Error('Invalid LANG-FIX-02 file');
    const data = readWithin(root, 'artifacts/LANG-FIX-02-BUILD/candidate/' + file.name);
    if (hash(data) !== file.sha256) throw new Error('LANG-FIX-02 artifact pin mismatch: ' + file.name);
    files[file.name] = JSON.parse(data);
  }
  const projection = files['reviewed-projection.json'], evaluator = files['evaluator.json'];
  assertCleanProjection(projection);
  if (projection.contentVersionRef.checksum !== manifest.contentChecksum
    || evaluator.contentRef.checksum !== manifest.contentChecksum) throw new Error('Invalid LANG-FIX-02 binding');
  const result = bundle(files['pack.json'], projection, evaluator, files['word-challenges.json']);
  return { ...result, localPractice: { morphology: files['morphology-practice.json'],
    dialogue: files['dialogue-practice.json'] } };
}

/** Build only from a successful gate. The synthetic mode is an explicit test
 * fixture and is never selected by the default build configuration. */
export async function prepareProductionPack(root, mode = 'configured') {
  const hosted = process.env.VERCEL_ENV || process.env.VERCEL || process.env.VERCEL_TARGET_ENV;
  if (process.env.VERCEL_ENV === 'production')
    throw new Error('Internal candidate is not authorized for Vercel Production');
  if (hosted && mode !== 'configured')
    throw new Error('Internal candidate is not authorized for Vercel');
  // The legacy development and smoke conformance suites explicitly select
  // the unconfigured shell or the previous internal candidate.
  if (mode === 'unconfigured-test') return null;
  if (mode === 'assembled-internal' || mode === 'local-assembled') {
    const config = mode === 'local-assembled'
      ? JSON.parse(readWithin(root, 'content/local-assembled-candidate.json'))
      : { manifest: process.env.BM_CANDIDATE_MANIFEST, sha256: process.env.BM_CANDIDATE_MANIFEST_SHA256 };
    if (mode === 'local-assembled' && (config.formatVersion !== 1 || config.purpose !== 'local-internal-evaluation'))
      throw new Error('Unsupported local candidate configuration');
    const manifest = readWithin(root, config.manifest);
    // Reject an invalid candidate before attempting to load overlay evidence.
    if (!/^[a-f0-9]{64}$/.test(config.sha256 ?? '') || hash(manifest) !== config.sha256)
      throw new Error('Internal candidate manifest pin mismatch');
    if (mode === 'local-assembled' && config.langFix02) return prepareLangFix02Local(root, config.langFix02);
    return prepareAssembledInternalPack(manifest, config.sha256,
      relative => readWithin(root, relative), mode === 'local-assembled'
        ? JSON.parse(readWithin(root, 'artifacts/FB-02/coverage.json')) : null,
      mode === 'local-assembled' ? ['01', '02'].flatMap(part =>
        JSON.parse(readWithin(root, 'artifacts/FB-02/review-decisions-' + part + '.json'))) : null,
      mode === 'local-assembled' && config.langFix ? (() => {
        const bytes = readWithin(root, config.langFix.path);
        if (hash(bytes) !== config.langFix.sha256) throw new Error('LANG-FIX-01 pin mismatch');
        return JSON.parse(bytes);
      })() : null);
  }
  let request;
  if (mode === 'synthetic-test') {
    const { makeReleaseFixture } = await import('../tools/content-release/fixtures.mjs');
    const fixture = makeReleaseFixture();
    request = { report: fixture.report, sourceIssue: fixture.sourceIssue,
      resolveArtifact: fixture.resolveArtifact };
  } else if (mode === 'configured') {
    const config = JSON.parse(readWithin(root, 'content/runtime-candidate.json'));
    if (config.formatVersion !== 1) throw new Error('Unsupported runtime candidate configuration');
    if (config.releaseReport === null && config.releaseBindings === null) return null;
    if (config.purpose !== 'local-internal-draft-evaluation')
      throw new Error('Unsupported runtime candidate purpose');
    if (hosted) throw new Error('Internal candidate is not authorized for Vercel');
    const report = JSON.parse(readWithin(root, config.releaseReport));
    const bindings = JSON.parse(readWithin(root, config.releaseBindings));
    request = { report, sourceIssue: bindings.sourceIssue, editorEvidence: bindings.editorEvidence ?? null,
      resolveArtifact: repositoryResolver(bindings.revisions, root) };
  } else throw new Error('Unsupported runtime candidate mode');

  const expanded = request.report?.content?.schemaVersion === '1.3.0';
  const result = (expanded ? evaluatePublicRelease : evaluateRelease)(request);
  if (result.status !== 'release-eligible' || !result.projection)
    throw new Error('Runtime candidate blocked: ' + result.codes.join(', '));
  assertCleanProjection(result.projection);
  const source = request.resolveArtifact(request.report.content.path);
  if (!source || hash(source.bytes) !== request.report.content.sha256) throw new Error('Candidate content changed');
  const pack = JSON.parse(source.bytes);
  if (!['1.2.0', '1.3.0'].includes(pack.schemaVersion)) throw new Error('Unsupported runtime content schema');
  const manifest = (expanded ? buildPublicManifest : buildLegacyManifest)(pack);
  // The historical v1.2 candidate predates the current v1.3 registry.
  // Its legacy conformance path has no authored morphology descriptors.
  const wordChallenges = expanded ? bindWordChallenges(
    JSON.parse(readWithin(root, 'content/runtime-word-challenges.json')), result.projection) : [];
  return bundle(pack, result.projection, manifest, wordChallenges);
}
