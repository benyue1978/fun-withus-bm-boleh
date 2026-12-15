import { describe, expect, it, vi } from "vitest";
import { ReviewSessionStore, localReviewProfile, matchesReviewModel, type ReviewSourceProjection } from "../src/learner/review-session";
import { effectiveReviewClock } from "../src/domain/review-scheduling";
import { validateReviewRecord, type ReviewHead, type ReviewRecord } from "../src/domain/review-progress";
import type { ProgressProfile } from "../src/domain/progress-transfer";
import type { LocalAction } from "../src/domain/progress";

const projection: ReviewSourceProjection = {
  contentVersionRef: { id: "version-1" },
  editions: [{ id: "edition-1", puzzleInstanceId: "puzzle-1" }],
  puzzles: [{ id: "puzzle-1", steps: [{ id: "step-1", targetId: "target-1" }] }],
  reviewPrompts: [{ id: "prompt-1", targetId: "target-1", introducedByEditionId: "edition-1", answerModel: "Selamat pagi" }],
};

function fixture() {
  let time = "2027-02-01T00:00:00.000Z";
  let profile: ProgressProfile | undefined;
  let head: ReviewHead | null = null;
  let fail = false;
  let sequence = 0;
  const writes: ReviewRecord[] = [];
  const repository = {
    readProfile: async () => profile,
    initializeProfile: async (p: ProgressProfile) => { profile = p; },
    recoverPendingActions: async (): Promise<LocalAction[]> => [],
    recoveryConflicts: () => [],
    retryAction: async () => ({ kind: "persisted", actionId: "unused" }),
    observeReviewClock: async () => {
      const clock = { version: "1.0.0" as const, algorithm: "review-v1" as const, nowUtc: time,
        lastObservedNowUtc: profile!.lastObservedNowUtc, profileTimezone: profile!.reviewTimezone,
        timezoneRulesVersion: "iana-2026f" };
      profile = { ...profile!, lastObservedNowUtc: effectiveReviewClock(clock).lastObservedNowUtc };
      return { ...clock, lastObservedNowUtc: profile.lastObservedNowUtc };
    },
    readReviewHeads: async () => head ? [head] : [],
    recordReview: vi.fn(async (action: { id: string; review: ReviewRecord }) => {
      writes.push(action.review);
      if (fail) { fail = false; return { kind: "memory-only-pending", actionId: action.id }; }
      if (head?.lastEventId !== action.id) head = validateReviewRecord(action.review, head);
      return { kind: "persisted", actionId: action.id };
    }),
  };
  const store = new ReviewSessionStore(repository as unknown as ConstructorParameters<typeof ReviewSessionStore>[0],
    () => time, () => "id-" + ++sequence);
  return { store, writes, setTime: (t: string) => { time = t; }, failNext: () => { fail = true; } };
}

describe("persisted review session", () => {
  it("uses a conservative normalized model comparison", () => {
    expect(matchesReviewModel("  SELAMAT   pagi. ", "Selamat pagi")).toBe(true);
    expect(matchesReviewModel("Selamat petang", "Selamat pagi")).toBe(false);
    expect(matchesReviewModel("...", "")).toBe(false);
  });

  it("schedules once and retries the same unconfirmed transition", async () => {
    const f = fixture();
    f.failNext();
    await expect(f.store.schedulePrimary(projection, "puzzle-1", "step-1")).rejects.toThrow();
    expect(f.store.hasPending()).toBe(true);
    await f.store.schedulePrimary(projection, "puzzle-1", "step-1");
    expect(f.writes[0]).toEqual(f.writes[1]);
    expect(f.store.hasPending()).toBe(false);
    await f.store.schedulePrimary(projection, "puzzle-1", "step-1");
    expect(f.writes).toHaveLength(2);
  });

  it("preserves defer and answers against the current head without storing response text", async () => {
    const f = fixture();
    await f.store.schedulePrimary(projection, "puzzle-1", "step-1");
    f.setTime("2027-02-01T21:00:00.000Z");
    const { heads } = await f.store.load();
    const schedule = heads[0].schedule;
    f.failNext();
    await expect(f.store.defer(schedule)).rejects.toThrow();
    await expect(f.store.answer(schedule, "Selamat pagi", "Selamat pagi")).rejects.toThrow();
    const deferred = await f.store.defer(schedule);
    expect(deferred.untilUtc).toBe("2027-02-02T12:00:00.000Z");
    await expect(f.store.answer(schedule, "Selamat pagi", "Selamat pagi")).rejects.toThrow("changed");
    f.setTime("2027-02-02T12:00:00.000Z");
    const updated = (await f.store.load()).heads[0].schedule;
    expect(await f.store.answer(updated, "Selamat pagi", "Selamat pagi")).toEqual({
      feedback: "Your reply matches the model. Selamat pagi",
    });
    expect(f.writes.every(r => r.profileId === localReviewProfile)).toBe(true);
    expect(JSON.stringify(f.writes)).not.toContain("Selamat pagi");
  });
});
