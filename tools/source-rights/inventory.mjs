import { createHash } from 'node:crypto';
import { URL } from 'node:url';

export const packSha256 = '2198ea5ded29040efb809015e73b541fea950df1a621964fec32f3cd08cb0a4e';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const fail = code => { throw new Error('RIGHTS-02 ' + code); };

/** Inventory recorded source grants and policy evidence. This is not a rights
 * clearance decision and never changes the historical candidate. */
export function sourceInventory(packBytes, observations) {
  if (sha256(packBytes) !== packSha256) fail('STALE-PACK');
  const pack = JSON.parse(packBytes);
  const version = pack.contentVersions.find(v => v.entityType === 'pack');
  if (observations.formatVersion !== 1 || observations.packChecksum !== version?.checksum
    || !Array.isArray(observations.observations)) fail('VERSION');
  const observed = new Map();
  for (const item of observations.observations) {
    if (!Array.isArray(item.sourceIds) || !item.sourceIds.length || !item.observation
      || !['primary-pdf', 'primary-page', 'indexed-primary-pdf', 'jurisdiction-policy'].includes(item.method)
      || new URL(item.evidenceUrl).protocol !== 'https:') fail('OBSERVATION');
    for (const id of item.sourceIds) {
      const source = pack.sources.find(s => s.id === id);
      if (!source || source.canonicalUrl !== item.recordedUrl || observed.has(id)) fail('SOURCE-BINDING');
      observed.set(id, item);
    }
  }
  const entries = pack.sources.map(source => {
    if (source.rightsRecordIds.length !== 1) fail('RIGHTS-COUNT');
    const right = pack.rightsRecords.find(r => r.id === source.rightsRecordIds[0]);
    if (!right || right.subjectId !== source.id || right.subjectType !== 'sourceRecord') fail('RIGHTS-BINDING');
    const url = new URL(source.canonicalUrl);
    const observation = observed.get(source.id);
    let method, evidenceUrl, scope;
    if (observation) {
      ({ method, evidenceUrl, observation: scope } = observation);
    } else if (url.hostname === 'www.wikidata.org' && right.licenseOrConsent.includes('/publicdomain/zero/')) {
      method = 'policy-reference'; evidenceUrl = 'https://www.wikidata.org/wiki/Wikidata:Licensing';
      scope = 'Structured data only. Page text and third-party material are outside this policy.';
    } else if (url.hostname === 'en.wiktionary.org' && right.licenseOrConsent.includes('/by-sa/')) {
      method = 'policy-reference'; evidenceUrl = 'https://en.wiktionary.org/wiki/Wiktionary:Copyrights';
      scope = 'Dictionary text is subject to the applicable Wiktionary terms and attribution.';
    } else if (source.canonicalUrl.startsWith('https://github.com/matbahasa/TALPCo/')
      && source.canonicalUrl.includes('eb4746249830e2c0a8b192a464a74616da3e0453')
      && right.licenseOrConsent.includes('/by/4.0/')) {
      method = 'policy-reference'; evidenceUrl = 'https://github.com/matbahasa/TALPCo/tree/eb4746249830e2c0a8b192a464a74616da3e0453';
      scope = 'Repository states CC BY 4.0 for TALPCo. Confirm any separate third-party rights.';
    } else {
      method = 'unresolved'; evidenceUrl = null; scope = 'No source-specific grant evidence recorded.';
    }
    return { sourceId: source.id, rightsRecordId: right.id, recordedLicense: right.licenseOrConsent,
      method, evidenceUrl, scope };
  });
  const counts = {};
  for (const entry of entries) counts[entry.method] = (counts[entry.method] ?? 0) + 1;
  return { formatVersion: 1, packChecksum: version.checksum, packSha256, publicClearance: false, counts, entries };
}
