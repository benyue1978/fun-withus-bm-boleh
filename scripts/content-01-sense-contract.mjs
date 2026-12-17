import { createHash } from 'node:crypto';

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const parse = bytes => JSON.parse(bytes.toString());
const check = (condition, message) => { if (!condition) throw new Error(message); };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nonempty = value => typeof value === 'string' && value.trim().length > 0;

// These pins identify the exact independently examined report and source map.
// A changed pack or report requires a new independent assessment and pin.
const reviewPin = 'aa9b7ee92ec308e164d908745404192b7a3bf5b81ef5ccd1c6faf43d4e149cdf';
const locatorPin = 'd612138adba74bcd740a92c582ccfd79b9b905d5cd5df92a6460558b17b1689c';
const revision = 'cae0aa32289fdee7e70189e4d5de47e925f544b9';
const recheckPin = 'fd3df9a2f708ea6d54c151d37774207962b5321f5f4e27970aa29e75acc973b3';
const findingIds = ['C01', 'C02', 'C03', 'C04', 'C05', 'C07', 'C08'];

/** Checks recorded agent decisions and coordinator dispositions for this draft only. */
export function checkContent01Senses({ packBytes, locatorBytes, reviewBytes, recheckBytes, authorHandoff, disposition }) {
  check(sha256(reviewBytes) === reviewPin, 'Independent review report pin mismatch');
  check(sha256(locatorBytes) === locatorPin, 'Source locator pin mismatch');
  const packHash = sha256(packBytes);
  const review = parse(reviewBytes);
  const pack = parse(packBytes);
  const locators = parse(locatorBytes);
  check(review.formatVersion === 1 && review.sourceRevision === revision && review.packSha256 === packHash,
    'Review does not bind these pack bytes and revision');
  check(review.reviewerRoleId === 'content-review' && nonempty(review.reviewerActorId)
    && nonempty(authorHandoff?.author?.actorId) && review.reviewerActorId !== authorHandoff.author.actorId
    && review.reviewerRunId === null && review.runIdAvailability === 'unavailable'
    && nonempty(review.scope), 'Independent reviewer identity or scope missing');
  check(Array.isArray(pack.targets) && pack.targets.length === 56 && Array.isArray(locators)
    && locators.length === 56 && Array.isArray(review.decisions) && review.decisions.length === 56,
    'Expected 56 targets, locators and decisions');
  const targets = new Map(pack.targets.map(target => [target.id, target]));
  const byForm = new Map(locators.map(locator => [locator.form, locator]));
  const sources = new Set(pack.sources.map(source => source.id));
  const decisions = new Set();
  check(targets.size === 56 && byForm.size === 56, 'Duplicate target or locator');
  for (const decision of review.decisions) {
    const target = targets.get(decision.targetId);
    const locator = byForm.get(decision.form);
    check(target && locator && !decisions.has(decision.targetId)
      && target.forms?.length === 1 && target.forms[0] === decision.form
      && target.glosses?.some(gloss => gloss.locale === 'en' && gloss.text === decision.gloss),
    'Target form or gloss mismatch: ' + decision.targetId);
    decisions.add(decision.targetId);
    const sourceId = locator.sourceId ?? 'talpco';
    const source = sourceId.startsWith('source-') ? sourceId : 'source-' + sourceId;
    const sourceLocator = locator.sentenceId ?? locator.locator;
    check(decision.sourceId === sourceId && decision.locator === sourceLocator
      && same(decision.components, locator.components ?? []) && sources.has(source),
    'Source locator mismatch: ' + decision.targetId);
    const evidence = pack.evidenceLinks?.find(link => link.id === decision.targetId + '-evidence');
    const expectedLocator = locator.sentenceId ? 'TALPCo Malay sentence ' + locator.sentenceId : locator.locator;
    check(evidence?.subjectType === 'target' && evidence.subjectId === decision.targetId
      && evidence.sourceId === source && evidence.locator === expectedLocator
      && target.evidenceLinkIds?.includes(evidence.id), 'Pack evidence mismatch: ' + decision.targetId);
    check(['lexical', 'contextual-inference', 'constructed'].includes(decision.decision)
      && nonempty(decision.reason), 'Missing scoped decision: ' + decision.targetId);
  }
  check(disposition?.packSha256 === packHash && disposition.reviewSha256 === reviewPin
    && Array.isArray(disposition.findings), 'Coordinator disposition does not bind review and pack');
  check(recheckBytes && sha256(recheckBytes) === recheckPin, 'Independent recheck report pin mismatch');
  const recheck = recheckBytes.toString().split('## Bounded internal draft dispositions')[1];
  check(nonempty(recheck) && recheck.includes(review.reviewerActorId)
    && recheck.includes(revision) && recheck.includes(packHash), 'Recheck scope mismatch');
  const seen = new Set();
  for (const finding of disposition.findings) {
    check(nonempty(finding.id) && !seen.has(finding.id) && ['S1', 'S2', 'S3'].includes(finding.severity)
      && (finding.disposition === 'verified' || (finding.severity === 'S3' && finding.disposition === 'deferred')),
    'Unresolved or invalid finding: ' + finding.id);
    check(findingIds.includes(finding.id) || finding.severity === 'S3',
      'Unbound blocking finding: ' + finding.id);
    if (findingIds.includes(finding.id)) {
      check(finding.severity === 'S2' && finding.disposition === 'verified'
        && finding.reviewerActorId === review.reviewerActorId && finding.fixRevision === revision
        && same(finding.evidenceReference, { path: 'content/public-drafts/content-01/pack.json', sha256: packHash })
        && same(finding.recheckReference, { path: 'artifacts/CONTENT-01/review.md', sha256: recheckPin })
        && recheck.includes('| ' + finding.id + ' | S2 | Verified'),
      'Missing bound independent recheck: ' + finding.id);
    }
    seen.add(finding.id);
  }
  check(findingIds.every(id => seen.has(id)), 'Missing historical finding disposition');
  check(disposition.findings.filter(finding => findingIds.includes(finding.id))
    .every(finding => finding.severity !== 'S3' && finding.disposition === 'verified'),
  'Historical blocking finding remains unresolved');
  return { targetCount: decisions.size, scope: review.scope,
    decisions: Object.fromEntries(['lexical', 'contextual-inference', 'constructed'].map(kind =>
      [kind, review.decisions.filter(decision => decision.decision === kind).length])) };
}
