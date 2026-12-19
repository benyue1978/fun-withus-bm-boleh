import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { summarizePilot } from './metrics.mjs';

const fail = () => { throw new TypeError('INVALID-RESEARCH-RECONCILIATION'); };
const shape = (v, required, optional = []) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)
    || required.some(k => !Object.hasOwn(v, k))
    || Object.keys(v).some(k => ![...required, ...optional].includes(k))) fail();
};
const id = v => typeof v === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(v);
const hash = v => typeof v === 'string' && /^[a-f0-9]{64}$/.test(v);
const instant = v => {
  if (typeof v !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(v)) fail();
  const n = Date.parse(v);
  if (!Number.isFinite(n) || new Date(n).toISOString() !== (v.includes('.') ? v : v.replace('Z', '.000Z'))) fail();
  return n;
};
function day(v, zone) {
  const n = instant(v);
  try {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(n);
    if (typeof zone !== 'string' || !zone) fail();
    return ['year', 'month', 'day'].map(k => p.find(x => x.type === k).value).join('-');
  } catch { return fail(); }
}
export const researchExportDigest = file => createHash('sha256').update(JSON.stringify(file)).digest('hex');

/** One export and one operator-verified ledger. No I/O. Candidate binding is an
 * operator attestation bound to the parsed export digest, not a claim in the export.
 * Coverage and stage-1 correctness/hint status must be independently verified.
 */
