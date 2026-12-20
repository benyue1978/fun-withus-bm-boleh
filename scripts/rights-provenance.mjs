import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { createHash } from 'node:crypto';
import { URL } from 'node:url';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const nonempty = s => typeof s === 'string' && s.trim().length > 0;
const digest = s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);
const fail = () => { throw new Error('Public rights provenance invalid'); };
export const isRightsReviewerQualification = value =>
  value === 'qualified-rights-reviewer' || value === 'agent-rights-reviewer';
const equal = (a, b) => canonicalChecksum(a) === canonicalChecksum(b);
const without = (record, fields) => Object.fromEntries(Object.entries(record).filter(([key]) => !fields.includes(key)));

// The reviewer supplies this record from actual evidence. Its assertions require
// independent verification by the release owner.
function validateReview(review, sourceChecksum, before, after, resolveEvidence) {
  if (!review || review.formatVersion !== 1 || review.sourceChecksum !== sourceChecksum
    || review.intendedUse !== 'public-distribution' || !nonempty(review.reviewer?.id)
    || review.reviewer.role !== 'rights-reviewer' || !isRightsReviewerQualification(review.reviewer.qualification)
    || !Array.isArray(review.records)) fail();
  const expected = new Map();
  for (const collection of [before.rightsRecords, after.rightsRecords, before.sources, after.sources])
    if (new Set(collection.map(r => r.id)).size !== collection.length) fail();
  for (const old of before.rightsRecords) {
    const next = after.rightsRecords.find(r => r.id === old.id);
    if (!next || !equal(without(old, ['licenseOrConsent','attribution','permittedUses','status','expiresAt','revokedAt']),
      without(next, ['licenseOrConsent','attribution','permittedUses','status','expiresAt','revokedAt']))) fail();
    expected.set('rightsRecord:' + old.id, [old, next]);
  }
  for (const old of before.sources) {
    const next = after.sources.find(s => s.id === old.id);
    const editable = ['canonicalUrl','publisher','creatorAttribution','publishedAt','accessDate','attributionText','usageMode'];
    if (!next || !equal(without(old, editable), without(next, editable))) fail();
    if (next.canonicalUrl !== old.canonicalUrl) {
      try {
        const url = new URL(next.canonicalUrl);
        if (url.protocol !== 'https:' || url.username || url.password) fail();
      } catch { fail(); }
    }
    expected.set('sourceRecord:' + old.id, [old, next]);
  }
  if (before.rightsRecords.length !== after.rightsRecords.length || before.sources.length !== after.sources.length
    || review.records.length !== expected.size) fail();
  const history = [];
  for (const entry of review.records) {
    const key = entry.kind + ':' + entry.id;
    const pair = expected.get(key);
    if (!pair || entry.beforeSha256 !== canonicalChecksum(pair[0]) || entry.afterSha256 !== canonicalChecksum(pair[1])
      || entry.decision !== 'approved' || !nonempty(entry.evidenceReference) || !digest(entry.evidenceSha256)) fail();
    let evidence;
    try { evidence = resolveEvidence(entry.evidenceReference); } catch { fail(); }
    if (!evidence || hash(evidence) !== entry.evidenceSha256) fail();
    expected.delete(key);
    history.push({ kind: entry.kind, id: entry.id, before: pair[0], after: pair[1] });
  }
  for (const r of after.rightsRecords) if (r.status !== 'eligible' || r.revokedAt || r.expiresAt
    || !r.permittedUses?.includes('learner-projection') || !r.permittedUses.includes('public-distribution')
    || !nonempty(r.licenseOrConsent) || !nonempty(r.attribution)) fail();
  return history;
}

// The registry is a reviewed build input, selected by the application. Candidate
// metadata cannot supply a registry or authorize an unregistered lineage.
function verifyBaselineIdentity(workflow, checksum, pack, resolveEvidence) {
  let registry;
  try { registry = JSON.parse(resolveEvidence('content/rights-lineages.json')); } catch { fail(); }
  if (registry?.formatVersion !== 1 || !Array.isArray(registry.lineages)) fail();
  const matches = registry.lineages.filter(entry => entry.workflow === workflow);
  if (matches.length !== 1) fail();
  const entry = matches[0], artifact = entry.baselineArtifact;
  if (!nonempty(entry.workflow) || entry.packId !== pack.packId || entry.candidateVersion !== pack.packVersion || entry.sourceChecksum !== checksum
    || !/^[a-f0-9]{40}$/.test(entry.sourceRevision ?? '') || !nonempty(artifact?.path)
    || !digest(artifact.sha256) || !digest(artifact.contentChecksum)) fail();
  let bytes, source;
  try {
    bytes = resolveEvidence(artifact.path);
    if (!bytes || hash(bytes) !== artifact.sha256) fail();
    source = JSON.parse(bytes);
  } catch { fail(); }
  if (source.packId !== entry.packId || packContentChecksum(source) !== artifact.contentChecksum) fail();
  if (entry.sourceChecksum !== artifact.contentChecksum &&
    !(entry.workflow === 'LANG-FIX-01' && entry.derivation === 'LANG-FIX-01-from-PACK-04')) fail();
  // A derived baseline is allowed only when its exact checksum and original
  // artifact were recorded together in the reviewed registry.
}

