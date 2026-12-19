import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import process from 'node:process';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { buildLangFix02 } from './build-lang-fix-02.mjs';
import { projectLearnerPack, buildEvaluationManifest } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { planReadingGlosses, applyReadingGlosses } from './reading-glosses.mjs';
import { auditContentPack } from '../tools/content-audit/public-v1.3.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export const SOURCE_MANIFEST_SHA = '29a00c0c077877a40bebe39895e6a6d1a41aaeb1a84fe586c88b3c3e5f8c002c';
export const SOURCE_CHECKSUM = 'f767fd3bf53efecafa6a0383fad669aaa20d694ee3582c38ba209b14ca0cd1d8';
const proposalSha = '4e5e8ae2949bf63ff6a8a7c8a624ff03f0db80a447c3ef7754ec8d50508741c1';
const version = '1.3.3';
const directory = 'artifacts/LANG-FIX-03-BUILD/candidate';

export function applyMatchingCorrections(source, proposal) {
  if (proposal.issue !== 395 || proposal.sourceManifestSha256 !== SOURCE_MANIFEST_SHA
    || proposal.sourceContentChecksum !== SOURCE_CHECKSUM || packContentChecksum(source) !== SOURCE_CHECKSUM)
    throw new Error('Stale correction source');
  const allowed = new Set(['V380-01', 'V380-02', 'V380-03', 'V380-05']);
  if (!Array.isArray(proposal.changes) || proposal.changes.length !== allowed.size)
    throw new Error('Unexpected correction count');
  const pack = globalThis.structuredClone(source);
  const items = new Set();
  const changedPuzzles = new Set();
  for (const change of proposal.changes) {
    if (!allowed.delete(change.finding) || items.has(change.itemId) || !change.reason
      || !change.after || change.before === change.after) throw new Error('Invalid correction');
    items.add(change.itemId);
    const puzzle = pack.puzzleInstances.find(p => p.id === change.puzzleId);
    const step = puzzle?.steps.find(s => s.id === change.stepId);
    const item = step?.interaction?.leftItems?.find(i => i.id === change.itemId);
    if (step?.interaction.kind !== 'context-expression-matching' || !item || item.text !== change.before
      || !step.answerVariants.some(a => a.decision === 'accept' && a.response.pairs.some(p => p.leftItemId === item.id)))
      throw new Error('Stale matching item: ' + change.itemId);
    item.text = change.after;
    changedPuzzles.add(puzzle.id);
  }
  pack.packVersion = version;
  for (const id of changedPuzzles) {
    const record = pack.contentVersions.find(v => v.entityType === 'puzzle' && v.entityId === id);
    if (!record) throw new Error('Missing puzzle version: ' + id);
    record.entityVersion = version;
    record.checksum = canonicalChecksum(pack.puzzleInstances.find(p => p.id === id));
  }
  const record = pack.contentVersions.find(v => v.entityType === 'pack' && v.entityId === pack.packId);
  if (!record) throw new Error('Missing pack version');
  record.id = 'candidate-pack-version-lang-fix-03';
  record.entityVersion = version;
  record.checksum = packContentChecksum(pack);
  return pack;
}

export function buildLangFix03(root = process.cwd()) {
  const sourceDir = 'artifacts/LANG-FIX-02-BUILD/candidate';
  const manifestBytes = readFileSync(resolve(root, sourceDir, 'manifest.json'));
  if (hash(manifestBytes) !== SOURCE_MANIFEST_SHA) throw new Error('Stale source manifest');
  const manifest = JSON.parse(manifestBytes);
  const sourcePack = readFileSync(resolve(root, sourceDir, 'pack.json'));
  if (hash(sourcePack) !== manifest.files.find(f => f.name === 'pack.json')?.sha256)
    throw new Error('Stale source pack file');
  const proposalBytes = readFileSync(resolve(root, 'content/overrides/lang-fix-03.json'));
  if (hash(proposalBytes) !== proposalSha) throw new Error('Stale correction proposal');
  const source = buildLangFix02(root);
  if (canonicalChecksum(source.pack) !== canonicalChecksum(JSON.parse(sourcePack)))
    throw new Error('Source reconstruction differs');
  const pack = applyMatchingCorrections(source.pack, JSON.parse(proposalBytes));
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
  const c = buildLangFix03(root);
  const outputs = {
    'pack.json': c.pack, 'projection.json': c.projection, 'reviewed-projection.json': c.reviewedProjection,
    'evaluator.json': c.evaluationManifest, 'word-challenges.json': c.wordChallenges,
    'morphology-practice.json': c.morphology, 'dialogue-practice.json': c.dialogue,
    'credits.json': c.credits, 'gloss-plan.json': c.plan, 'gloss-decisions.json': c.decisions, 'audit.json': c.audit,
  };
  const files = Object.entries(outputs).map(([name, value]) => ({ name, sha256: hash(JSON.stringify(value) + '\n') }));
  return { outputs, manifest: { formatVersion: 1, issue: 395, status: 'internal-review-required',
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
