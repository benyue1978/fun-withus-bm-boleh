import { describe, expect, it } from "vitest";
import { localDateTimeAt, TIME_ZONE_RULES_VERSION as rules } from "../src/domain/calendar";
import {
  answerReview, deferReview, effectiveReviewClock, firstReviewSchedule, listDueReviews,
  type ReviewClockV1, type ReviewScheduleV1,
} from "../src/domain/review-scheduling";

const my = "Asia/Kuala_Lumpur";
const ny = "America/New_York";
const clock = (nowUtc: string, lastObservedNowUtc = nowUtc, profileTimezone = my): ReviewClockV1 => ({
  version: "1.0.0", algorithm: "review-v1", nowUtc, lastObservedNowUtc, profileTimezone, timezoneRulesVersion: rules,
});
const schedule = (overrides: Partial<ReviewScheduleV1> = {}): ReviewScheduleV1 => ({
  version: "1.0.0", algorithm: "review-v1", scheduleId: "schedule-1", profileId: "profile-1",
  targetId: "target-001", reviewPromptId: "prompt-1", promptContentVersionId: "prompt-version-1",
  editionOrdinal: 2, scheduledAtUtc: "2026-01-03T02:17:00Z", stage: 1,
  dueAtUtc: "2026-01-03T21:00:00Z", deferUntilUtc: null, ...overrides,
});
const answer = (now: string, prior: ReviewScheduleV1, correct: "correct" | "wrong" = "correct", hintUsed = false) =>
  answerReview({ clock: clock(now), eventId: "event-answer", schedule: prior, answer: correct, hintUsed });

