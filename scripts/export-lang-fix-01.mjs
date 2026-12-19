import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { applyLangFix, bindLangFixPractice } from './lang-fix-01.mjs';
import { planReadingGlosses, applyReadingGlosses } from './reading-glosses.mjs';
import { auditContentPack } from '../tools/content-audit/public-v1.3.mjs';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { buildEvaluationManifest, projectLearnerPack } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { prepareRightsHistory } from './rights-provenance.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
export function langFixDraft(root) {
  const read = file => JSON.parse(readFileSync(path.join(root, file), 'utf8'));
  const base = 'artifacts/PACK-04/candidate/';
  const draft = applyLangFix(read(base + 'pack.json'), read(base + 'learnerProjection.json'),
    read(base + 'wordChallenges.json'), read('content/overrides/lang-fix-01.json'));
  const audit = auditContentPack({ pack: draft.pack, learnerProjection: draft.projection,
    evaluationManifest: draft.evaluationManifest });
  if (audit.structuralStatus !== 'pass') throw new Error('LANG-FIX-01 structural audit failed');
  const metadata = { packId: draft.pack.packId, packVersion: draft.pack.packVersion,
    contentChecksum: draft.projection.contentVersionRef.checksum };
  const gloss = planReadingGlosses(draft.pack, draft.projection, metadata.contentChecksum);
  const decisionParts = ['01', '02'].map(part => read('artifacts/FB-02/review-decisions-' + part + '.json'));
  const decisions = decisionParts.flat();
  // Verify existing occurrence decisions still match the unchanged story spans.
  applyReadingGlosses(draft.pack, draft.projection, metadata.contentChecksum, gloss, decisions);
  return { ...draft, gloss, decisions, decisionParts, audit, metadata,
    morphology: bindLangFixPractice(read('content/morphology-practice.v1.json'), metadata),
    dialogue: bindLangFixPractice(read('content/dialogue-practice.v1.json'), metadata) };
}

// A separately reviewed copy may add editorial and rights records. Rebuild every
// affected identity before requesting a fresh public authorization.
export function finalizeLangFixDraft(root, reviewedPack, rightsReview) {
  const draft = langFixDraft(root);
  const contentOnly = value => {
    if (Array.isArray(value)) return value.map(contentOnly);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.entries(value)
      .filter(([key]) => !['editorialReviewIds', 'editorialReviews', 'contentVersions', 'sources', 'rightsRecords'].includes(key))
      .map(([key, child]) => [key, contentOnly(child)]));
  };
  if (canonicalChecksum(contentOnly(reviewedPack)) !== canonicalChecksum(contentOnly(draft.pack)))
    throw new Error('LANG-FIX-01 reviewed content differs from draft');
  const base = realpathSync(root);
  const resolveEvidence = file => {
    if (typeof file !== 'string' || path.isAbsolute(file) || file.split(/[\\/]/).includes('..')) throw new Error('Unsafe evidence path');
    const full = realpathSync(path.join(base, file));
    if (!full.startsWith(base + path.sep)) throw new Error('Unsafe evidence path');
    return readFileSync(full);
  };
  const rightsHistory = prepareRightsHistory(draft.pack, reviewedPack, rightsReview, resolveEvidence, 'LANG-FIX-01');
  const versionIdentity = versions => versions.map(({ checksum: _checksum, ...identity }) => identity);
  if (canonicalChecksum(versionIdentity(reviewedPack.contentVersions)) !== canonicalChecksum(versionIdentity(draft.pack.contentVersions)))
    throw new Error('LANG-FIX-01 version identity differs from draft');
  const pack = structuredClone(reviewedPack);
  const entities = { arc: pack.arcs, edition: pack.editions, target: pack.targets,
    puzzle: pack.puzzleInstances, spark: pack.sparks, reviewPrompt: pack.reviewPrompts };
  for (const version of pack.contentVersions) {
    if (version.entityType === 'pack') continue;
    const entity = entities[version.entityType]?.find(item => item.id === version.entityId);
    if (!entity) throw new Error('LANG-FIX-01 unknown version entity');
    version.checksum = canonicalChecksum(entity);
  }
  const checksum = packContentChecksum(pack);
  const packVersion = pack.contentVersions.find(v => v.entityType === 'pack' && v.entityId === pack.packId);
  if (!packVersion) throw new Error('LANG-FIX-01 missing pack version');
  packVersion.checksum = checksum;
  const projection = projectLearnerPack(pack);
  const evaluationManifest = buildEvaluationManifest(pack);
  const wordChallenges = bindWordChallenges(draft.wordChallenges.map(d => ({ ...d,
    pack: { ...d.pack, checksum } })), projection);
  const audit = auditContentPack({ pack, learnerProjection: projection, evaluationManifest });
  if (audit.structuralStatus !== 'pass' || audit.candidateStatus !== 'recorded-fields-clear')
    throw new Error('LANG-FIX-01 reviewed candidate remains blocked');
  const gloss = planReadingGlosses(pack, projection, checksum);
  applyReadingGlosses(pack, projection, checksum, gloss, draft.decisions);
  rightsHistory.contentSha256 = hash(Buffer.from(JSON.stringify(pack) + '\n'));
  return { pack, projection, evaluationManifest, wordChallenges, rightsHistory, gloss, decisions: draft.decisions, decisionParts: draft.decisionParts, audit,
    metadata: { packId: pack.packId, packVersion: pack.packVersion, contentChecksum: checksum },
    morphology: { ...draft.morphology, packChecksum: checksum }, dialogue: { ...draft.dialogue, packChecksum: checksum } };
}

