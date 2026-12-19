import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { buildLangFix03 } from './build-lang-fix-03.mjs';
import { projectLearnerPack, buildEvaluationManifest } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { planReadingGlosses, applyReadingGlosses } from './reading-glosses.mjs';
import { auditContentPack } from '../tools/content-audit/public-v1.3.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export const SOURCE_MANIFEST_SHA = 'c76e5a78417ec52eb380ae856cc29908ce070e7ff74d53bdb1eb87b856b9406e';
export const SOURCE_CHECKSUM = '3409c02b0b4167078a55443784543716c66b6ecde30482e45adfa600b27c82e8';
const version = '1.3.4';
const directory = 'artifacts/LANG-FIX-04-BUILD/candidate';
const corrections = [
  { puzzleId: 'l01-puzzle', stepId: 'l01-step-4', before: 'Greet a visitor arriving at eight in the evening.', after: 'Which phrase means “good evening”?' },
  { puzzleId: 'l43-puzzle', stepId: 'l43-step-2', before: 'Name the Saturday event.', after: 'Which word means “event” in general?' },
];
const proposalSha = hash(JSON.stringify(corrections) + '\n');

export function applyPromptCorrections(source) {
  if (packContentChecksum(source) !== SOURCE_CHECKSUM) throw new Error('Stale correction source');
  const pack = globalThis.structuredClone(source);
  for (const { puzzleId, stepId, before, after } of corrections) {
    const puzzle = pack.puzzleInstances.find(p => p.id === puzzleId);
    const step = puzzle?.steps.find(s => s.id === stepId);
    if (step?.prompt !== before || step.interaction.kind !== 'situation-register-choice')
      throw new Error('Stale prompt: ' + stepId);
    step.prompt = after;
    const record = pack.contentVersions.find(v => v.entityType === 'puzzle' && v.entityId === puzzleId);
    if (!record) throw new Error('Missing puzzle version: ' + puzzleId);
    record.entityVersion = version;
    record.checksum = canonicalChecksum(puzzle);
  }
  pack.packVersion = version;
  const record = pack.contentVersions.find(v => v.entityType === 'pack' && v.entityId === pack.packId);
  if (!record) throw new Error('Missing pack version');
  record.id = 'candidate-pack-version-lang-fix-04';
  record.entityVersion = version;
  record.checksum = packContentChecksum(pack);
  return pack;
}

export function buildLangFix04(root = process.cwd()) {
  const sourceDir = 'artifacts/LANG-FIX-03-BUILD/candidate';
  const manifestBytes = readFileSync(resolve(root, sourceDir, 'manifest.json'));
  if (hash(manifestBytes) !== SOURCE_MANIFEST_SHA) throw new Error('Stale source manifest');
  const manifest = JSON.parse(manifestBytes);
  const sourcePack = readFileSync(resolve(root, sourceDir, 'pack.json'));
  if (hash(sourcePack) !== manifest.files.find(f => f.name === 'pack.json')?.sha256)
    throw new Error('Stale source pack file');
  const source = buildLangFix03(root);
  if (canonicalChecksum(source.pack) !== canonicalChecksum(JSON.parse(sourcePack)))
    throw new Error('Source reconstruction differs');
  const pack = applyPromptCorrections(source.pack);
  const checksum = packContentChecksum(pack);
  const projection = projectLearnerPack(pack);
  const evaluationManifest = buildEvaluationManifest(pack);
  const wordChallenges = bindWordChallenges(source.wordChallenges.map(d => ({
    ...d, pack: { ...d.pack, packVersion: version, checksum },
  })), projection);
  const plan = planReadingGlosses(pack, projection, checksum);
  const reviewedProjection = applyReadingGlosses(pack, projection, checksum, plan, source.decisions);
  const audit = auditContentPack({ pack, learnerProjection: projection, evaluationManifest });
  if (audit.structuralStatus !== 'pass') throw new Error('Candidate structural audit failed');
  const morphology = { ...source.morphology, packChecksum: checksum };
  const dialogue = { ...source.dialogue, packChecksum: checksum };
  const credits = { ...source.credits, packVersion: version, contentChecksum: checksum };
  const metadata = { packId: pack.packId, packVersion: version, contentChecksum: checksum };
  return { pack, projection, reviewedProjection, evaluationManifest, wordChallenges,
    morphology, dialogue, credits, plan, decisions: source.decisions, audit, metadata };
}

export function buildArtifacts(root = process.cwd()) {
  const c = buildLangFix04(root);
  const outputs = {
    'pack.json': c.pack, 'projection.json': c.projection, 'reviewed-projection.json': c.reviewedProjection,
    'evaluator.json': c.evaluationManifest, 'word-challenges.json': c.wordChallenges,
    'morphology-practice.json': c.morphology, 'dialogue-practice.json': c.dialogue,
    'credits.json': c.credits, 'gloss-plan.json': c.plan, 'gloss-decisions.json': c.decisions, 'audit.json': c.audit,
  };
  const files = Object.entries(outputs).map(([name, value]) => ({ name, sha256: hash(JSON.stringify(value) + '\n') }));
  return { outputs, manifest: { formatVersion: 1, issue: 422, status: 'internal-review-required',
    ...c.metadata, sourceManifestSha256: SOURCE_MANIFEST_SHA, sourceChecksum: SOURCE_CHECKSUM,
    proposalSha256: proposalSha, files } };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { outputs, manifest } = buildArtifacts();
  const bytes = JSON.stringify(manifest, null, 2) + '\n';
  if (process.argv.includes('--check')) {
    if (readFileSync(join(directory, 'manifest.json'), 'utf8') !== bytes) throw new Error('Stale candidate manifest');
    for (const file of manifest.files) {
      if (hash(readFileSync(join(directory, file.name))) !== file.sha256) throw new Error('Stale candidate file: ' + file.name);
    }
  } else {
    const destination = process.argv[2];
    if (!destination) throw new Error('Provide a new output directory or --check');
    mkdirSync(destination);
    for (const [name, value] of Object.entries(outputs))
      writeFileSync(join(destination, name), JSON.stringify(value) + '\n', { flag: 'wx' });
    writeFileSync(join(destination, 'manifest.json'), bytes, { flag: 'wx' });
  }
}