describe("review-v1 independent ARC-05 vectors", () => {
  it("records the answered prompt and the next prompt on advancement or reset", () => {
    const input = { clock: clock("2026-01-03T21:10:00Z"), eventId: "answer", schedule: schedule(),
      answer: "correct" as const, hintUsed: false, nextReviewPromptId: "prompt-2" };
    const result = answerReview(input);
    expect(result.schedule.reviewPromptId).toBe("prompt-2");
    expect(result.event).toMatchObject({ reviewPromptId: "prompt-1", nextReviewPromptId: "prompt-2" });
    for (const reset of [{ answer: "wrong" as const }, { hintUsed: true }]) {
      const result = answerReview({ ...input, ...reset, schedule: schedule({ stage: 2, reviewPromptId: "alternate" }),
        nextReviewPromptId: "prompt-1" });
      expect(result.schedule).toMatchObject({ stage: 1, reviewPromptId: "prompt-1" });
      expect(result.event).toMatchObject({ reviewPromptId: "alternate", nextReviewPromptId: "prompt-1" });
    }
    expect(() => answerReview({ ...input, nextReviewPromptId: "" })).toThrow("invalid-review-id");
    expect(() => answerReview({ ...input, answer: "wrong", nextReviewPromptId: "prompt-2" }))
      .toThrow("review-prompt-reset-requires-later-stage");
    const unchanged = answerReview({ ...input, nextReviewPromptId: "prompt-1" });
    expect(unchanged.event).not.toHaveProperty("nextReviewPromptId");
  });
  it("R04–R06: includes the exact due boundary", () => {
    const item = schedule();
    expect(listDueReviews([item], clock("2026-01-03T20:59:59Z"), "profile-1")).toEqual([]);
    expect(listDueReviews([item], clock("2026-01-03T21:00:00Z"), "profile-1")).toEqual([item]);
    expect(listDueReviews([item], clock("2026-01-03T21:00:01Z"), "profile-1")).toEqual([item]);
  });

  it("R07: first schedule uses the next local date at 05:00", () => {
    const result = firstReviewSchedule({ clock: clock("2026-01-03T02:17:00Z"), eventId: "event-first",
      scheduleId: "schedule-1", profileId: "profile-1", targetId: "target-001", reviewPromptId: "prompt-1",
      promptContentVersionId: "prompt-version-1", editionOrdinal: 2 });
    expect(result.schedule).toMatchObject({ stage: 1, dueAtUtc: "2026-01-03T21:00:00.000Z", deferUntilUtc: null });
    expect(result.event).toMatchObject({ kind: "scheduled", inputStage: null, localDate: "2026-01-03",
      occurredAtUtc: "2026-01-03T02:17:00.000Z", timezoneRulesVersion: rules,
      wallTime: { requestedLocalDate: "2026-01-04", requestedLocalTime: "05:00:00.000", resolution: "exact" } });
  });

  it.each([
    ["R08", 1, "2026-01-03T21:10:00Z", "correct", false, 2, "2026-01-06T21:00:00.000Z"],
    ["R09", 2, "2026-01-06T21:10:00Z", "correct", false, 3, "2026-01-13T21:00:00.000Z"],
    ["R10", 3, "2026-01-13T21:10:00Z", "correct", false, 3, "2026-01-20T21:00:00.000Z"],
    ["R11 wrong", 3, "2026-01-06T21:10:00Z", "wrong", false, 1, "2026-01-07T21:00:00.000Z"],
    ["R11 hinted", 3, "2026-01-06T21:10:00Z", "correct", true, 1, "2026-01-07T21:00:00.000Z"],
    ["R12 late", 1, "2026-01-05T01:00:00Z", "correct", false, 2, "2026-01-07T21:00:00.000Z"],
  ] as const)("%s: computes from the answer's local date", (_id, stage, now, outcome, hinted, next, due) => {
    const prior = schedule({ stage });
    const copy = { ...prior };
    const result = answer(now, prior, outcome, hinted);
    expect(result.schedule).toMatchObject({ stage: next, dueAtUtc: due, deferUntilUtc: null,
      promptContentVersionId: "prompt-version-1", scheduledAtUtc: prior.scheduledAtUtc });
    expect(result.event).toMatchObject({ kind: "answered", inputStage: stage, answer: outcome, hintUsed: hinted,
      resultingStage: next, dueAtUtc: due, promptContentVersionId: "prompt-version-1" });
    expect(prior).toEqual(copy);
  });

  it.each([
    ["R13", "2026-01-04T11:59:59Z", "2026-01-04T12:00:00.000Z"],
    ["R14", "2026-01-04T12:00:00Z", "2026-01-04T21:00:00.000Z"],
    ["R15", "2026-01-04T12:00:01Z", "2026-01-04T21:00:00.000Z"],
  ])("%s: defer preserves original deadline and stage", (_id, now, until) => {
    const prior = schedule({ stage: 3 });
    const result = deferReview({ clock: clock(now), eventId: "event-defer", schedule: prior });
    expect(result.schedule).toEqual({ ...prior, deferUntilUtc: until });
    expect(result.event).toMatchObject({ kind: "deferred", inputStage: 3, resultingStage: 3,
      answer: null, hintUsed: null, dueAtUtc: prior.dueAtUtc, deferUntilUtc: until });
    expect(listDueReviews([result.schedule], clock(until), "profile-1")).toHaveLength(1);
    const before = new Date(Date.parse(until) - 1000).toISOString();
    expect(listDueReviews([result.schedule], clock(before), "profile-1")).toHaveLength(0);
  });

  it("R16–R17: rollback cannot hide due work and forward jumps do not rewrite it", () => {
    const prior = schedule();
    const backwards = clock("2026-01-03T12:00:00Z", "2026-01-03T21:00:00Z");
    expect(effectiveReviewClock(backwards)).toEqual({ version: "1.0.0",
      effectiveNowUtc: "2026-01-03T21:00:00.000Z", lastObservedNowUtc: "2026-01-03T21:00:00.000Z", clockMovedBackward: true });
    expect(listDueReviews([prior], backwards, "profile-1")).toEqual([prior]);
    const forward = clock("2026-01-10T10:00:00Z", "2026-01-03T10:00:00Z");
    expect(effectiveReviewClock(forward).effectiveNowUtc).toBe("2026-01-10T10:00:00.000Z");
    expect(listDueReviews([prior], forward, "profile-1")).toEqual([prior]);
    expect(prior.dueAtUtc).toBe("2026-01-03T21:00:00Z");
  });

  it("anchors new slots to the high-water clock after rollback and retains observed event time", () => {
    const rolledBack = clock("2026-01-03T12:00:00Z", "2026-01-05T13:00:00Z");
    const prior = schedule();
    const first = firstReviewSchedule({ clock: rolledBack, eventId: "e-first", scheduleId: "s",
      profileId: "p", targetId: "t", reviewPromptId: "r", promptContentVersionId: "v", editionOrdinal: 1 });
    expect(first.schedule.dueAtUtc).toBe("2026-01-05T21:00:00.000Z");
    expect(first.schedule.scheduledAtUtc).toBe("2026-01-03T12:00:00.000Z");
    const answered = answerReview({ clock: rolledBack, eventId: "e-answer", schedule: prior,
      answer: "correct", hintUsed: false });
    expect(answered.schedule.dueAtUtc).toBe("2026-01-07T21:00:00.000Z");
    const deferred = deferReview({ clock: rolledBack, eventId: "e-defer", schedule: prior });
    expect(deferred.schedule.deferUntilUtc).toBe("2026-01-05T21:00:00.000Z");
    for (const result of [first, answered, deferred]) {
      expect(result.event).toMatchObject({ occurredAtUtc: "2026-01-03T12:00:00.000Z",
        effectiveNowUtc: "2026-01-05T13:00:00.000Z", localDate: "2026-01-03" });
      expect(listDueReviews([result.schedule], rolledBack, result.schedule.profileId)).toHaveLength(0);
    }
  });

  it("R18: changing the profile zone preserves the stored instant and prompt", () => {
    const prior = schedule({ dueAtUtc: "2026-01-04T21:00:00Z" });
    const changed = clock("2026-01-04T21:00:00Z", undefined, ny);
    expect(listDueReviews([prior], changed, "profile-1")).toEqual([prior]);
    expect(localDateTimeAt(prior.dueAtUtc, ny, rules)).toMatchObject({
      localDate: "2026-01-04", localTime: "16:00:00.000", offsetMinutesEast: -300,
    });
    const next = answerReview({ clock: changed, eventId: "event-ny", schedule: prior, answer: "correct", hintUsed: false });
    expect(next.schedule).toMatchObject({ dueAtUtc: "2026-01-07T10:00:00.000Z", promptContentVersionId: "prompt-version-1" });
    expect(next.event).toMatchObject({ profileTimezone: ny, localDate: "2026-01-04", timezoneRulesVersion: rules });
  });

  it("R24: equal deadlines sort by edition ordinal and ASCII target ID", () => {
    const items = [
      schedule({ scheduleId: "s20", targetId: "target-020", editionOrdinal: 4, dueAtUtc: "2026-01-04T21:00:00Z" }),
      schedule({ scheduleId: "s18", targetId: "target-018", editionOrdinal: 2, dueAtUtc: "2026-01-04T21:00:00Z" }),
      schedule({ scheduleId: "s03", targetId: "target-003", editionOrdinal: 2, dueAtUtc: "2026-01-04T21:00:00Z" }),
    ];
    expect(listDueReviews(items, clock("2026-01-04T21:00:00Z"), "profile-1").map((x) => x.targetId))
      .toEqual(["target-003", "target-018", "target-020"]);
    expect(items.map((x) => x.targetId)).toEqual(["target-020", "target-018", "target-003"]);
  });

  it("uses calendar dates across DST and preserves pinned content", () => {
    const result = firstReviewSchedule({ clock: clock("2025-03-08T15:00:00Z", undefined, ny),
      eventId: "e", scheduleId: "s", profileId: "p", targetId: "t", reviewPromptId: "r",
      promptContentVersionId: "v1", editionOrdinal: 1 });
    expect(result.schedule.dueAtUtc).toBe("2025-03-09T09:00:00.000Z");
    expect(result.event.wallTime).toMatchObject({ requestedLocalDate: "2025-03-09", timeZone: ny, rulesVersion: rules });
  });

  it("rejects invalid clocks, versions, duplicate active schedules and premature actions", () => {
    const prior = schedule();
    expect(() => effectiveReviewClock({ ...clock("2026-01-03T21:00:00Z"), timezoneRulesVersion: "unknown" })).toThrow("unsupported-time-zone-rules-version");
    expect(() => effectiveReviewClock({ ...clock("2026-01-03T21:00:00Z"), nowUtc: "2026-02-30T00:00:00Z" })).toThrow("invalid-utc-instant");
    expect(() => effectiveReviewClock({ ...clock("2026-01-03T21:00:00Z"), algorithm: "other" as "review-v1" })).toThrow("unsupported-review-version");
    expect(() => answer("2026-01-03T20:59:59Z", prior)).toThrow("review-not-due");
    expect(() => deferReview({ clock: clock("2026-01-03T20:59:59Z"), eventId: "e", schedule: prior })).toThrow("review-not-due");
    expect(() => listDueReviews([prior, { ...prior, scheduleId: "other" }], clock("2026-01-03T21:00:00Z"), "profile-1")).toThrow("duplicate-active-review");
    expect(() => listDueReviews([prior], clock("2026-01-03T21:00:00Z"), "other")).toThrow("review-profile-mismatch");
  });
});
