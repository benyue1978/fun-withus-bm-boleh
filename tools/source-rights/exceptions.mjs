import { createHash } from 'node:crypto';

export const exceptionSha256 = 'c8bccb2c75d020dfed73174919dd582745186b8e0bf8355a87c5f8ed231005f9';
export const packFileSha256 = '2198ea5ded29040efb809015e73b541fea950df1a621964fec32f3cd08cb0a4e';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

/** Validate the exception against the immutable historical candidate. This
 * record documents uncertainty and never grants permission to publish. */
export function validateRightsExceptions(packBytes, exceptionBytes) {
  const fail = code => { throw new Error('RIGHTS-01 ' + code); };
  if (sha256(packBytes) !== packFileSha256 || sha256(exceptionBytes) !== exceptionSha256) fail('STALE-PIN');
  const pack = JSON.parse(packBytes);
  const ledger = JSON.parse(exceptionBytes);
  const version = pack.contentVersions.find(v => v.entityType === 'pack');
  if (ledger.formatVersion !== 1 || ledger.packChecksum !== version?.checksum
    || !Array.isArray(ledger.entries) || ledger.entries.length !== 1) fail('PACK');
  const ids = new Set();
  for (const entry of ledger.entries) {
    if (ids.has(entry.sourceId) || entry.disposition !== 'unverified-lookup-only') fail('DISPOSITION');
    ids.add(entry.sourceId);
    const source = pack.sources.find(s => s.id === entry.sourceId);
    const rights = pack.rightsRecords.find(r => r.id === entry.rightsRecordId);
    if (!source || !rights || !source.rightsRecordIds.includes(rights.id)
      || rights.subjectId !== source.id || rights.licenseOrConsent !== entry.recordedLicense) fail('SOURCE');
    const links = pack.evidenceLinks.filter(e => e.sourceId === source.id).map(e => e.id).sort();
    if (!Array.isArray(entry.evidenceLinkIds) || JSON.stringify([...entry.evidenceLinkIds].sort()) !== JSON.stringify(links))
      fail('EVIDENCE-COVERAGE');
    if (!entry.evidence?.length || !entry.corroboration?.url?.startsWith('https://')
      || !entry.corroboration?.license?.startsWith('https://')) fail('REFERENCES');
  }
  return { packChecksum: ledger.packChecksum, exceptions: ledger.entries.length, publicClearance: false };
}
