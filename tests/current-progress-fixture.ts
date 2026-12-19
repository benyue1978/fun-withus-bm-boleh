import { readFileSync } from "node:fs";
import { initialAttempt, openAttemptContext, transitionAttempt } from "../src/domain/runtime-puzzle-attempt";
import { attemptVariantId, puzzleSessionId } from "../src/domain/puzzle-progress";
import type { PortableProgressFile } from "../src/domain/progress-transfer";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
export const fixtureTime = "2027-02-08T06:01:00.000Z";
export function currentPuzzleFixture() {
  const projection = read("artifacts/LANG-FIX-04-BUILD/candidate/reviewed-projection.json");
  const manifest = read("artifacts/LANG-FIX-04-BUILD/candidate/evaluator.json");
  const ctx = openAttemptContext(manifest, projection, "l01-puzzle", "l01-step-1");
  if (!ctx) throw new Error("Fixture context unavailable");
  const initial = initialAttempt(ctx);
  const edit = (state: typeof initial, optionId: string) => transitionAttempt(ctx, state,
    { kind: "edit", draft: { kind: "situation-register-choice", optionId } }).state;
  const submit = (state: typeof initial, id: string) => transitionAttempt(ctx, state,
    { kind: "submit", id, submittedAtUtc: fixtureTime }).state;
  const state = submit(edit(initial, "l01-step-1-option-a"), "fixture-attempt");
  if (state.phase !== "accepted" || !state.lastSubmission) throw new Error("Fixture answer failed");
  const profileId = "synthetic-profile-1";
  const session = { id: puzzleSessionId(profileId, state.ref), profileId, revision: 1,
    scheduleAnchorUtc: fixtureTime, state };
  const attempt = { id: "fixture-attempt", profileId, stepId: state.ref.stepId,
    contentVersionId: state.ref.pack.contentVersionId, answerVariantId: attemptVariantId(state.lastSubmission.response)!,
    outcome: "correct" as const, answeredAt: fixtureTime,
    snapshot: { prompt: "Synthetic question", options: ["A", "B"], feedback: "Synthetic feedback" } };
  return { ctx, initial, edit, submit, state, session, attempt };
}
/** Minimal synthetic current-format file for transfer and storage tests. */
export function currentBasicProgressFixture(): PortableProgressFile {
  const profileId = "synthetic-profile-1";
  return {
    format: "bm-boleh-progress-export", formatVersion: "1.6.0", exportedAt: "2027-02-08T06:05:00Z",
    profile: { id: profileId, reviewTimezone: "Asia/Kuala_Lumpur", createdAt: "2027-02-08T06:00:00Z",
      lastObservedNowUtc: "2027-02-08T06:05:00Z" },
    attempts: [{ id: "synthetic-attempt-1", profileId, stepId: "synthetic-step-1",
      contentVersionId: "synthetic-content-v1", answerVariantId: "synthetic-variant-a", outcome: "correct",
      answeredAt: "2027-02-08T06:01:00Z",
      snapshot: { prompt: "Synthetic question", options: ["Synthetic A", "Synthetic B"], feedback: "Synthetic feedback" } }],
    savedTargets: [{ id: "synthetic-save-1", profileId, targetId: "synthetic-target-1", contextRef: "synthetic-highlight-1",
      contentVersionId: "synthetic-content-v1", packChecksum: "a".repeat(64), createdAt: "2027-02-08T06:02:00Z" }],
    reviewRecords: [], puzzleSessions: [], editionOpens: [],
  };
}
export function currentProgressFixture(): PortableProgressFile {
  const file = currentBasicProgressFixture();
  const { session, attempt } = currentPuzzleFixture();
  return { ...file, attempts: [...file.attempts, attempt], puzzleSessions: [session] };
}
