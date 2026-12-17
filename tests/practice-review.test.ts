// @vitest-environment node
import { describe, expect, it } from "vitest";
import Ajv2020 from "ajv/dist/2020";
import schema from "../src/domain/progress-export.v1.6.schema.json";
import oldSchema from "../src/domain/progress-export.v1.5.schema.json";
import { firstReviewSchedule, requeuePracticeError } from "../src/domain/review-scheduling";
import { replayReviewRecords, reviewRecord, validateReviewRecord } from "../src/domain/review-progress";
import { reviewClock, reviewFixture, reviewProfile } from "./review-progress-fixtures";
import { validateProgressFile } from "../src/domain/progress-transfer";
import { ReviewSessionStore, localReviewProfile } from "../src/learner/review-session";
import { compatibilityCases } from "./fixtures/fix02-compatibility";
import type { ReviewHead, ReviewRecord } from "../src/domain/review-progress";

describe("practice error review", () => {
  it("resets early to the next local day using the high-water clock and replays without reply text", () => {
    const records = reviewFixture();
    const head = replayReviewRecords(records, reviewProfile.id)[0];
    const clock = reviewClock("2026-01-04T20:00:00Z", "2026-01-05T02:00:00Z");
    const transition = requeuePracticeError({ clock, eventId: "practice-error-1", schedule: head.schedule,
      contentChecksum: "a".repeat(64), practicePromptId: "alternate-1" });
    expect(transition.schedule).toMatchObject({ stage: 1, dueAtUtc: "2026-01-05T21:00:00.000Z", deferUntilUtc: null });
    expect(transition.event).toMatchObject({ version: "2.0.0", kind: "practice-error", answer: "wrong" });
    const record = reviewRecord(clock, transition, head.lastEventId);
    expect(validateReviewRecord(record, head).schedule).toEqual(transition.schedule);
    expect(replayReviewRecords([record, ...records], reviewProfile.id)[0].lastEventId).toBe(record.id);
    expect(JSON.stringify(record)).not.toContain("reply");
    expect(() => validateReviewRecord({ ...record, event: { ...record.event, contentChecksum: "invalid" } }, head)).toThrow();
    expect(() => validateReviewRecord({ ...record, event: { ...record.event, extra: "private" } } as never, head)).toThrow();
  });
  it("round trips a practice error with its exact pinned checkpoint", () => {
    const file = structuredClone(compatibilityCases().at(-1)!.file);
    const session = file.puzzleSessions![0], version = session.state.ref.pack;
    const clock = reviewClock("2027-02-08T06:06:00Z");
    const first = firstReviewSchedule({ clock, eventId: "practice-first", scheduleId: "practice-schedule",
      profileId: file.profile.id, targetId: "practice-target", reviewPromptId: "practice-primary",
      promptContentVersionId: version.contentVersionId, editionOrdinal: 1 });
    const error = requeuePracticeError({ clock, eventId: "practice-error", schedule: first.schedule,
      contentChecksum: version.checksum, practicePromptId: "practice-alternate" });
    file.formatVersion = "1.6.0";
    file.profile.lastObservedNowUtc = clock.nowUtc;
    file.reviewRecords!.push(reviewRecord(clock, first, null), reviewRecord(clock, error, first.event.eventId));
    expect(new Ajv2020({ validateFormats: false }).compile(schema)(file)).toBe(true);
    expect(validateProgressFile(JSON.parse(JSON.stringify(file)))).toEqual(file);
    const stale = structuredClone(file);
    stale.reviewRecords!.at(-1)!.event = { ...error.event, contentChecksum: "b".repeat(64) };
    expect(() => validateProgressFile(stale)).toThrow();
    expect(() => validateProgressFile({ ...file, formatVersion: "1.5.0" })).toThrow();
  });
  it("retries the same error after an unconfirmed write and rejects stale content", async () => {
    const clock = reviewClock("2026-01-03T02:17:00Z");
    const first = firstReviewSchedule({ clock, eventId: "first", scheduleId: "schedule",
      profileId: localReviewProfile, targetId: "target-1", reviewPromptId: "primary",
      promptContentVersionId: "version-1", editionOrdinal: 1 });
    let head: ReviewHead = validateReviewRecord(reviewRecord(clock, first, null), null);
    const writes: ReviewRecord[] = [];
    let checksum = "a".repeat(64), fail = true, id = 0;
    const repository = {
      readProfile: async () => ({ id: localReviewProfile }),
      recoverPendingActions: async () => [], recoveryConflicts: () => [],
      observeReviewClock: async () => ({ ...clock, nowUtc: "2026-01-03T03:00:00Z" }),
      readReviewHeads: async () => [head],
      readPuzzleSessions: async () => [{ state: { ref: { pack: { contentVersionId: "version-1", checksum },
        puzzle: { id: "puzzle-1" } } } }],
      recordReview: async (action: { id: string; review: ReviewRecord }) => {
        writes.push(action.review);
        if (fail) { fail = false; return { kind: "memory-only-pending" }; }
        head = validateReviewRecord(action.review, head);
        return { kind: "persisted", actionId: action.id };
      },
    };
    const store = new ReviewSessionStore(repository as unknown as ConstructorParameters<typeof ReviewSessionStore>[0],
      () => clock.nowUtc, () => "event-" + ++id);
    const projection = { contentVersionRef: { id: "version-1", checksum },
      editions: [{ id: "edition-1", puzzleInstanceId: "puzzle-1" }],
      puzzles: [{ id: "puzzle-1", steps: [{ id: "step-1", targetId: "target-1" }] }],
      reviewPrompts: ["primary", "alternate"].map(id => ({ id, targetId: "target-1",
        introducedByEditionId: "edition-1", answerModel: "Synthetic" })) };
    await expect(store.practiceError(projection, "target-1", "alternate")).rejects.toThrow();
    expect(store.hasPending()).toBe(true);
    await store.practiceError(projection, "target-1", "alternate");
    expect(writes[0]).toEqual(writes[1]);
    expect(store.hasPending()).toBe(false);
    checksum = "b".repeat(64);
    await expect(store.practiceError(projection, "target-1", "alternate")).rejects.toThrow("version changed");
    await expect(store.practiceError({ ...projection, contentVersionRef: { ...projection.contentVersionRef, id: "stale" } },
      "target-1", "alternate")).rejects.toThrow("version changed");
  });
  it("uses a new export version and rejects a new event in historical files", () => {
    const records = reviewFixture(), head = replayReviewRecords(records, reviewProfile.id)[0];
    const clock = reviewClock("2026-01-05T02:00:00Z");
    const transition = requeuePracticeError({ clock, eventId: "practice-error-1", schedule: head.schedule,
      contentChecksum: "a".repeat(64), practicePromptId: "alternate-1" });
    const record = reviewRecord(clock, transition, head.lastEventId);
    const file = { format: "bm-boleh-progress-export", formatVersion: "1.6.0", exportedAt: clock.nowUtc,
      profile: { ...reviewProfile, lastObservedNowUtc: clock.nowUtc }, attempts: [], savedTargets: [],
      reviewRecords: [...records, record], puzzleSessions: [], editionOpens: [] };
    expect(new Ajv2020({ validateFormats: false }).compile(schema)(file)).toBe(true);
    expect(new Ajv2020({ validateFormats: false }).compile(oldSchema)({ ...file, formatVersion: "1.5.0" })).toBe(false);
    // A portable error must have a matching pinned puzzle checkpoint.
    expect(() => validateProgressFile(file)).toThrow();
    expect(() => validateProgressFile({ ...file, formatVersion: "1.5.0" })).toThrow();
  });
});
