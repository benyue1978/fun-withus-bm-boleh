import { readFileSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const fields = ['approvalReference', 'candidateManifestSha256', 'protocolVersion', 'consentVersion',
  'purpose', 'recipient', 'retentionDeadline', 'supportContact', 'withdrawalContact'];

/** Validate an owner-supplied plan. No participant fields are accepted. */
export function validatePlan(plan, candidateSha, now = Date.now()) {
  if (!plan || typeof plan !== 'object' || Array.isArray(plan)
    || Object.keys(plan).length !== fields.length || !fields.every(k => Object.hasOwn(plan, k)))
    throw new Error('Study plan must contain exactly the documented fields');
  for (const key of fields) {
    const value = plan[key];
    if (typeof value !== 'string' || !value.trim() || value !== value.trim()
      || value.length > 500 || Array.from(value).some(c => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127))
      throw new Error('Invalid study plan field: ' + key);
    if (/^(?:todo|tbd|placeholder|unknown|none|n\/a)$/i.test(value))
      throw new Error('Unresolved study plan field: ' + key);
  }
  if (!/^[a-f0-9]{64}$/.test(candidateSha ?? '') || plan.candidateManifestSha256 !== candidateSha)
    throw new Error('Study plan candidate manifest mismatch');
  if (!['pilot-v1', 'pilot-v2'].includes(plan.consentVersion)) throw new Error('Unsupported consent version');
  const deadline = plan.retentionDeadline;
  const parsed = Date.parse(deadline);
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(deadline)
    || !Number.isFinite(parsed) || new Date(parsed).toISOString() !==
      (deadline.includes('.') ? deadline : deadline.replace('Z', '.000Z')) || parsed <= now)
    throw new Error('Study plan retention deadline must be a future UTC instant');

  return Object.freeze({ ...plan });
}

export function readExternalPlan(file, root, candidateSha) {
  if (!path.isAbsolute(file)) throw new Error('Study plan path must be absolute');
  const actual = realpathSync(file);
  const repo = realpathSync(root);
  if (actual === repo || actual.startsWith(repo + path.sep)) throw new Error('Study plan must be outside the repository');
  return validatePlan(JSON.parse(readFileSync(actual, 'utf8')), candidateSha);
}

/** The restricted approval reference must never be bundled into the client.
 * The digest is a binding value only and does not establish approval.
 */
export function clientStudyPlan(plan) {
  if (!plan) return null;
  return Object.freeze({ ...plan, approvalReference: createHash('sha256').update(plan.approvalReference).digest('hex') });
}
