import { createServer } from 'vite';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import process from 'node:process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const reportPath = path.join(root, 'artifacts/REV-01/expected-actual.json');
const my = 'Asia/Kuala_Lumpur', ny = 'America/New_York';
const clock = (nowUtc, profileTimezone = my, lastObservedNowUtc = nowUtc) => ({
  version: '1.0.0', algorithm: 'review-v1', nowUtc, lastObservedNowUtc,
  profileTimezone, timezoneRulesVersion: 'iana-2026f',
});
const schedule = (changes = {}) => ({
  version: '1.0.0', algorithm: 'review-v1', scheduleId: 's1', profileId: 'p',
  targetId: 'target-001', reviewPromptId: 'prompt-17', promptContentVersionId: 'v1',
  editionOrdinal: 2, scheduledAtUtc: '2026-01-03T02:17:00Z', stage: 1,
  dueAtUtc: '2026-01-03T21:00:00Z', deferUntilUtc: null, ...changes,
});
const iso = (day) => '2026-01-' + day + 'T21:00:00.000Z';

// Expected values are literal contract values from ARC-05, independent of the scheduler.
const answers = [
  ['R08', 1, '2026-01-03T21:10:00Z', 'correct', false, 2, iso('06')],
  ['R09', 2, '2026-01-06T21:10:00Z', 'correct', false, 3, iso('13')],
  ['R10', 3, '2026-01-13T21:10:00Z', 'correct', false, 3, iso('20')],
  ['R11-wrong', 3, '2026-01-06T21:10:00Z', 'wrong', false, 1, iso('07')],
  ['R11-hint', 3, '2026-01-06T21:10:00Z', 'correct', true, 1, iso('07')],
  ['R12', 1, '2026-01-05T01:00:00Z', 'correct', false, 2, iso('07')],
];
const deferrals = [
  ['R13', '2026-01-04T11:59:59Z', '2026-01-04T12:00:00.000Z'],
  ['R14', '2026-01-04T12:00:00Z', '2026-01-04T21:00:00.000Z'],
  ['R15', '2026-01-04T12:00:01Z', '2026-01-04T21:00:00.000Z'],
];

