import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { initialAttempt, openAttemptContext, transitionAttempt, type AttemptState } from "../../src/domain/runtime-puzzle-attempt";
import { puzzleSessionId } from "../../src/domain/puzzle-progress";
import type { LocalAction } from "../../src/domain/progress";
import type {} from "./progress-harness";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const ctx = openAttemptContext(read("artifacts/LANG-FIX-04-BUILD/candidate/evaluator.json"),
  read("artifacts/LANG-FIX-04-BUILD/candidate/reviewed-projection.json"), "l01-puzzle", "l01-step-1")!;
const time = "2026-12-15T10:00:00.000Z";
const profile = { id: "local-profile", reviewTimezone: "Asia/Kuala_Lumpur", createdAt: time, lastObservedNowUtc: time };
const url = "http://127.0.0.1:4174/tests/browser/progress-harness.html";
function action(state: AttemptState, revision: number): Extract<LocalAction, { kind: "save-puzzle-session" }> {
  return { id: "write-" + revision, profileId: profile.id, occurredAt: time, kind: "save-puzzle-session",
    session: { id: puzzleSessionId(profile.id, state.ref), profileId: profile.id, revision, scheduleAnchorUtc: state.lastSubmission ? time : null, state },
    attempt: state.lastSubmission ? { id: state.lastSubmission.id, profileId: profile.id, stepId: state.ref.stepId,
      contentVersionId: state.ref.pack.contentVersionId, answerVariantId: "l01-step-1-option-b",
      outcome: "incorrect", answeredAt: time, snapshot: { prompt: "Synthetic question", options: ["A", "B"], feedback: "Synthetic feedback" } } : null };
}
const draft = transitionAttempt(ctx, initialAttempt(ctx), { kind: "edit",
  draft: { kind: "situation-register-choice", optionId: "l01-step-1-option-b" } }).state;
const rejected = transitionAttempt(ctx, draft, { kind: "submit", id: "attempt-wrong", submittedAtUtc: time }).state;

test("checkpoint and attempt commit atomically after interruption and survive export/import", async ({ page }) => {
  await page.goto(url);
  const result = await page.evaluate(async ({ profile, first, second }) => {
    const h = window.progressHarness;
    await h.open("puzzle-atomic");
    await h.repo.initializeProfile(profile);
    await h.repo.savePuzzleSession(first);
    await h.open("puzzle-atomic", ["during-commit"]);
    const interrupted = await h.repo.savePuzzleSession(second);
    const before = await h.repo.exportProgress(profile.id, profile.createdAt);
    await h.open("puzzle-atomic");
    const recovered = await h.repo.recoverPendingActions();
    const retry = await h.repo.retryAction(second.id);
    const exported = await h.repo.exportProgress(profile.id, profile.createdAt);
    await h.open("puzzle-import");
    const preview = await h.repo.previewImport(exported.file);
    await h.repo.applyImport(preview);
    const repeated = await h.repo.applyImport(await h.repo.previewImport(exported.file));
    return { interrupted: interrupted.kind, before: { attempts: before.file.attempts.length,
      revision: before.file.puzzleSessions?.[0].revision, pending: before.pending.journaled },
      recovered: recovered.map(x => x.id), retry: retry.kind, exported: exported.file,
      imported: (await h.repo.exportProgress(profile.id, profile.createdAt)).file,
      repeated: repeated.entries.map(x => x.disposition) };
  }, { profile, first: action(draft, 1), second: action(rejected, 2) });
  expect(result.interrupted).toBe("journaled-pending");
  expect(result.before).toEqual({ attempts: 0, revision: 1, pending: 1 });
  expect(result.recovered).toEqual(["write-2"]);
  expect(result.retry).toBe("persisted");
  expect(result.exported.formatVersion).toBe("1.6.0");
  expect(result.exported.attempts).toHaveLength(1);
  expect(result.exported.puzzleSessions?.[0].state.phase).toBe("rejected");
  expect(result.imported).toEqual(result.exported);
  expect(result.repeated.every(x => x === "duplicate")).toBe(true);
});