export function reconcileResearch(file, ledger, expected) {
  shape(expected, ['candidateSha256', 'consentVersion', 'retentionDeadline', 'opportunityBindings']);
  const retention = instant(expected.retentionDeadline);
  if (!Array.isArray(expected.opportunityBindings)) fail();
  if (!hash(expected.candidateSha256) || !id(expected.consentVersion)) fail();
  shape(file, ['format', 'formatVersion', 'studyPseudonym', 'consentVersion', 'consentedAt', 'exportedAt', 'events'], ['extendedConsent']);
  if (file.format !== 'bm-boleh-research-events' || file.formatVersion !== '1.0.0'
    || typeof file.studyPseudonym !== 'string' || !/^study-[a-z0-9-]{1,48}$/.test(file.studyPseudonym)
    || file.consentVersion !== expected.consentVersion || !Array.isArray(file.events)) fail();
  const consent = instant(file.consentedAt), exported = instant(file.exportedAt);
  if (exported < consent) fail();
  shape(ledger, ['exportSha256', 'candidateSha256', 'primaryConsent', 'extendedConsent', 'coverage',
    'firstLessonObservation', 'coreTasks', 'stage1Evidence', 'consentTimezone']);
  if (ledger.exportSha256 !== researchExportDigest(file) || ledger.candidateSha256 !== expected.candidateSha256) fail();
  // Runtime treats the consent date as day 1 and stops at local midnight
  // after day 14/30, capped by the approved retention deadline.
  const zone = ledger.consentTimezone;
  const consentDay = day(file.consentedAt, zone);
  const collectionEnd = days => {
    const target = new Date(Date.parse(consentDay + 'T00:00:00Z') + days * 86400000).toISOString().slice(0, 10);
    // Find the first instant of the target local date, including DST changes
    // at midnight. Reject skipped dates instead of silently choosing a date.
    const center = Date.parse(target + 'T00:00:00Z');
    let lo = center - 48 * 3600000, hi = center + 48 * 3600000;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (day(new Date(mid).toISOString(), zone) < target) lo = mid + 1;
      else hi = mid;
    }
    if (day(new Date(lo).toISOString(), zone) !== target) fail();
    return Math.min(lo, retention);
  };
  if (consent >= retention || exported >= retention) fail();
  function interval(v) {
    shape(v, ['at', 'through']);
    const a = instant(v.at), b = instant(v.through);
    if (a !== consent || b <= a) fail();
    return [a, b];
  }
  const [, primaryThrough] = interval(ledger.primaryConsent);
  if (primaryThrough !== collectionEnd(14)) fail();
  let extension = null;
  if (Object.hasOwn(file, 'extendedConsent')) {
    shape(file.extendedConsent, ['consentedAt', 'throughDay']);
    if (file.extendedConsent.throughDay !== 30 || instant(file.extendedConsent.consentedAt) !== consent
      || ledger.extendedConsent === null) fail();
    extension = interval(ledger.extendedConsent);
    if (extension[1] !== collectionEnd(30)) fail();
  } else if (ledger.extendedConsent !== null) fail();
  const authorizedThrough = extension?.[1] ?? primaryThrough;
  const base = ['eventId', 'sessionId', 'type', 'occurredAt', 'timezone', 'localDate'];
  const extras = {
    'session-start': ['startKind'], activation: [], 'edition-start': ['editionId'],
    'edition-complete': ['editionId'], 'spark-open': ['editionId'], hint: ['stepId', 'hintLevel'],
    save: ['targetId'], 'delayed-transfer': ['reviewPromptId', 'stage', 'action'],
  };
  const eventIds = new Set(), sessions = [], sessionIds = new Set();
  let current, previous = consent;
  for (const e of file.events) {
    if (!e || !Object.hasOwn(extras, e.type)) fail();
    const outcome = e.type === 'delayed-transfer' && e.action === 'answered' ? ['outcome'] : [];
    shape(e, [...base, ...extras[e.type], ...outcome]);
    if (!id(e.eventId) || !id(e.sessionId) || eventIds.has(e.eventId)) fail();
    eventIds.add(e.eventId);
    const at = instant(e.occurredAt);
    if (at < previous || at > exported || at >= authorizedThrough || e.timezone !== zone || day(e.occurredAt, e.timezone) !== e.localDate) fail();
    previous = at;
    if (e.type === 'session-start') {
      if (sessionIds.has(e.sessionId) || e.startKind !== (sessions.length ? 'subsequent' : 'initial')) fail();
      if (current && at - current.last < 1800000) fail();
      sessionIds.add(e.sessionId);
      current = { id: e.sessionId, kind: e.startKind, at: e.occurredAt, last: at };
      sessions.push(current);
    } else {
      if (!current || current.id !== e.sessionId) fail();
      current.last = at;
    }
    if (['edition-start', 'edition-complete', 'spark-open'].includes(e.type) && !id(e.editionId)) fail();
    if (e.type === 'hint' && (!id(e.stepId) || ![1, 2].includes(e.hintLevel))) fail();
    if (e.type === 'save' && !id(e.targetId)) fail();
    if (e.type === 'delayed-transfer' && (!id(e.reviewPromptId) || !Number.isSafeInteger(e.stage) || e.stage < 1
      || !['offered', 'answered', 'deferred', 'skipped'].includes(e.action)
      || (e.action === 'answered' && !['acceptable', 'incorrect'].includes(e.outcome)))) fail();
  }
  const observation = ledger.firstLessonObservation;
  if (observation !== null) {
    shape(observation, ['startedAfterSeconds', 'completedIndependently']);
    if (typeof observation.completedIndependently !== 'boolean'
      || (observation.startedAfterSeconds !== null && (!Number.isFinite(observation.startedAfterSeconds) || observation.startedAfterSeconds < 0))
      || (observation.startedAfterSeconds === null && observation.completedIndependently)) fail();
  }
  if (ledger.coreTasks !== null && (!Array.isArray(ledger.coreTasks) || ledger.coreTasks.length !== 5
    || ledger.coreTasks.some(x => typeof x !== 'boolean'))) fail();
  const bindings = new Map(), prompts = new Set();
  for (const b of expected.opportunityBindings) {
    shape(b, ['opportunityId', 'reviewPromptId', 'targetId', 'scoringRevision']);
    if (typeof b.opportunityId !== 'string' || !/^opportunity-[a-z0-9-]+$/.test(b.opportunityId)
      || !id(b.reviewPromptId) || !id(b.targetId) || !id(b.scoringRevision)
      || bindings.has(b.opportunityId) || prompts.has(b.reviewPromptId)) fail();
    bindings.set(b.opportunityId, b); prompts.add(b.reviewPromptId);
  }
  const evidence = new Map(), opportunities = new Set();
  if (!Array.isArray(ledger.stage1Evidence)) fail();
  for (const s of ledger.stage1Evidence) {
    shape(s, ['opportunityId', 'targetId', 'scoringRevision', 'correctAt', 'timezone', 'correctWithoutHint']);
    const binding = bindings.get(s.opportunityId);
    if (!binding || binding.targetId !== s.targetId || binding.scoringRevision !== s.scoringRevision || opportunities.has(s.opportunityId)
      || typeof s.correctWithoutHint !== 'boolean') fail();
    instant(s.correctAt); day(s.correctAt, s.timezone);
    opportunities.add(s.opportunityId);
    evidence.set(s.opportunityId, s);
  }

  let firstOpen = null, coverageThrough = null, firstEditionComplete = null, firstStoryOpen = null;
  let activationAt = null, activationZone = null;
  let outputSessions = [], transfers = [], excludedTransferEvents = 0;
  if (ledger.coverage !== null) {
    shape(ledger.coverage, ['firstOpen', 'through', 'firstOpenConfirmed']);
    if (ledger.coverage.firstOpenConfirmed !== true) fail();
    const first = instant(ledger.coverage.firstOpen), through = instant(ledger.coverage.through);
    if (first !== consent || through < first || through > exported || through > authorizedThrough
      || !sessions.length || instant(sessions[0].at) !== first) fail();
    firstOpen = ledger.coverage.firstOpen; coverageThrough = ledger.coverage.through;
    const covered = file.events.filter(e => instant(e.occurredAt) <= through);
    const start = covered.find(e => e.type === 'edition-start');
    const complete = start && covered.find(e => e.type === 'edition-complete' && e.editionId === start.editionId && instant(e.occurredAt) >= instant(start.occurredAt));
    const story = complete && covered.find(e => e.type === 'spark-open' && e.editionId === start.editionId && instant(e.occurredAt) >= instant(complete.occurredAt));
    firstEditionComplete = complete?.occurredAt ?? null;
    firstStoryOpen = story?.occurredAt ?? null;
    if (story && instant(story.occurredAt) - first <= 86400000) {
      activationAt = story.occurredAt; activationZone = story.timezone;
    }
    outputSessions = sessions.filter(s => instant(s.at) <= through).map(({ id, kind, at }) => ({ id: 'session-' + Buffer.from(id).toString('hex'), kind, at }));
    // Each frozen prompt maps to at most one opportunity. Repeated offers and
    // deferrals collapse to the latest status. The first answer is scored.
    const states = new Map();
    for (const e of covered.filter(e => e.type === 'delayed-transfer' && e.stage === 2)) {
      const binding = [...bindings.values()].find(b => b.reviewPromptId === e.reviewPromptId);
      if (!binding) { if (e.action !== 'offered') excludedTransferEvents++; continue; }
      const prior = states.get(binding.opportunityId);
      if (prior?.action === 'answered') {
        if (e.action === 'answered' && e.outcome !== prior.outcome) fail();
        continue;
      }
      states.set(binding.opportunityId, e);
    }
    for (const [opportunityId] of bindings) {
      const s = evidence.get(opportunityId), e = states.get(opportunityId);
      if (!s || !s.correctWithoutHint || instant(s.correctAt) < first
        || instant(s.correctAt) > through) { if (e && e.action !== 'offered') excludedTransferEvents++; continue; }
      const eligibleDay = Date.parse(day(through === first ? ledger.coverage.firstOpen : ledger.coverage.through, s.timezone))
        - Date.parse(day(s.correctAt, s.timezone));
      if (eligibleDay / 86400000 < 3) { if (e && e.action !== 'offered') excludedTransferEvents++; continue; }
      const actionAt = e?.occurredAt ?? ledger.coverage.through;
      const days = (Date.parse(day(actionAt, s.timezone)) - Date.parse(day(s.correctAt, s.timezone))) / 86400000;
      if (days < 3 || instant(actionAt) < instant(s.correctAt)) fail();
      const action = e?.action ?? 'unobserved';
      transfers.push({ id: opportunityId, stage1CorrectAt: s.correctAt, timezone: s.timezone, actionAt, action,
        ...(action === 'answered' ? { outcome: e.outcome } : {}) });
    }
  } else {
    excludedTransferEvents = file.events.filter(e => e.type === 'delayed-transfer' && e.stage === 2 && e.action !== 'offered').length;
  }
  const row = { code: file.studyPseudonym, firstLessonObservation: observation, coreTasks: ledger.coreTasks,
    firstOpen, coverageThrough, firstEditionComplete, firstStoryOpen, activationAt, activationZone,
    sessions: outputSessions, transfers };
  summarizePilot([row]); // Assert compatibility and reject duplicate normalized IDs.
  return { row, excludedTransferEvents };
}