export function prepareRightsHistory(before, after, review, resolveEvidence, workflow = 'rights-revision') {
  const sourceChecksum = packContentChecksum(before);
  verifyBaselineIdentity(workflow, sourceChecksum, after, resolveEvidence);
  const records = validateReview(review, sourceChecksum, before, after, resolveEvidence);
  return { formatVersion: 1, intendedUse: 'public-distribution', workflow, sourceChecksum,
    baseline: { pack: globalThis.structuredClone(before) }, review, records };
}

// A baseline may be embedded or resolved from a separately pinned artifact.
// Its content checksum is recomputed before any historical record is trusted.
export function validatePublicRightsHistory(history, contentBytes, resolveEvidence) {
  if (!history || history.formatVersion !== 1 || history.intendedUse !== 'public-distribution'
    || history.contentSha256 !== hash(contentBytes) || !digest(history.sourceChecksum)
    || !Array.isArray(history.records)) fail();
  const pack = JSON.parse(contentBytes);
  if (history.baseline?.pack && (history.baseline.path || history.baseline.sha256)) fail();
  let baseline = history.baseline?.pack;
  if (!baseline && nonempty(history.baseline?.path) && digest(history.baseline?.sha256)) {
    let bytes;
    try { bytes = resolveEvidence(history.baseline.path); } catch { fail(); }
    if (!bytes || hash(bytes) !== history.baseline.sha256) fail();
    try { baseline = JSON.parse(bytes); } catch { fail(); }
  }
  if (!baseline || !Array.isArray(baseline.sources) || !Array.isArray(baseline.rightsRecords)
    || packContentChecksum(baseline) !== history.sourceChecksum) fail();
  verifyBaselineIdentity(history.workflow, history.sourceChecksum, pack, resolveEvidence);
  const contentOnly = value => {
    if (Array.isArray(value)) return value.map(contentOnly);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(Object.entries(value)
      .filter(([key]) => !['editorialReviewIds','editorialReviews','contentVersions','sources','rightsRecords'].includes(key))
      .map(([key, child]) => [key, contentOnly(child)]));
  };
  if (!equal(contentOnly(baseline), contentOnly(pack))) fail();
  const versionIdentity = versions => versions?.map(version => Object.fromEntries(
    Object.entries(version).filter(([key]) => key !== 'checksum')));
  if (!equal(versionIdentity(baseline.contentVersions ?? []), versionIdentity(pack.contentVersions ?? []))) fail();
  const rebuilt = validateReview(history.review, history.sourceChecksum, baseline, pack, resolveEvidence);
  if (!equal(rebuilt, history.records)) fail();
}

export function validatePublicCredits(credits, pack) {
  if (!credits || credits.packId !== pack.packId || credits.packVersion !== pack.packVersion
    || credits.contentChecksum !== packContentChecksum(pack) || !Array.isArray(credits.entries)
    || !credits.entries.length || !Array.isArray(credits.formatChanges)) throw new Error('Public credits invalid');
  const seen = new Set();
  const safeUrl = value => {
    if (value == null) return true;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password;
    } catch { return false; }
  };
  const fields = ['title','creator','publisher','license','attribution','sourceUrl','licenseUrl',
    'sourceIds','rightsRecordId','scopeNotice','permittedUses'];
  for (const entry of credits.entries) {
    if (!entry || Object.keys(entry).some(k => !fields.includes(k)) || !Array.isArray(entry.sourceIds)
      || entry.sourceIds.length !== 1 || !Array.isArray(entry.permittedUses)
      || !safeUrl(entry.sourceUrl) || !safeUrl(entry.licenseUrl))
      throw new Error('Public credits invalid');
    const source = pack.sources.find(s => s.id === entry.sourceIds[0]);
    const right = pack.rightsRecords.find(r => r.id === entry.rightsRecordId);
    const licenseUrl = right && /^https:\/\//.test(right.licenseOrConsent) ? right.licenseOrConsent : null;
    if (!source || !right || seen.has(right.id) || right.subjectType !== 'sourceRecord'
      || right.subjectId !== source.id || !source.rightsRecordIds.includes(right.id)
      || entry.title !== source.title || entry.creator !== source.creatorAttribution
      || entry.publisher !== (source.publisher ?? source.creatorAttribution)
      || entry.sourceUrl !== source.canonicalUrl || entry.license !== right.licenseOrConsent
      || entry.licenseUrl !== licenseUrl || entry.attribution !== right.attribution
      || entry.scopeNotice !== source.usageMode || !equal(entry.permittedUses, right.permittedUses))
      throw new Error('Public credits invalid');
    seen.add(right.id);
  }
  // One entry per rights record preserves distinct grants for the same source.
  // Asset credits require a separate representation before such packs can ship.
  if (pack.rightsRecords.some(r => r.subjectType !== 'sourceRecord' || !seen.has(r.id))
    || pack.sources.some(s => !s.rightsRecordIds.length || s.rightsRecordIds.some(id => !seen.has(id)))
    || credits.formatChanges.some(c => !Number.isSafeInteger(c.lesson) || !nonempty(c.from) || !nonempty(c.to)))
    throw new Error('Public credits invalid');
}
