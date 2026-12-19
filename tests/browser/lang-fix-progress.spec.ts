import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { applyLangFix } from "../../scripts/lang-fix-01.mjs";
import { openAttemptContext, initialAttempt, transitionAttempt } from "../../src/domain/runtime-puzzle-attempt";
import { puzzleSessionId } from "../../src/domain/puzzle-progress";
import { firstReviewSchedule } from "../../src/domain/review-scheduling";
import { reviewRecord } from "../../src/domain/review-progress";
import { reviewClock } from "../review-progress-fixtures";
import type {} from "./progress-harness";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const base = "artifacts/PACK-04/candidate/";
const old = read(base + "learnerProjection.json");
const oldManifest = read(base + "evaluationManifest.json");
const corrected = applyLangFix(read(base + "pack.json"), old, read(base + "wordChallenges.json"), read("content/overrides/lang-fix-01.json"));
const profileId = "local-profile", time = "2026-01-03T02:17:00.000Z";

test("imported 1.3.0 progress resumes and its due review persists against 1.3.1", async ({ page }) => {
  const ctx = openAttemptContext(oldManifest, old, "l01-puzzle", "l01-step-1")!;
  const edited = transitionAttempt(ctx, initialAttempt(ctx), { kind: "edit",
    draft: { kind: "situation-register-choice", optionId: "l01-step-1-option-a" } }).state;
  const state = transitionAttempt(ctx, edited, { kind: "submit", id: "old-attempt", submittedAtUtc: time }).state;
  expect(state.phase).toBe("accepted");
  const session = { id: puzzleSessionId(profileId, ctx.ref), profileId, revision: 1, scheduleAnchorUtc: time, state };
  const targetId = old.puzzles[0].steps[0].targetId;
  const prompt = old.reviewPrompts.find((p: { targetId: string; introducedByEditionId: string }) =>
    p.targetId === targetId && p.introducedByEditionId === "l01");
  const clock = reviewClock(time);
  const transition = firstReviewSchedule({ clock, eventId: "old-review", scheduleId: "old-schedule", profileId,
    targetId, reviewPromptId: prompt.id, promptContentVersionId: ctx.ref.pack.contentVersionId, editionOrdinal: 1 });
  const file = { format: "bm-boleh-progress-export", formatVersion: "1.6.0", exportedAt: time,
    profile: { id: profileId, reviewTimezone: clock.profileTimezone, createdAt: time, lastObservedNowUtc: time },
    attempts: [{ id: "old-attempt", profileId, stepId: ctx.ref.stepId, contentVersionId: ctx.ref.pack.contentVersionId,
      answerVariantId: "l01-step-1-option-a", outcome: "correct", answeredAt: time,
      snapshot: { prompt: "Synthetic", options: [], feedback: "Synthetic" } }],
    savedTargets: [], puzzleSessions: [session], editionOpens: [], reviewRecords: [reviewRecord(clock, transition, null)] };
  const projection = corrected.projection;
  const ref = openAttemptContext(corrected.evaluationManifest, projection, "l01-puzzle", "l01-step-1")!.ref;
  const steps = projection.puzzles[0].steps.map((s: { id: string }) => s.id);
  const reviewProjection = { contentVersionRef: projection.contentVersionRef,
    editions: projection.editions.filter((e: { id: string }) => e.id === "l01"), reviewPrompts: [prompt] };
  const practiceProjection = { ...reviewProjection,
    puzzles: projection.puzzles.filter((p: { id: string }) => p.id === "l01-puzzle"),
    reviewPrompts: projection.reviewPrompts.filter((p: { targetId: string }) => p.targetId === targetId) };
  const alternate = practiceProjection.reviewPrompts.find((p: { id: string }) => p.id !== prompt.id).id as string;
  await page.goto((process.env.LANG_FIX_TEST_BASE ?? "http://127.0.0.1:4174") + "/tests/browser/progress-harness.html");
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async ({ file, ref, steps, reviewProjection, practiceProjection, alternate, targetId, schedule, time }) => {
    const h = window.progressHarness;
    await h.open("lang-fix-progress-import");
    await h.repo.applyImport(await h.repo.previewImport(file));
    const loaded = await h.loadLangFix(ref, steps);
    await h.useLangFixReview(schedule, reviewProjection, "2026-03-01T02:17:00.000Z");
    await h.useLangFixPractice(practiceProjection, targetId, alternate, "2026-03-01T02:18:00.000Z");
    const exported = await h.repo.exportProgress(file.profile.id, "2026-03-01T02:17:00.000Z");
    return { loaded, file: exported.file, time };
  }, { file, ref, steps, reviewProjection, practiceProjection, alternate, targetId, schedule: transition.schedule, time });
  expect(result.loaded.previousVersion).toBe(false);
  expect(result.loaded.session?.state.ref.stepId).toBe("l01-step-2");
  expect(result.loaded.session?.state.ref.pack.checksum).toBe(ref.pack.checksum);
  expect(result.file.puzzleSessions?.[0].state.ref.pack.checksum).toBe(ctx.ref.pack.checksum);
  expect(result.file.puzzleSessions?.find(s => s.state.ref.pack.checksum === ref.pack.checksum)?.state)
    .toMatchObject({ phase: "input-in-progress", ref: { stepId: "l01-step-2" } });
  expect(result.file.reviewRecords?.map(r => [r.id, r.event.kind])).toEqual([
    ["old-review", "scheduled"], ["synthetic-practice-error", "practice-error"], ["synthetic-review-answer", "answered"],
  ]);
  expect(result.file.attempts[0].answeredAt).toBe(time);
});
