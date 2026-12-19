// Mechanical parity checks only. These assets confer no editorial or rights approval.
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import path from 'node:path';
import { packContentChecksum } from './canonical-content.mjs';
import { buildEvaluationManifest, projectLearnerPack } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { validateMorphologyPractice } from './validate-morphology-practice.mjs';
import { projectDialoguePractice } from './dialogue-practice.mjs';
import { applyReadingGlosses, readingGlossEvidenceHash } from './reading-glosses.mjs';
import { validatePublicCredits } from './rights-provenance.mjs';

const files = ['pack.json', 'projection.json', 'reviewed-projection.json', 'evaluator.json',
  'word-challenges.json', 'morphology-practice.json', 'dialogue-practice.json', 'credits.json',
  'gloss-plan.json', 'gloss-decisions.json', 'audit.json'];
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const hash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const fail = () => { throw new Error('Invalid candidate public asset binding'); };

// Credits are a projection of the recorded source and rights fields. In
// particular, this preserves permittedUses and does not promote internal use
// to public distribution. The release gate must independently approve them.
function projectCredits(pack) {
  const rights = new Map(pack.rightsRecords.map(r => [r.id, r]));
  if (rights.size !== pack.rightsRecords.length) fail();
  const entries = pack.sources.flatMap(source => source.rightsRecordIds.map(id => {
    const right = rights.get(id);
    if (!right || right.subjectType !== 'sourceRecord' || right.subjectId !== source.id) fail();
    return { title: source.title, creator: source.creatorAttribution,
      publisher: source.publisher ?? source.creatorAttribution, license: right.licenseOrConsent,
      attribution: right.attribution, sourceUrl: source.canonicalUrl,
      licenseUrl: /^https:\/\//.test(right.licenseOrConsent) ? right.licenseOrConsent : null,
      sourceIds: [source.id], rightsRecordId: right.id, scopeNotice: source.usageMode,
      permittedUses: right.permittedUses };
  }));
  const credits = { formatVersion: 1, packId: pack.packId, packVersion: pack.packVersion,
    contentChecksum: packContentChecksum(pack), entries, formatChanges: [] };
  validatePublicCredits(credits, pack);
  return credits;
}

export function loadCandidatePublicAssets({ manifestPath, manifestSha256, contentBytes, pack, projection, resolveArtifact }) {
  if (typeof manifestPath !== 'string' || !/^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*\/manifest\.json$/.test(manifestPath)
    || manifestPath.split('/').some(s => s === '.' || s === '..') || !hash(manifestSha256)
    || !Buffer.isBuffer(contentBytes) || typeof resolveArtifact !== 'function') fail();
  const read = file => {
    const artifact = resolveArtifact(file);
    if (!artifact || !Buffer.isBuffer(artifact.bytes)) fail();
    return artifact.bytes;
  };
  const manifestBytes = read(manifestPath);
  if (digest(manifestBytes) !== manifestSha256) fail();
  const manifest = JSON.parse(manifestBytes);
  if (manifest.formatVersion !== 1 || !Array.isArray(manifest.files) || manifest.files.length !== files.length
    || manifest.packId !== pack?.packId || manifest.packVersion !== pack?.packVersion
    || manifest.contentChecksum !== packContentChecksum(pack)) fail();
  const bytes = new Map(), data = new Map();
  for (const entry of manifest.files) {
    if (!entry || !files.includes(entry.name) || bytes.has(entry.name) || !hash(entry.sha256)) fail();
    const file = path.posix.join(path.posix.dirname(manifestPath), entry.name);
    const content = read(file);
    if (digest(content) !== entry.sha256) fail();
    bytes.set(entry.name, content);
    data.set(entry.name, JSON.parse(content));
  }
  if (files.some(name => !bytes.has(name)) || !bytes.get('pack.json').equals(contentBytes)
    || !isDeepStrictEqual(data.get('pack.json'), pack)
    || !isDeepStrictEqual(data.get('projection.json'), projection)
    || !isDeepStrictEqual(projectLearnerPack(pack), projection)
    || !isDeepStrictEqual(data.get('evaluator.json'), buildEvaluationManifest(pack))) fail();
  const checksum = packContentChecksum(pack);
  const wordChallenges = bindWordChallenges(data.get('word-challenges.json'), projection);
  const morphology = data.get('morphology-practice.json');
  validateMorphologyPractice(morphology, wordChallenges);
  const dialogue = data.get('dialogue-practice.json');
  projectDialoguePractice(dialogue, checksum);
  const enriched = applyReadingGlosses(pack, projection, checksum, data.get('gloss-plan.json'), data.get('gloss-decisions.json'));
  if (!isDeepStrictEqual(enriched, data.get('reviewed-projection.json'))) fail();
  const credits = projectCredits(pack);
  const assetSha256 = Object.fromEntries([...bytes].map(([name, value]) => [name, digest(value)]));
  const glossEvidenceSha256 = readingGlossEvidenceHash([bytes.get('gloss-plan.json'), bytes.get('gloss-decisions.json')]);
  const creditsSha256 = digest(JSON.stringify(credits) + '\n');
  return { wordChallenges, morphology, dialogue, credits, projection: enriched, assetSha256,
    evidenceHashes: { creditsSha256, morphologySha256: assetSha256['morphology-practice.json'],
      dialogueSha256: assetSha256['dialogue-practice.json'], glossSha256: glossEvidenceSha256 } };
}
