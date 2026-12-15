import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { initialAttempt, openAttemptContext, transitionAttempt } from "../../src/domain/puzzle-attempt";
import { attemptVariantId, puzzleSessionId } from "../../src/domain/puzzle-progress";
import type { LocalAction } from "../../src/domain/progress";
import type {} from "./progress-harness";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const context = openAttemptContext(read("content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json"),
  read("public/content/offline-example-v1.json"), "edition-04-puzzle", "edition-04-step-1")!;
const time = "2027-02-01T00:00:00.000Z";
const profile = { id: "local-profile", reviewTimezone: "Asia/Kuala_Lumpur", createdAt: time, lastObservedNowUtc: time };
const response = { kind: "context-expression-matching", pairs: [
  { leftItemId: "edition-04-step-1-context-1", rightItemId: "edition-04-step-1-expression-1" },
  { leftItemId: "edition-04-step-1-context-2", rightItemId: "edition-04-step-1-expression-2" },
] };
const draft = transitionAttempt(context, initialAttempt(context), { kind: "edit", draft: response }).state;
const state = transitionAttempt(context, draft, { kind: "submit", id: "attempt-matching", submittedAtUtc: time }).state;
const action: Extract<LocalAction, { kind: "save-puzzle-session" }> = {
  id: "write-matching", kind: "save-puzzle-session", profileId: profile.id, occurredAt: time,
  session: { id: puzzleSessionId(profile.id, state.ref), profileId: profile.id, revision: 1, scheduleAnchorUtc: time, state },
  attempt: { id: "attempt-matching", profileId: profile.id, stepId: state.ref.stepId,
    contentVersionId: state.ref.pack.contentVersionId, answerVariantId: attemptVariantId(response)!, outcome: "correct", answeredAt: time,
    snapshot: { prompt: "Synthetic context", options: ["A", "B"], feedback: "Synthetic feedback" } },
};

test("matching response identity is enforced in local writes and portable imports", async ({ page }) => {
  await page.goto(process.env.CONTEXT_BASE_URL ? process.env.CONTEXT_BASE_URL + "/tests/browser/progress-harness.html" : "http://127.0.0.1:4174/tests/browser/progress-harness.html");
  const result = await page.evaluate(async ({ profile, action }) => {
    const h = window.progressHarness;
    await h.open("matching-identity");
    await h.repo.initializeProfile(profile);
    let invalid = "";
    try { await h.repo.savePuzzleSession({ ...action, attempt: { ...action.attempt!, answerVariantId: "wrong" } }); }
    catch (error) { invalid = (error as Error).name; }
    const saved = await h.repo.savePuzzleSession(action);
    const file = (await h.repo.exportProgress(profile.id, profile.createdAt)).file;
    file.attempts[0].answerVariantId = "wrong";
    let imported = "";
    try { await h.repo.previewImport(file); } catch (error) { imported = (error as Error).name; }
    return { invalid, saved: saved.kind, imported };
  }, { profile, action });
  expect(result).toEqual({ invalid: "ActionConflict", saved: "persisted", imported: "ProgressFileError" });
});
