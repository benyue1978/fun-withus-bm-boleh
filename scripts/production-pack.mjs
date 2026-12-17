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

/** Build only from a successful gate. The synthetic mode is an explicit test
 * fixture and is never selected by the default build configuration. */
export async function prepareProductionPack(root, mode = 'configured') {
  if (mode !== 'configured' && process.env.VERCEL_ENV === 'production')
    throw new Error('Test candidates are not authorized for Vercel Production');
  // The legacy development and smoke conformance suites explicitly select
  // the unconfigured shell. The default always resolves the checked-in candidate.
  if (mode === 'unconfigured-test') return null;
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
    if (process.env.VERCEL_ENV === 'production')
      throw new Error('Internal candidate is not authorized for Vercel Production');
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
  const projectionBytes = jsonBytes(result.projection), manifestBytes = jsonBytes(manifest);
  const asset = (kind, bytes) => {
    const sha256 = hash(bytes);
    return { path: 'content/learner/' + kind + '-' + sha256 + '.json', sha256, bytes };
  };
  const projection = asset('projection', projectionBytes), evaluator = asset('evaluator', manifestBytes);
  // Explicit author declarations, bound to the gated projection. An empty
  // registry leaves existing daily templates unchanged.
  const wordChallenges = JSON.parse(readWithin(root, 'content/runtime-word-challenges.json'));
  if (!Array.isArray(wordChallenges) || new Set(wordChallenges.map(d => d.editionId)).size !== wordChallenges.length
    || wordChallenges.some(d => !['root-affix', 'reduplication'].includes(d.kind)
      || d.pack?.schemaVersion !== pack.schemaVersion || d.pack?.packId !== pack.packId
      || d.pack?.packVersion !== pack.packVersion || d.pack?.checksum !== result.projection.contentVersionRef.checksum
      || !result.projection.editions.some(e => e.id === d.editionId && e.puzzleInstanceId === d.puzzleId)
      || !Array.isArray(d.targets) || !result.projection.puzzles.some(p => p.id === d.puzzleId
        && p.steps.length === d.targets.length && p.steps.every((s, i) =>
          s.id === d.targets[i]?.stepId && s.targetId === d.targets[i]?.targetId))))
    throw new Error('Invalid authored word challenge binding');
  const metadata = {
    wordChallenges,
    formatVersion: 1, packId: pack.packId, packVersion: pack.packVersion,
    contentVersionId: result.projection.contentVersionRef.id, contentChecksum: result.projection.contentVersionRef.checksum,
    projection: { path: projection.path, sha256: projection.sha256 },
    evaluator: { path: evaluator.path, sha256: evaluator.sha256 },
  };
  return { metadata, assets: [projection, evaluator] };
}
