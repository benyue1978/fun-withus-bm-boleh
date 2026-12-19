import test from 'node:test';
import assert from 'node:assert/strict';
import { reconcileResearch, researchExportDigest } from '../../tools/pilot-metrics/reconcile.mjs';
import { summarizePilot } from '../../tools/pilot-metrics/metrics-v2.mjs';

const at = (day, hour = '06') => '2027-02-' + day + 'T' + hour + ':00:00Z';
const zone = 'Asia/Kuala_Lumpur';
const expected = () => ({ candidateSha256: 'a'.repeat(64), consentVersion: 'pilot-v1',
  retentionDeadline: '2027-05-01T00:00:00Z', opportunityBindings: [
    { opportunityId: 'opportunity-a', reviewPromptId: 'prompt-a', targetId: 'target-a', scoringRevision: 'score-v1' },
    { opportunityId: 'opportunity-b', reviewPromptId: 'prompt-b', targetId: 'target-b', scoringRevision: 'score-v1' },
    { opportunityId: 'opportunity-c', reviewPromptId: 'prompt-c', targetId: 'target-c', scoringRevision: 'score-v1' },
  ] });
const primaryEnd = '2027-02-21T16:00:00.000Z'; // 23 Feb midnight MYT minus one day
const extendedEnd = '2027-03-09T16:00:00.000Z';
function fixture() {
  const event = (n, type, day, extra, sessionId = 's1') => ({
    eventId: 'e' + n, sessionId, type, occurredAt: at(day), timezone: zone,
    localDate: '2027-02-' + day, ...extra,
  });
  const file = { format: 'bm-boleh-research-events', formatVersion: '1.0.0', studyPseudonym: 'study-synthetic',
    consentVersion: 'pilot-v1', consentedAt: at('08'), exportedAt: at('20'),
    events: [
      event(1, 'session-start', '08', { startKind: 'initial' }),
      event(2, 'edition-start', '08', { editionId: 'lesson-a' }),
      event(3, 'edition-complete', '08', { editionId: 'lesson-a' }),
      event(4, 'spark-open', '08', { editionId: 'lesson-a' }),
      event(5, 'session-start', '10', { startKind: 'subsequent' }, 's2'),
      event(6, 'session-start', '12', { startKind: 'subsequent' }, 's3'),
      event(7, 'delayed-transfer', '12', { reviewPromptId: 'prompt-a', stage: 2, action: 'answered', outcome: 'acceptable' }, 's3'),
      event(8, 'delayed-transfer', '12', { reviewPromptId: 'prompt-b', stage: 2, action: 'offered' }, 's3'),
    ] };
  const ledger = { exportSha256: researchExportDigest(file), candidateSha256: expected().candidateSha256,
    consentTimezone: zone, primaryConsent: { at: at('08'), through: primaryEnd }, extendedConsent: null,
    coverage: { firstOpen: at('08'), through: at('20'), firstOpenConfirmed: true },
    firstLessonObservation: { startedAfterSeconds: 20, completedIndependently: true },
    coreTasks: [true, true, true, true, true],
    stage1Evidence: ['a', 'b', 'c'].map(k => ({ opportunityId: 'opportunity-' + k, targetId: 'target-' + k,
      scoringRevision: 'score-v1', correctAt: at('08'),
      timezone: zone, correctWithoutHint: true })) };
  return { file, ledger };
}
function run(file, ledger, exp = expected()) {
  ledger.exportSha256 = researchExportDigest(file);
  return reconcileResearch(file, ledger, exp);
}
test('reconciles bound opportunities including offered and unobserved', () => {
  const { file, ledger } = fixture();
  const { row } = run(file, ledger);
  const summary = summarizePilot([row]);
  assert.equal(summary.activation.rate, 1);
  assert.equal(summary.d7.rate, 1);
  assert.equal(summary.transfer.eligible, 3);
  assert.equal(summary.transfer.offered, 2);
  assert.equal(summary.transfer.unobserved, 1);
  assert.equal(summary.transfer.accuracy.rate, 1);
});
test('real exported extension must match the ledger and local boundaries', () => {
  const { file, ledger } = fixture();
  ledger.extendedConsent = { at: at('08'), through: extendedEnd };
  assert.throws(() => run(file, ledger), /INVALID/);
  file.extendedConsent = { consentedAt: at('08'), throughDay: 30 };
  assert.equal(run(file, ledger).row.coverageThrough, at('20'));
  for (const patch of [{ throughDay: 31 }, { consentedAt: at('09') }, { extra: true }]) {
    const original = file.extendedConsent;
    file.extendedConsent = { ...original, ...patch };
    assert.throws(() => run(file, ledger), /INVALID/);
    file.extendedConsent = original;
  }
  ledger.extendedConsent = null;
  assert.throws(() => run(file, ledger), /INVALID/);
});
test('rejects forged boundaries, expiry, unconfirmed first opens and end-exclusive events', () => {
  for (const mutate of [
    ({ ledger }) => { ledger.primaryConsent.through = at('20'); },
    ({ ledger }) => { ledger.coverage.firstOpenConfirmed = false; },
    ({ ledger }) => { ledger.coverage.firstOpen = at('09'); },
    ({ file }) => { file.exportedAt = expected().retentionDeadline; },
    ({ file }) => { file.exportedAt = '2027-02-22T00:00:00Z';
      file.events.push({ ...file.events.at(-1), eventId: 'e9', occurredAt: primaryEnd, localDate: '2027-02-22' }); },
  ]) {
    const f = fixture(); mutate(f);
    assert.throws(() => run(f.file, f.ledger), /INVALID/);
  }
  const { file, ledger } = fixture();
  const exp = expected(); exp.retentionDeadline = '2027-02-20T12:00:00Z';
  ledger.primaryConsent.through = exp.retentionDeadline;
  assert.equal(run(file, ledger, exp).row.coverageThrough, at('20'));
});
test('rejects ambiguous bindings and conflicting answers, collapses repeated offers', () => {
  const { file, ledger } = fixture();
  const exp = expected(); exp.opportunityBindings[1].reviewPromptId = 'prompt-a';
  assert.throws(() => run(file, ledger, exp), /INVALID/);
  file.events.push({ ...file.events[6], eventId: 'e9' });
  assert.equal(summarizePilot([run(file, ledger).row]).transfer.answered, 1);
  file.events.at(-1).outcome = 'incorrect';
  assert.throws(() => run(file, ledger), /INVALID/);
});
test('rejects stage-one evidence for a different target or scoring revision', () => {
  for (const patch of [{ targetId: 'other' }, { scoringRevision: 'score-v2' }]) {
    const { file, ledger } = fixture();
    Object.assign(ledger.stage1Evidence[0], patch);
    assert.throws(() => run(file, ledger), /INVALID/);
  }
});
test('does not infer stage-one correctness, coverage or late consent', () => {
  const { file, ledger } = fixture();
  ledger.stage1Evidence[0].correctWithoutHint = false;
  assert.equal(summarizePilot([run(file, ledger).row]).transfer.answered, 0);
  ledger.coverage = null; ledger.coreTasks = null; ledger.firstLessonObservation = null;
  assert.equal(summarizePilot([run(file, ledger).row]).activation.rate, null);
});
test('rejects altered exports, unknown fields, duplicate IDs and invalid chronology', () => {
  for (const mutate of [
    f => { f.events[1].eventId = f.events[0].eventId; },
    f => { f.events[1].sessionId = 'wrong'; },
    f => { f.events[2].occurredAt = at('07'); },
    f => { f.events[1].localDate = '2027-02-09'; },
    f => { f.events[0].notes = 'forbidden'; },
  ]) {
    const { file, ledger } = fixture(); mutate(file);
    assert.throws(() => run(file, ledger), /INVALID/);
  }
  const { file, ledger } = fixture(); file.exportedAt = at('19');
  assert.throws(() => reconcileResearch(file, ledger, expected()), /INVALID/);
});
test('collection windows follow local calendar days across DST', () => {
  const { file, ledger } = fixture();
  file.consentedAt = '2027-03-01T12:00:00Z';
  file.exportedAt = '2027-03-16T12:00:00Z';
  file.events = [];
  file.extendedConsent = { consentedAt: file.consentedAt, throughDay: 30 };
  ledger.consentTimezone = 'America/New_York';
  ledger.primaryConsent = { at: file.consentedAt, through: '2027-03-15T04:00:00Z' };
  ledger.extendedConsent = { at: file.consentedAt, through: '2027-03-31T04:00:00Z' };
  ledger.coverage = null;
  ledger.stage1Evidence = [];
  assert.equal(run(file, ledger).row.firstOpen, null);
  ledger.primaryConsent.through = '2027-03-15T05:00:00Z';
  assert.throws(() => run(file, ledger), /INVALID/);
});
test('only stage two contributes to delayed transfer accuracy', () => {
  const { file, ledger } = fixture();
  file.events.find(e => e.eventId === 'e7').stage = 3;
  const summary = summarizePilot([run(file, ledger).row]);
  assert.equal(summary.transfer.answered, 0);
  assert.equal(summary.transfer.unobserved, 2);
});

