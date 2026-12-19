import { describe, expect, it, vi } from "vitest";
import { ReviewSessionStore, localReviewProfile, matchesReviewModel, type ReviewSourceProjection } from "../src/learner/review-session";
import { effectiveReviewClock } from "../src/domain/review-scheduling";
import { validateReviewRecord, type ReviewHead, type ReviewRecord } from "../src/domain/review-progress";
import type { ProgressProfile } from "../src/domain/progress-transfer";
import type { LocalAction } from "../src/domain/progress";
import { readFileSync } from "node:fs";
import { initialAttempt, openAttemptContext, transitionAttempt } from "../src/domain/puzzle-attempt";
import { puzzleSessionId, type PuzzleSession } from "../src/domain/puzzle-progress";

const projection: ReviewSourceProjection = {
  contentVersionRef: { id: "version-1" },
  editions: [{ id: "edition-1", puzzleInstanceId: "puzzle-1" }],
  puzzles: [{ id: "puzzle-1", steps: [{ id: "step-1", targetId: "target-1", prompt: "Greet someone." }] }],
  reviewPrompts: [{ id: "prompt-1", targetId: "target-1", introducedByEditionId: "edition-1", answerModel: "Selamat pagi", transferContext: "Greet someone." }],
};

function fixture() {
  let time = "2027-02-01T00:00:00.000Z";
  let profile: ProgressProfile | undefined;
  let head: ReviewHead | null = null;
  let fail = false;
  let sequence = 0;
  const writes: ReviewRecord[] = [];
  const references: (string | undefined)[] = [];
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
    recordReview: vi.fn(async (action: { id: string; review: ReviewRecord; puzzleSessionId?: string }) => {
      writes.push(action.review);
      references.push(action.puzzleSessionId);
      if (fail) { fail = false; return { kind: "memory-only-pending", actionId: action.id }; }
      if (head?.lastEventId !== action.id) head = validateReviewRecord(action.review, head);
      return { kind: "persisted", actionId: action.id };
    }),
  };
  const store = new ReviewSessionStore(repository as unknown as ConstructorParameters<typeof ReviewSessionStore>[0],
    () => time, () => "id-" + ++sequence);
  return { store, writes, references, commitElsewhere: () => { head = validateReviewRecord(writes.at(-1)!, head); }, setTime: (t: string) => { time = t; }, failNext: () => { fail = true; } };
}