test("stale tabs cannot overwrite a checkpoint or duplicate a submission", async ({ page, context }) => {
  const other = await context.newPage();
  await Promise.all([page.goto(url), other.goto(url)]);
  await Promise.all([page, other].map(p => p.waitForFunction(() => !!window.progressHarness)));
  await page.evaluate(async ({ profile, first }) => {
    const h = window.progressHarness;
    await h.open("puzzle-tabs");
    await h.repo.initializeProfile(profile);
    await h.repo.savePuzzleSession(first);
  }, { profile, first: action(draft, 1) });
  await other.evaluate(async () => { await window.progressHarness.open("puzzle-tabs"); });
  await page.evaluate(async second => { await window.progressHarness.repo.savePuzzleSession(second); }, action(rejected, 2));
  const result = await other.evaluate(async second => {
    try { await window.progressHarness.repo.savePuzzleSession({ ...second, id: "other-write" }); return "unexpected"; }
    catch (error) { return (error as Error).name; }
  }, action(rejected, 2));
  expect(result).toBe("ActionConflict");
  await other.close();
});

test("a mismatched answer variant cannot poison a portable export", async ({ page }) => {
  await page.goto(url);
  const result = await page.evaluate(async ({ profile, first, second }) => {
    const h = window.progressHarness;
    await h.open("puzzle-invalid-variant");
    await h.repo.initializeProfile(profile);
    await h.repo.savePuzzleSession(first);
    second.attempt!.answerVariantId = "wrong-variant";
    let error = "";
    try { await h.repo.savePuzzleSession(second); } catch (e) { error = (e as Error).name; }
    const exported = await h.repo.exportProgress(profile.id, profile.createdAt);
    return { error, attempts: exported.file.attempts.length, revision: exported.file.puzzleSessions?.[0].revision };
  }, { profile, first: action(draft, 1), second: action(rejected, 2) });
  expect(result).toEqual({ error: "ActionConflict", attempts: 0, revision: 1 });
});

test("a checkpoint cannot change the outcome of a previously recorded submission", async ({ page }) => {
  await page.goto(url);
  const result = await page.evaluate(async ({ profile, first, second }) => {
    const h = window.progressHarness;
    await h.open("puzzle-invalid-outcome");
    await h.repo.initializeProfile(profile);
    await h.repo.savePuzzleSession(first);
    await h.repo.savePuzzleSession(second);
    const altered = structuredClone(second);
    altered.id = "altered-write";
    altered.session.revision++;
    altered.session.state.phase = "accepted";
    altered.session.state.feedbackRefId = "synthetic-accepted";
    altered.attempt = null;
    let error = "";
    try { await h.repo.savePuzzleSession(altered); } catch (e) { error = (e as Error).name; }
    const exported = await h.repo.exportProgress(profile.id, profile.createdAt);
    return { error, phase: exported.file.puzzleSessions?.[0].state.phase };
  }, { profile, first: action(draft, 1), second: action(rejected, 2) });
  expect(result).toEqual({ error: "ActionConflict", phase: "rejected" });
});

test("private or incomplete attempt fields are rejected before journaling", async ({ page }) => {
  await page.goto(url);
  const result = await page.evaluate(async ({ profile, first, second }) => {
    const h = window.progressHarness;
    await h.open("puzzle-invalid-private");
    await h.repo.initializeProfile(profile);
    await h.repo.savePuzzleSession(first);
    Reflect.set(second.attempt!.snapshot, "notes", "private text");
    let error = "";
    try { await h.repo.savePuzzleSession(second); } catch (e) { error = (e as Error).name; }
    const exported = await h.repo.exportProgress(profile.id, profile.createdAt);
    return { error, pending: exported.pending.journaled, attempts: exported.file.attempts.length };
  }, { profile, first: action(draft, 1), second: action(rejected, 2) });
  expect(result).toEqual({ error: "ProgressFileError", pending: 0, attempts: 0 });
});

test("puzzle resumes hints, rejected feedback and the next step after reload", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-02-01T00:00:00.000Z"));
  await page.goto("http://127.0.0.1:4189/learn");
  await page.getByRole("button", { name: "Start lesson" }).click();
  const wrong = page.locator('input[value="l01-step-1-option-b"]');
  await wrong.check();
  await page.getByRole("button", { name: "Show hint" }).click();
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
  await page.reload();
  await expect(wrong).toBeChecked();
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeVisible();
  await page.getByRole("button", { name: "Retry" }).click();
  await page.locator('input[value="l01-step-1-option-a"]').check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Step 2 of 8")).toBeVisible();
  await page.getByRole("button", { name: "Show hint" }).click();
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back to learning path" }).click();
  await page.getByRole("button", { name: "Resume lesson" }).click();
  await expect(page.getByText("Step 2 of 8")).toBeVisible();
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
});