function v2Fixture() {
  const { file, ledger } = fixture();
  file.consentVersion = 'pilot-v2';
  file.extendedConsent = { consentedAt: file.consentedAt, policy: 'activation-plus-30-v1' };
  file.events = file.events.slice(0, 4);
  file.exportedAt = '2027-03-11T00:00:00Z';
  ledger.extendedConsent = { at: file.consentedAt, through: '2027-03-10T16:00:00Z' };
  ledger.coverage.through = '2027-03-10T16:00:00Z';
  return { file, ledger, exp: { ...expected(), consentVersion: 'pilot-v2' } };
}
test('v2 covers the entire activation-anchored day 30, including its exclusive end', () => {
  const { file, ledger, exp } = v2Fixture();
  file.events.push({ eventId: 'e9', sessionId: 's2', type: 'session-start',
    startKind: 'subsequent', occurredAt: '2027-03-10T00:00:00Z',
    timezone: zone, localDate: '2027-03-10' });
  const summary = summarizePilot([run(file, ledger, exp).row]);
  assert.equal(summary.d30.denominator, 1);
  assert.equal(summary.d30.numerator, 1);
  ledger.coverage.through = '2027-03-10T15:59:59Z';
  assert.equal(summarizePilot([run(file, ledger, exp).row]).d30.denominator, 0);
  ledger.extendedConsent.through = '2027-03-09T16:00:00Z';
  assert.throws(() => run(file, ledger, exp), /INVALID/);
});
test('v2 next-day activation shifts the cutoff and caps it at retention', () => {
  const { file, ledger, exp } = v2Fixture();
  file.events = file.events.slice(0, 2);
  file.events.push({ eventId: 'e9', sessionId: 's2', type: 'session-start',
    startKind: 'subsequent', occurredAt: '2027-02-09T05:00:00Z',
    timezone: zone, localDate: '2027-02-09' });
  for (const [i, type] of ['edition-complete', 'spark-open'].entries()) file.events.push({
    eventId: 'e' + (10 + i), sessionId: 's2', type, editionId: 'lesson-a',
    occurredAt: '2027-02-09T05:00:00Z', timezone: zone, localDate: '2027-02-09',
  });
  ledger.extendedConsent.through = '2027-03-11T16:00:00Z';
  file.exportedAt = '2027-03-12T00:00:00Z';
  ledger.coverage.through = '2027-03-11T16:00:00Z';
  assert.equal(summarizePilot([run(file, ledger, exp).row]).d30.denominator, 1);
  exp.retentionDeadline = '2027-03-11T12:00:00Z';
  file.exportedAt = '2027-03-11T10:00:00Z';
  ledger.extendedConsent.through = exp.retentionDeadline;
  ledger.coverage.through = file.exportedAt;
  assert.equal(summarizePilot([run(file, ledger, exp).row]).d30.denominator, 0);
});
test('v2 without eligible activation stays at primary cutoff', () => {
  const { file, ledger, exp } = v2Fixture();
  file.events = file.events.slice(0, 2);
  ledger.extendedConsent.through = primaryEnd;
  ledger.coverage.through = primaryEnd;
  file.exportedAt = '2027-02-22T00:00:00Z';
  assert.equal(summarizePilot([run(file, ledger, exp).row]).activation.numerator, 0);
  file.events.push({ eventId: 'e9', sessionId: 's2', type: 'session-start',
    startKind: 'subsequent', occurredAt: primaryEnd, timezone: zone, localDate: '2027-02-22' });
  assert.throws(() => run(file, ledger, exp), /INVALID/);
});
test('v2 rejects forged policy and unavailable first-open proof for extended cutoff', () => {
  const { file, ledger, exp } = v2Fixture();
  file.extendedConsent.policy = 'other';
  assert.throws(() => run(file, ledger, exp), /INVALID/);
  file.extendedConsent.policy = 'activation-plus-30-v1';
  ledger.coverage = null;
  assert.throws(() => run(file, ledger, exp), /INVALID/);
});
test('v2 uses activation local calendar date across DST', () => {
  const { file, ledger, exp } = v2Fixture();
  const tz = 'America/New_York';
  file.consentedAt = '2027-03-01T12:00:00Z';
  file.extendedConsent.consentedAt = file.consentedAt;
  file.exportedAt = '2027-04-03T00:00:00Z';
  file.events = file.events.slice(0, 2).map(e => ({ ...e, occurredAt: file.consentedAt,
    timezone: tz, localDate: '2027-03-01' }));
  file.events.push({ eventId: 'e9', sessionId: 's2', type: 'session-start', startKind: 'subsequent',
    occurredAt: '2027-03-02T06:00:00Z', timezone: tz, localDate: '2027-03-02' });
  for (const [i, type] of ['edition-complete', 'spark-open'].entries()) file.events.push({
    eventId: 'e' + (10 + i), sessionId: 's2', type, editionId: 'lesson-a',
    occurredAt: '2027-03-02T06:00:00Z', timezone: tz, localDate: '2027-03-02',
  });
  ledger.consentTimezone = tz;
  ledger.primaryConsent = { at: file.consentedAt, through: '2027-03-15T04:00:00Z' };
  ledger.extendedConsent = { at: file.consentedAt, through: '2027-04-02T04:00:00Z' };
  ledger.coverage = { firstOpen: file.consentedAt, through: '2027-04-02T04:00:00Z', firstOpenConfirmed: true };
  ledger.stage1Evidence = [];
  assert.equal(summarizePilot([run(file, ledger, exp).row]).d30.denominator, 1);
  ledger.extendedConsent.through = '2027-04-02T05:00:00Z';
  assert.throws(() => run(file, ledger, exp), /INVALID/);
});
test('pinned Havana rules govern consent boundaries and full day-30 metrics', () => {
  const { file, ledger, exp } = v2Fixture();
  const tz = 'America/Havana', consent = '2026-10-15T04:00:00Z';
  file.consentedAt = consent; file.extendedConsent.consentedAt = consent;
  file.exportedAt = '2026-11-16T00:00:00Z';
  file.events = file.events.map(e => ({ ...e, occurredAt: consent, timezone: tz, localDate: '2026-10-15' }));
  file.events.push({ eventId: 'e9', sessionId: 's2', type: 'session-start', startKind: 'subsequent',
    occurredAt: '2026-11-15T03:00:00Z', timezone: tz, localDate: '2026-11-14' });
  ledger.consentTimezone = tz;
  ledger.primaryConsent = { at: consent, through: '2026-10-29T04:00:00Z' };
  ledger.extendedConsent = { at: consent, through: '2026-11-15T04:00:00Z' };
  ledger.coverage = { firstOpen: consent, through: '2026-11-15T04:00:00Z', firstOpenConfirmed: true };
  ledger.stage1Evidence = [];
  const summary = summarizePilot([run(file, ledger, exp).row]);
  assert.equal(summary.d30.denominator, 1);
  assert.equal(summary.d30.numerator, 1);
  ledger.coverage.through = '2026-11-15T03:59:59Z';
  assert.equal(summarizePilot([run(file, ledger, exp).row]).d30.denominator, 0);
});
test('same-millisecond transitions must occur in runtime order', () => {
  const { file, ledger, exp } = v2Fixture();
  [file.events[2], file.events[3]] = [file.events[3], file.events[2]];
  assert.throws(() => run(file, ledger, exp), /INVALID/);
  ledger.extendedConsent.through = primaryEnd;
  ledger.coverage.through = primaryEnd;
  assert.equal(summarizePilot([run(file, ledger, exp).row]).activation.numerator, 0);
});
test('extension cannot rely on activation outside verified coverage', () => {
  const { file, ledger, exp } = v2Fixture();
  file.events[2].occurredAt = file.events[3].occurredAt = '2027-02-08T07:00:00Z';
  ledger.coverage.through = '2027-02-08T06:30:00Z';
  assert.throws(() => run(file, ledger, exp), /INVALID/);
});