// Export a draft only. The destination must be new and no authorization is produced.
export function exportLangFix(root, destination, reviewedPack = null, rightsReview = null) {
  const draft = reviewedPack ? finalizeLangFixDraft(root, reviewedPack, rightsReview) : langFixDraft(root);
  mkdirSync(destination);
  const outputs = {
    'pack.json': draft.pack, 'projection.json': draft.projection, 'evaluator.json': draft.evaluationManifest,
    'word-challenges.json': draft.wordChallenges, 'gloss-coverage.json': draft.gloss,
    'gloss-decisions-01.json': draft.decisionParts[0], 'gloss-decisions-02.json': draft.decisionParts[1],
    'morphology-practice.json': draft.morphology,
    'dialogue-practice.json': draft.dialogue, 'audit.json': draft.audit,
    ...(draft.rightsHistory ? { 'rights-history.json': draft.rightsHistory } : {}),
    ...(!draft.rightsHistory ? { 'lang-fix-binding.json': {
      ...JSON.parse(readFileSync(path.join(root, 'src/assets/credits/lang-fix-binding.json'), 'utf8')),
      packVersion: draft.metadata.packVersion, contentChecksum: draft.metadata.contentChecksum } } : {}),
  };
  const files = [];
  for (const [name, value] of Object.entries(outputs)) {
    const bytes = Buffer.from(JSON.stringify(value) + '\n');
    writeFileSync(path.join(destination, name), bytes, { flag: 'wx' });
    files.push({ name, sha256: hash(bytes) });
  }
  writeFileSync(path.join(destination, 'draft-manifest.json'),
    JSON.stringify({ status: reviewedPack ? 'authorization-required' : 'review-required', ...draft.metadata, files }, null, 2) + '\n', { flag: 'wx' });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!process.argv[2]) throw new Error('Provide a new draft output directory');
  const reviewed = process.argv[3] ? JSON.parse(readFileSync(process.argv[3], 'utf8')) : null;
  const rightsReview = process.argv[4] ? JSON.parse(readFileSync(process.argv[4], 'utf8')) : null;
  exportLangFix(process.cwd(), path.resolve(process.argv[2]), reviewed, rightsReview);
}
