import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { createHash } from 'node:crypto';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const nonempty = s => typeof s === 'string' && s.trim().length > 0;
const digest = s => typeof s === 'string' && /^[a-f0-9]{64}$/.test(s);
const fail = () => { throw new Error('Public rights provenance invalid'); };
const equal = (a, b) => canonicalChecksum(a) === canonicalChecksum(b);
const without = (record, fields) => Object.fromEntries(Object.entries(record).filter(([key]) => !fields.includes(key)));

// The reviewer supplies this record from actual evidence. Its assertions require
// independent verification by the release owner.
function validateReview(review, sourceChecksum, before, after, resolveEvidence) {
  if (!review || review.formatVersion !== 1 || review.sourceChecksum !== sourceChecksum
    || review.intendedUse !== 'public-distribution' || !nonempty(review.reviewer?.id)
    || review.reviewer.role !== 'rights-reviewer' || review.reviewer.qualification !== 'qualified-rights-reviewer'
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

export function prepareRightsHistory(before, after, review, resolveEvidence) {
  const sourceChecksum = packContentChecksum(before);
  const records = validateReview(review, sourceChecksum, before, after, resolveEvidence);
  return { formatVersion: 1, intendedUse: 'public-distribution', sourceChecksum, review, records };
}

// Bind the history to the exact serialized candidate bytes and check the
// current records again at the public gate.
export function validatePublicRightsHistory(history, contentBytes, resolveEvidence) {
  if (!history || history.formatVersion !== 1 || history.intendedUse !== 'public-distribution'
    || history.contentSha256 !== hash(contentBytes) || !digest(history.sourceChecksum)
    || !Array.isArray(history.records)) fail();
  const pack = JSON.parse(contentBytes);
  const seen = new Set();
  for (const item of history.records) {
    const key = item.kind + ':' + item.id;
    const actual = item.kind === 'rightsRecord' ? pack.rightsRecords.find(r => r.id === item.id)
      : item.kind === 'sourceRecord' ? pack.sources.find(r => r.id === item.id) : null;
    if (!actual || seen.has(key) || !equal(actual, item.after) || item.before?.id !== item.id) fail();
    seen.add(key);
  }
  const old = { rightsRecords: pack.rightsRecords.map(r => history.records.find(h => h.kind === 'rightsRecord' && h.id === r.id)?.before),
    sources: pack.sources.map(s => history.records.find(h => h.kind === 'sourceRecord' && h.id === s.id)?.before ?? s) };
  if (old.rightsRecords.some(r => !r) || pack.sources.some(s => !seen.has('sourceRecord:' + s.id))) fail();
  // sourceChecksum identifies the complete historical pack at authoring time.
  if (history.review?.sourceChecksum !== history.sourceChecksum) fail();
  const rebuilt = validateReview(history.review, history.sourceChecksum, old, pack, resolveEvidence);
  if (!equal(rebuilt, history.records)) fail();
}

// Resolve only repository-local, redacted evidence files. The release owner
// remains responsible for independently verifying the grant and reviewer.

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
  for (const entry of credits.entries) {
    if (!['title','creator','publisher','license','attribution'].every(k => nonempty(entry[k]))
      || !safeUrl(entry.sourceUrl) || !safeUrl(entry.licenseUrl) || !Array.isArray(entry.sourceIds))
      throw new Error('Public credits invalid');
    if (entry.corroboration && (!nonempty(entry.corroboration.title) || !nonempty(entry.corroboration.license)
      || !safeUrl(entry.corroboration.url) || !safeUrl(entry.corroboration.licenseUrl)))
      throw new Error('Public credits invalid');
    for (const id of entry.sourceIds) {
      const source = pack.sources.find(s => s.id === id);
      if (!source || seen.has(id) || source.title !== entry.title || source.creatorAttribution !== entry.creator)
        throw new Error('Public credits invalid');
      seen.add(id);
    }
  }
  if (pack.sources.some(s => !seen.has(s.id)) || credits.formatChanges.some(c =>
    !Number.isSafeInteger(c.lesson) || !nonempty(c.from) || !nonempty(c.to))) throw new Error('Public credits invalid');
}