describe("persisted review session", () => {
  it("rotates after success and restores the baseline after a failed transfer", async () => {
    const f = fixture();
    const twoContexts = { ...projection, reviewPrompts: [...projection.reviewPrompts,
      { ...projection.reviewPrompts[0], id: "prompt-2", transferContext: "Greet a visitor.", answerModel: "Selamat petang" }] };
    await f.store.schedulePrimary(twoContexts, "puzzle-1", "step-1");
    let schedule = (await f.store.load()).heads[0].schedule;
    f.setTime(schedule.dueAtUtc);
    await f.store.answer(schedule, "Selamat pagi", "Selamat pagi", undefined, twoContexts);
    expect(f.writes.at(-1)!.event).toMatchObject({ reviewPromptId: "prompt-1", nextReviewPromptId: "prompt-2" });
    schedule = (await f.store.load()).heads[0].schedule;
    expect(schedule).toMatchObject({ stage: 2, reviewPromptId: "prompt-2" });
    f.setTime(schedule.dueAtUtc);
    await f.store.answer(schedule, "wrong", "Selamat petang", "wrong", twoContexts);
    expect(f.writes.at(-1)!.event).toMatchObject({ reviewPromptId: "prompt-2", nextReviewPromptId: "prompt-1" });
    schedule = (await f.store.load()).heads[0].schedule;
    expect(schedule).toMatchObject({ stage: 1, reviewPromptId: "prompt-1" });
    f.setTime(schedule.dueAtUtc);
    await f.store.answer(schedule, "Selamat pagi", "Selamat pagi", undefined, twoContexts);
    expect((await f.store.load()).heads[0].schedule).toMatchObject({ stage: 2, reviewPromptId: "prompt-2" });
  });

  it("does not advance a review with no distinct verified context", async () => {
    const f = fixture();
    await f.store.schedulePrimary(projection, "puzzle-1", "step-1");
    const schedule = (await f.store.load()).heads[0].schedule;
    f.setTime(schedule.dueAtUtc);
    await expect(f.store.answer(schedule, "Selamat pagi", "Selamat pagi", undefined, projection)).rejects.toThrow("different review context");
    expect(f.writes).toHaveLength(1);
  });

  it("uses a conservative normalized model comparison", () => {
    expect(matchesReviewModel("  SELAMAT   pagi. ", "Selamat pagi")).toBe(true);
    expect(matchesReviewModel("Selamat petang", "Selamat pagi")).toBe(false);
    expect(matchesReviewModel("...", "")).toBe(false);
  });

  it("selects a stable primary among multiple transfer contexts", async () => {
    const second = { ...projection.reviewPrompts[0], id: "prompt-2", answerModel: "Second context" };
    for (const prompts of [[second, ...projection.reviewPrompts], [...projection.reviewPrompts, second]]) {
      const f = fixture();
      await f.store.schedulePrimary({ ...projection, reviewPrompts: prompts }, "puzzle-1", "step-1");
      expect(f.writes[0].schedule.reviewPromptId).toBe("prompt-1");
    }
    const f = fixture();
    await expect(f.store.schedulePrimary({ ...projection, reviewPrompts: [second, second] }, "puzzle-1", "step-1")).rejects.toThrow();
    await expect(f.store.schedulePrimary({ ...projection, reviewPrompts: [] }, "puzzle-1", "step-1")).rejects.toThrow();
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

  it("recovers the first schedule using the accepted checkpoint's original effective day", async () => {
    const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
    const projection = read("public/content/offline-example-v1.json") as ReviewSourceProjection;
    const manifest = read("content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json");
    const context = openAttemptContext(manifest, projection, "edition-01-puzzle", "edition-01-step-1")!;
    const draft = transitionAttempt(context, initialAttempt(context), { kind: "edit",
      draft: { kind: "situation-register-choice", optionId: "edition-01-step-1-option-a" } }).state;
    const accepted = transitionAttempt(context, draft, { kind: "submit", id: "attempt-right",
      submittedAtUtc: "2027-02-01T15:59:00.000Z" }).state;
    const source: PuzzleSession = { id: puzzleSessionId(localReviewProfile, accepted.ref), profileId: localReviewProfile,
      revision: 1, scheduleAnchorUtc: "2027-02-01T16:01:00.000Z", state: accepted };
    const f = fixture();
    f.setTime("2027-02-05T00:00:00.000Z");
    f.failNext();
    await expect(f.store.schedulePrimary(projection, "edition-01-puzzle", "edition-01-step-1", source)).rejects.toThrow();
    await f.store.schedulePrimary(projection, "edition-01-puzzle", "edition-01-step-1", source);
    expect(f.references).toEqual([source.id, source.id]);
    expect(f.writes[0]).toEqual(f.writes[1]);
    expect(f.writes[1].event.occurredAtUtc).toBe("2027-02-01T15:59:00.000Z");
    expect(f.writes[1].event.effectiveNowUtc).toBe("2027-02-01T16:01:00.000Z");
    expect(f.writes[1].schedule.dueAtUtc).toBe("2027-02-02T21:00:00.000Z");
  });
});

it("does not confirm a later schedule by replaying an earlier pending answer", async () => {
  const f = fixture();
  await f.store.schedulePrimary(projection, "puzzle-1", "step-1");
  f.setTime("2027-02-01T21:00:00.000Z");
  const schedule = (await f.store.load()).heads[0].schedule;
  f.failNext();
  await expect(f.store.answer(schedule, "Selamat pagi", "Selamat pagi")).rejects.toThrow();
  await expect(f.store.answer({ ...schedule, stage: 2 }, "Selamat pagi", "Selamat pagi")).rejects.toThrow();
  await f.store.answer(schedule, "Selamat pagi", "Selamat pagi");
  expect(f.writes.at(-1)).toEqual(f.writes.at(-2));
});

it("clears a stale pending answer when another tab advances the head", async () => {
  const f = fixture();
  await f.store.schedulePrimary(projection, "puzzle-1", "step-1");
  f.setTime("2027-02-01T21:00:00.000Z");
  const schedule = (await f.store.load()).heads[0].schedule;
  f.failNext();
  await expect(f.store.answer(schedule, "Selamat pagi", "Selamat pagi")).rejects.toThrow();
  f.commitElsewhere();
  const advanced = (await f.store.load()).heads[0].schedule;
  await expect(f.store.answer(advanced, "Selamat pagi", "Selamat pagi")).rejects.toThrow("changed");
  expect(f.store.hasPending()).toBe(false);
});
