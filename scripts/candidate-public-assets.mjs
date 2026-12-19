// Mechanical parity checks only. These assets confer no editorial or rights approval.
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import path from 'node:path';
import { URL } from 'node:url';
import { packContentChecksum } from './canonical-content.mjs';
import { buildEvaluationManifest, projectLearnerPack } from './public-contract-v1.3.mjs';
import { bindWordChallenges } from './word-challenge-descriptors.mjs';
import { validateMorphologyPractice } from './validate-morphology-practice.mjs';
import { projectDialoguePractice } from './dialogue-practice.mjs';
import { applyReadingGlosses, readingGlossEvidenceHash } from './reading-glosses.mjs';

const files = ['pack.json', 'projection.json', 'reviewed-projection.json', 'evaluator.json',
  'word-challenges.json', 'morphology-practice.json', 'dialogue-practice.json', 'credits.json',
  'gloss-plan.json', 'gloss-decisions.json', 'audit.json'];
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const hash = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const fail = () => { throw new Error('Invalid candidate public asset binding'); };

// Reviewed display text is explicitly supplied in the pinned credits artifact.
// Internal identifiers and licenseOrConsent are never copied into learner data.
export function publicCredits(data, pack, checksum) {
  const keys = (v, names) => v && typeof v === 'object' && !Array.isArray(v)
    && Object.keys(v).length === names.length && names.every(k => Object.hasOwn(v, k));
  const text = v => typeof v === 'string' && v.trim() === v && v.length > 0 && v.length <= 1000
    && !Array.from(v).some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127);
  const url = v => {
    try {
      const u = new URL(v);
      return typeof v === 'string' && u.protocol === 'https:' && !u.username && !u.password && !u.port;
    } catch { return false; }
  };
  if (!keys(data, ['formatVersion','packId','packVersion','contentChecksum','displayReview','entries','formatChanges'])
    || data.formatVersion !== 2 || data.packId !== pack.packId || data.packVersion !== pack.packVersion
    || data.contentChecksum !== checksum || !keys(data.displayReview, ['status','reference'])
    || data.displayReview.status !== 'reviewed' || !text(data.displayReview.reference)
    || !Array.isArray(data.entries) || !data.entries.length || !Array.isArray(data.formatChanges)) fail();
  const sources = new Map(pack.sources.map(s => [s.id, s]));
  const rights = new Map(pack.rightsRecords.map(r => [r.id, r]));
  if (sources.size !== pack.sources.length || rights.size !== pack.rightsRecords.length) fail();
  const seen = new Set();
  const entries = data.entries.map(entry => {
    if (!keys(entry, ['sourceId','rightsRecordId','display'])) fail();
    const source = sources.get(entry.sourceId), right = rights.get(entry.rightsRecordId);
    const d = entry.display;
    if (!source || !right || seen.has(right.id) || right.subjectType !== 'sourceRecord'
      || right.subjectId !== source.id || !source.rightsRecordIds?.includes(right.id)
      || right.status !== 'eligible' || right.revokedAt || right.expiresAt
      || !right.permittedUses?.includes('learner-projection') || !right.permittedUses.includes('public-distribution')
      || !keys(d, ['title','creator','publisher','license','attribution','sourceUrl','licenseUrl','scopeNotice'])
      || ![d.title,d.creator,d.publisher,d.license,d.attribution,d.scopeNotice].every(text)
      || (d.sourceUrl !== null && !url(d.sourceUrl)) || (d.licenseUrl !== null && !url(d.licenseUrl))
      || d.title !== source.title || d.creator !== source.creatorAttribution
      || d.publisher !== (source.publisher ?? source.creatorAttribution) || d.sourceUrl !== source.canonicalUrl
      || d.attribution !== right.attribution) fail();
    seen.add(right.id);
    return { title: d.title, creator: d.creator, publisher: d.publisher, license: d.license,
      attribution: d.attribution, sourceUrl: d.sourceUrl, licenseUrl: d.licenseUrl, scopeNotice: d.scopeNotice };
  });
  if (seen.size !== rights.size || pack.sources.some(s => !s.rightsRecordIds?.length
    || s.rightsRecordIds.some(id => !seen.has(id)))) fail();
  const lessons = new Set();
  const formatChanges = data.formatChanges.map(change => {
    if (!keys(change, ['lesson','from','to']) || !Number.isSafeInteger(change.lesson) || change.lesson < 1
      || change.lesson > pack.editions.length || lessons.has(change.lesson)
      || !text(change.from) || !text(change.to) || change.from === change.to) fail();
    lessons.add(change.lesson);
    return { lesson: change.lesson, from: change.from, to: change.to };
  });
  return { formatVersion: 2, packId: pack.packId, packVersion: pack.packVersion,
    contentChecksum: checksum, entries, formatChanges };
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
  const credits = publicCredits(data.get('credits.json'), pack, checksum);
  const assetSha256 = Object.fromEntries([...bytes].map(([name, value]) => [name, digest(value)]));
  const glossEvidenceSha256 = readingGlossEvidenceHash([bytes.get('gloss-plan.json'), bytes.get('gloss-decisions.json')]);
  const creditsSha256 = assetSha256['credits.json'];
  return { wordChallenges, morphology, dialogue, credits, projection: enriched, assetSha256,
    evidenceHashes: { creditsSha256, morphologySha256: assetSha256['morphology-practice.json'],
      dialogueSha256: assetSha256['dialogue-practice.json'], glossSha256: glossEvidenceSha256 } };
}
