import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { isRightsReviewerQualification, prepareRightsHistory, validatePublicRightsHistory } from './rights-provenance.mjs';
import { publicCredits } from './candidate-public-assets.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const legacyPath = 'artifacts/LANG-FIX-03-BUILD/candidate/credits.json';
const legacyHash = 'df91a8f55813c1775be0d91b62aa151e342dc836bb727728d237582349726826';
const fail = () => { throw new Error('Rights handoff inputs invalid'); };

// Inputs and decisions are supplied by the operator. This function never grants
// rights or creates approval records. Resolve evidence from the reviewed checkout.
export function buildRightsHandoff({ contentBytes, review, displayEntries, displayApproval, resolveEvidence }) {
  if (!Buffer.isBuffer(contentBytes) || typeof resolveEvidence !== 'function' || !Array.isArray(displayEntries)) fail();
  const read = file => {
    const bytes = resolveEvidence(file);
    if (!Buffer.isBuffer(bytes)) fail();
    return bytes;
  };
  const registry = JSON.parse(read('content/rights-lineages.json'));
  const matches = registry.lineages.filter(entry => entry.workflow === 'RIGHTS-HANDOFF-01');
  if (matches.length !== 1) fail();
  const baselineBytes = read(matches[0].baselineArtifact.path);
  if (hash(baselineBytes) !== matches[0].baselineArtifact.sha256) fail();
  const before = JSON.parse(baselineBytes), pack = JSON.parse(contentBytes);
  const legacyBytes = read(legacyPath);
  if (hash(legacyBytes) !== legacyHash) fail();
  const legacy = JSON.parse(legacyBytes);
  if (legacy.formatVersion !== 1 || legacy.packId !== before.packId || legacy.packVersion !== before.packVersion
    || legacy.contentChecksum !== packContentChecksum(before) || !Array.isArray(legacy.formatChanges)) fail();
  const checksum = packContentChecksum(pack);
  const displaySubject = { formatVersion: 2, packId: pack.packId, packVersion: pack.packVersion,
    contentChecksum: checksum, entries: displayEntries, formatChanges: legacy.formatChanges };
  if (!displayApproval || displayApproval.formatVersion !== 1 || displayApproval.decision !== 'approved'
    || displayApproval.reviewer?.role !== 'rights-reviewer' || !isRightsReviewerQualification(displayApproval.reviewer?.qualification)
    || typeof displayApproval.reviewer?.id !== 'string' || !displayApproval.reviewer.id.trim()
    || displayApproval.subjectSha256 !== canonicalChecksum(displaySubject)
    || typeof displayApproval.evidenceReference !== 'string' || !displayApproval.evidenceReference.trim()
    || hash(read(displayApproval.evidenceReference)) !== displayApproval.evidenceSha256) fail();
  const credits = { ...displaySubject, displayReview: { status: 'reviewed', reference: displayApproval.evidenceReference } };
  const learnerCredits = publicCredits(credits, pack, checksum);
  const history = { ...prepareRightsHistory(before, pack, review, resolveEvidence, 'RIGHTS-HANDOFF-01'),
    contentSha256: hash(contentBytes) };
  validatePublicRightsHistory(history, contentBytes, resolveEvidence);
  return { credits, learnerCredits, history };
}