export async function runReviewVectors() {
  const server = await createServer({ root, configFile: false, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try {
    const engine = await server.ssrLoadModule('/src/domain/review-scheduling.ts');
    const calendar = await server.ssrLoadModule('/src/domain/calendar.ts');
    const attempts = await server.ssrLoadModule('/src/domain/runtime-puzzle-attempt.ts');
    const journey = await server.ssrLoadModule('/src/domain/daily-journey.ts');
    const projection = JSON.parse(readFileSync(path.join(root, 'artifacts/LANG-FIX-03-BUILD/candidate/projection.json')));
    const rows = [];
    const record = (id, input, expected, actual) => rows.push({ id, input, expected, actual,
      pass: JSON.stringify(expected) === JSON.stringify(actual) });
    const queue = (items, c) => engine.listDueReviews(items, c, 'p').map(x => x.targetId);
    const base = schedule();
    for (const [id, now, expected] of [
      ['R04', '2026-01-03T20:59:00Z', []],
      ['R04-second', '2026-01-03T20:59:59Z', []],
      ['R05', '2026-01-03T21:00:00Z', ['target-001']],
      ['R06', '2026-01-03T21:00:01Z', ['target-001']],
    ]) record(id, { now, schedule: base }, expected, queue([base], clock(now)));
    const firstInput = { clock: clock('2026-01-03T02:17:00Z'), eventId: 'e', scheduleId: 's',
      profileId: 'p', targetId: 'target-001', reviewPromptId: 'prompt-17', promptContentVersionId: 'v1', editionOrdinal: 2 };
    const first = engine.firstReviewSchedule(firstInput);
    record('R07', firstInput, [1, iso('03'), '2026-01-04'], [first.schedule.stage, first.schedule.dueAtUtc, first.event.wallTime.requestedLocalDate]);
    for (const [id, stage, now, answer, hintUsed, next, due] of answers) {
      const input = { clock: clock(now), eventId: 'e', schedule: schedule({ stage }), answer, hintUsed };
      const result = engine.answerReview(input);
      record(id, input, [next, due, null, 'v1'], [result.schedule.stage, result.schedule.dueAtUtc,
        result.schedule.deferUntilUtc, result.schedule.promptContentVersionId]);
    }
    for (const [id, now, until] of deferrals) {
      const input = { clock: clock(now), eventId: 'e', schedule: schedule({ stage: 3 }) };
      const result = engine.deferReview(input).schedule;
      record(id, input, [3, '2026-01-03T21:00:00Z', until, [], ['target-001']],
        [result.stage, result.dueAtUtc, result.deferUntilUtc,
          queue([result], clock(new Date(Date.parse(until) - 1000).toISOString())),
          queue([result], clock(until))]);
    }
    for (const [id, now, last, effective, backward] of [
      ['R16', '2026-01-03T12:00:00Z', '2026-01-03T21:00:00Z', '2026-01-03T21:00:00.000Z', true],
      ['R17', '2026-01-10T10:00:00Z', '2026-01-03T10:00:00Z', '2026-01-10T10:00:00.000Z', false],
    ]) {
      const input = clock(now, my, last), result = engine.effectiveReviewClock(input);
      record(id, { clock: input, schedule: base }, [effective, backward, ['target-001'], '2026-01-03T21:00:00Z'],
        [result.effectiveNowUtc, result.clockMovedBackward, queue([base], input), base.dueAtUtc]);
    }
    const changed = schedule({ dueAtUtc: '2026-01-04T21:00:00Z' });
    const changedClock = clock('2026-01-04T21:00:00Z', ny);
    const changedAnswer = engine.answerReview({ clock: changedClock, eventId: 'e', schedule: changed, answer: 'correct', hintUsed: false });
    const label = calendar.localDateTimeAt(changed.dueAtUtc, ny, 'iana-2026f');
    record('R18', { schedule: changed, clock: changedClock }, ['2026-01-04', '16:00:00.000', -300, '2026-01-07T10:00:00.000Z', 'v1'],
      [label.localDate, label.localTime, label.offsetMinutesEast, changedAnswer.schedule.dueAtUtc, changedAnswer.schedule.promptContentVersionId]);
    for (const [id, now, date, time, offset, due] of [
      ['R19', '2025-03-09T07:00:00Z', '2025-03-09', '03:00:00.000', -240, '2025-03-09T09:00:00.000Z'],
      ['R20', '2025-11-02T06:30:00Z', '2025-11-02', '01:30:00.000', -300, '2025-11-02T10:00:00.000Z'],
    ]) {
      const local = calendar.localDateTimeAt(now, ny, 'iana-2026f');
      const slot = calendar.resolveWallTime(date, '05:00', ny, 'iana-2026f');
      record(id, { now, zone: ny, requestedDate: date }, [date, time, offset, due],
        [local.localDate, local.localTime, local.offsetMinutesEast, slot.instantUtc]);
    }
    for (const [id, date, time, expected, resolution] of [
      ['R21', '2025-03-09', '02:30', '2025-03-09T07:00:00.000Z', 'gap-forward'],
      ['R22', '2025-11-02', '01:30', '2025-11-02T05:30:00.000Z', 'fold-earlier'],
    ]) {
      const result = calendar.resolveWallTime(date, time, ny, 'iana-2026f');
      record(id, { date, time, zone: ny }, [expected, resolution], [result.instantUtc, result.resolution]);
    }
    let unsupported;
    try { engine.effectiveReviewClock({ ...clock('2026-01-03T21:00:00Z'), timezoneRulesVersion: 'future' }); }
    catch (error) { unsupported = error.message; }
    record('R23', { rulesVersion: 'future', storedDueAt: base.dueAtUtc },
      ['unsupported-time-zone-rules-version', '2026-01-03T21:00:00Z'],
      [unsupported, base.dueAtUtc]);
    const items = [
      schedule({ scheduleId: 's20', targetId: 'target-020', editionOrdinal: 4 }),
      schedule({ scheduleId: 's18', targetId: 'target-018', editionOrdinal: 2 }),
      schedule({ scheduleId: 's03', targetId: 'target-003', editionOrdinal: 2 }),
    ];
    record('R24', { schedules: items, now: '2026-01-03T21:00:00Z' },
      ['target-003', 'target-018', 'target-020'], queue(items, clock('2026-01-03T21:00:00Z')));
    // Re-date the first 30 current editions to the ARC-05 R01/R25 calendar.
    const dated = { ...projection, editions: projection.editions.slice(0, 30).map((e, i) => ({ ...e,
      releaseLocalDate: '2026-01-' + String(i + 1).padStart(2, '0') })) };
    const empty = { profileId: 'p', attempts: [], sessions: [], opens: [], dueCount: 0 };
    for (const [id, now, ordinal] of [
      ['R01', '2026-01-02T15:59:59Z', 2], ['R02', '2026-01-02T16:00:00Z', 3],
      ['R03', '2026-01-02T16:00:01Z', 3],
    ]) {
      const actual = journey.deriveDailyJourney(dated, empty, now, now);
      record(id, { now, packTimezone: my, releaseLocalDate: '2026-01-03' }, ordinal, actual.current?.ordinal);
    }
    const complete = ordinals => {
      const progress = { ...empty, attempts: [], sessions: [], opens: [] };
      for (const ordinal of ordinals) {
        const edition = dated.editions[ordinal - 1];
        const puzzle = dated.puzzles.find(p => p.id === edition.puzzleInstanceId);
        progress.sessions.push({ profileId: 'p', state: { ref: { puzzle: { id: puzzle.id },
          pack: { contentVersionId: dated.contentVersionRef.id, checksum: dated.contentVersionRef.checksum } } } });
        for (const step of puzzle.steps) progress.attempts.push({ profileId: 'p', stepId: step.id,
          contentVersionId: dated.contentVersionRef.id, outcome: 'correct' });
        progress.opens.push({ profileId: 'p', editionId: edition.id, sparkId: edition.sparkId,
          contentVersionId: dated.contentVersionRef.id, packChecksum: dated.contentVersionRef.checksum });
      }
      return progress;
    };
    const all = Array.from({ length: 30 }, (_, i) => i + 1), end = '2026-01-29T16:00:00Z';
    for (const [id, ordinals, expected] of [
      ['R25', all.filter(n => n !== 17), [30, 17, false]],
      ['R26', all, [30, null, true]],
    ]) {
      const result = journey.deriveDailyJourney(dated, complete(ordinals), end, end);
      record(id, { packNow: end, completedOrdinals: ordinals, editionTimezone: my }, expected,
        [result.current?.ordinal, result.catchUp?.ordinal ?? null, result.packComplete]);
    }
    // A missing or mismatched snapshot cannot be resumed by the attempt engine.
    const manifest = JSON.parse(readFileSync(path.join(root, 'artifacts/LANG-FIX-03-BUILD/candidate/evaluator.json')));
    const puzzle = projection.puzzles[0];
    const context = attempts.openAttemptContext(manifest, projection, puzzle.id, puzzle.steps[0].id);
    assert.ok(context);
    const state = attempts.initialAttempt(context);
    const replacement = { ...context, ref: { ...context.ref, pack: { ...context.ref.pack, contentVersionId: 'v2' } } };
    record('snapshot-replacement', { prior: 'v1', replacement: 'v2' }, 'unavailable', attempts.resumeAttempt(replacement, state).kind);
    record('snapshot-withdrawn', { availableSnapshot: null }, 'unavailable', attempts.resumeAttempt(null, state).kind);
    return { format: 'bm-boleh-review-vectors', version: '1.0.0', rules: 'iana-2026f', rows,
      limits: ['Vectors cover the current scheduler and pinned attempt behavior only.'] };
  } finally { await server.close(); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = await runReviewVectors();
  const bytes = JSON.stringify(report, null, 2) + '\n';
  assert.ok(report.rows.every(row => row.pass), 'Review vector mismatch');
  if (process.argv.includes('--write')) writeFileSync(reportPath, bytes);
  else if (process.argv.includes('--check')) assert.equal(readFileSync(reportPath, 'utf8'), bytes, 'Report is stale');
  else process.stdout.write(bytes);
}
