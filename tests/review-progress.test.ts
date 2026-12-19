// @vitest-environment node
import { describe, expect, it } from "vitest";
import Ajv2020 from "ajv/dist/2020";
import schema from "../src/domain/progress-export.v1.6.schema.json";
import { replayReviewRecords, reviewRecord, validateReviewRecord } from "../src/domain/review-progress";
import { answerReview, firstReviewSchedule } from "../src/domain/review-scheduling";
import { ProgressFileError, validateProgressFile } from "../src/domain/progress-transfer";
import { reviewClock, reviewFixture, reviewProfile } from "./review-progress-fixtures";

describe("portable review history", () => {
  it("replays a changed prompt while retaining the answered prompt in the event", () => {
    const first = reviewFixture()[0];
    const clock = reviewClock(first.schedule.dueAtUtc);
    const transition = answerReview({ clock, eventId: "next-event", schedule: first.schedule,
      answer: "correct", hintUsed: false, nextReviewPromptId: "next-prompt" });
    const next = reviewRecord(clock, transition, first.id);
    expect(next.event).toMatchObject({ reviewPromptId: first.schedule.reviewPromptId, nextReviewPromptId: "next-prompt" });
    expect(replayReviewRecords([next, first], reviewProfile.id)[0].schedule.reviewPromptId).toBe("next-prompt");
    const file = { format: "bm-boleh-progress-export", formatVersion: "1.6.0", exportedAt: clock.nowUtc,
      profile: { ...reviewProfile, lastObservedNowUtc: clock.nowUtc }, attempts: [], savedTargets: [],
      reviewRecords: [first, next], puzzleSessions: [], editionOpens: [] };
    expect(new Ajv2020({ validateFormats: false }).compile(schema)(file)).toBe(true);
    expect(() => validateReviewRecord({ ...next, event: { ...next.event, nextReviewPromptId: "tampered" } },
      validateReviewRecord(first, null))).toThrow("invalid-review-record");
    const resetClock = reviewClock(next.schedule.dueAtUtc);
    const reset = reviewRecord(resetClock, answerReview({ clock: resetClock, eventId: "reset-event",
      schedule: next.schedule, answer: "wrong", hintUsed: false, nextReviewPromptId: first.schedule.reviewPromptId }), next.id);
    expect(reset.event).toMatchObject({ reviewPromptId: "next-prompt", nextReviewPromptId: first.schedule.reviewPromptId });
    expect(replayReviewRecords([reset, next, first], reviewProfile.id)[0].schedule)
      .toMatchObject({ stage: 1, reviewPromptId: first.schedule.reviewPromptId });
  });
  it("replays the engine independent of input order and validates its JSON schema", () => {
    const records = reviewFixture();
    const heads = replayReviewRecords([...records].reverse(), reviewProfile.id);
    expect(heads).toHaveLength(1);
    expect(heads[0]).toMatchObject({ lastEventId: "review-event-3", schedule: { stage: 2, deferUntilUtc: null } });
    const file = { format: "bm-boleh-progress-export", formatVersion: "1.6.0", exportedAt: "2026-01-05T00:00:00Z",
      profile: { ...reviewProfile, lastObservedNowUtc: records[2].event.effectiveNowUtc }, attempts: [], savedTargets: [], reviewRecords: records, puzzleSessions: [], editionOpens: [] };
    expect(new Ajv2020({ validateFormats: false }).compile(schema)(file)).toBe(true);
    expect(validateProgressFile(file)).toEqual(file);
  });

  it("rejects tampering, unknown fields, forks, missing parents, and profile mismatches", () => {
    const records = reviewFixture();
    const head = validateReviewRecord(records[0], null);
    const tampered = structuredClone(records[1]);
    tampered.schedule.stage = 3;
    expect(() => validateReviewRecord(tampered, head)).toThrow("invalid-review-record");
    for (const invalid of [
      [records[1]], [records[0], records[0]], [records[0], records[2]],
      [records[0], records[1], { ...records[1], id: "fork" }],
      [{ ...records[0], privateNotes: "unexpected" }],
      [{ ...records[0], clock: { ...records[0].clock, extra: true } }],
    ]) expect(() => replayReviewRecords(invalid, reviewProfile.id)).toThrow();
    expect(() => replayReviewRecords(records, "other-profile")).toThrow();
    expect(() => validateProgressFile({ format: "bm-boleh-progress-export", formatVersion: "1.6.0",
      exportedAt: "2026-01-05T00:00:00Z", profile: reviewProfile, attempts: [], savedTargets: [],
      reviewRecords: [tampered], puzzleSessions: [], editionOpens: [] })).toThrow(ProgressFileError);
  });
  it("rejects a valid history from a different profile timezone", () => {
    const clock = { ...reviewClock("2026-01-03T02:17:00Z"), profileTimezone: "America/New_York" };
    const transition = firstReviewSchedule({ clock, eventId: "ny-event", scheduleId: "ny-schedule",
      profileId: reviewProfile.id, targetId: "target-ny", reviewPromptId: "prompt-ny",
      promptContentVersionId: "version-ny", editionOrdinal: 1 });
    const file = { format: "bm-boleh-progress-export", formatVersion: "1.6.0", exportedAt: clock.nowUtc,
      profile: reviewProfile, attempts: [], savedTargets: [], reviewRecords: [reviewRecord(clock, transition, null)], puzzleSessions: [], editionOpens: [] };
    expect(() => validateProgressFile(file)).toThrow(ProgressFileError);
  });

});
