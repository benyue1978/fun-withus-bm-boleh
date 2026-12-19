import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { createServer } from "node:net";
import os from "node:os";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { writeSyntheticPublicAuthorization } from "../synthetic-public-authorization.mjs";
import { openAttemptContext, initialAttempt, transitionAttempt } from "../../src/domain/runtime-puzzle-attempt";
import { attemptVariantId, puzzleSessionId } from "../../src/domain/puzzle-progress";
import { editionOpenId } from "../../src/domain/edition-progress";
import { firstReviewSchedule } from "../../src/domain/review-scheduling";
import { reviewRecord } from "../../src/domain/review-progress";
import { reviewClock } from "../review-progress-fixtures";

const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
async function freePort() {
  const server = createServer();
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const port = (server.address() as { port: number }).port;
  await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  return port;
}

test("authorized synthetic public correction retains imported progress and due review", async ({ page }) => {
  test.setTimeout(120_000);
  const root = mkdtempSync(path.join(os.tmpdir(), "lang-public-browser-"));
  let preview: ReturnType<typeof spawn> | undefined;
  try {
    execFileSync("git", ["clone", "--quiet", "--shared", process.cwd(), root]);
    symlinkSync(path.join(process.cwd(), "node_modules"), path.join(root, "node_modules"), "dir");
    writeSyntheticPublicAuthorization(root, { langFixed: true });
    const env = { ...process.env, NODE_ENV: "production", BM_PACK_MODE: "public-v1", BM_BUILD_DIR: "synthetic-dist" };
    for (const key of ["VERCEL", "VERCEL_ENV", "VERCEL_TARGET_ENV", "VERCEL_PROJECT_ID"]) delete env[key];
    execFileSync(path.join(root, "node_modules/.bin/vite"), ["build"], { cwd: root, env, stdio: "pipe" });
    const port = await freePort(), base = "http://127.0.0.1:" + port;
    preview = spawn(path.join(root, "node_modules/.bin/vite"), ["preview", "--host", "127.0.0.1", "--port", String(port), "--strictPort"],
      { cwd: root, env, stdio: "ignore" });
    await expect.poll(async () => { try { return (await fetch(base)).status; } catch { return 0; } }, { timeout: 20_000 }).toBe(200);
    const old = read("artifacts/PACK-04/candidate/learnerProjection.json");
    const manifest = read("artifacts/PACK-04/candidate/evaluationManifest.json");
    const profileId = "local-profile", time = "2026-01-03T02:17:00.000Z", clock = reviewClock(time);
    const attempts: { id: string; profileId: string; stepId: string; contentVersionId: string; answerVariantId: string;
      outcome: "correct"; answeredAt: string; snapshot: { prompt: string; options: string[]; feedback: string } }[] = [];
    const sessions = [];
    for (const [puzzleId, count] of [["l01-puzzle", 1], ["l38-puzzle", 8]] as const) {
      const puzzle = old.puzzles.find((p: { id: string }) => p.id === puzzleId);
      const routes = manifest.puzzles.find((p: { id: string }) => p.id === puzzleId);
      for (let index = 0; index < count; index++) {
        const step = puzzle.steps[index], ctx = openAttemptContext(manifest, old, puzzleId, step.id)!;
        const response = routes.steps[index].responseRoutes.find((r: { outcome: string }) => r.outcome === "accepted").response;
        const draft = transitionAttempt(ctx, initialAttempt(ctx), { kind: "edit", draft: response }).state;
        const id = "old-" + step.id;
        const state = transitionAttempt(ctx, draft, { kind: "submit", id, submittedAtUtc: time }).state;
        expect(state.phase).toBe("accepted");
        attempts.push({ id, profileId, stepId: step.id, contentVersionId: ctx.ref.pack.contentVersionId,
          answerVariantId: attemptVariantId(response)!, outcome: "correct", answeredAt: time,
          snapshot: { prompt: "Synthetic", options: [], feedback: "Synthetic" } });
        if (index === count - 1) sessions.push({ id: puzzleSessionId(profileId, state.ref), profileId, revision: count,
          scheduleAnchorUtc: time, state });
      }
    }
    const ed = old.editions.find((e: { puzzleInstanceId: string }) => e.puzzleInstanceId === "l38-puzzle");
    const open = { profileId, editionId: ed.id, sparkId: ed.sparkId, contentVersionId: old.contentVersionRef.id,
      packChecksum: old.contentVersionRef.checksum, openedAtUtc: time,
      id: editionOpenId(profileId, old.contentVersionRef.id, old.contentVersionRef.checksum, ed.id, ed.sparkId) };
    const step = old.puzzles[0].steps[0];
    const prompt = old.reviewPrompts.find((p: { targetId: string; introducedByEditionId: string }) =>
      p.targetId === step.targetId && p.introducedByEditionId === "l01");
    const review = firstReviewSchedule({ clock, eventId: "old-review", scheduleId: "old-schedule", profileId,
      targetId: step.targetId, reviewPromptId: prompt.id, promptContentVersionId: old.contentVersionRef.id, editionOrdinal: 1 });
    const file = { format: "bm-boleh-progress-export", formatVersion: "1.6.0", exportedAt: time,
      profile: { id: profileId, reviewTimezone: clock.profileTimezone, createdAt: time, lastObservedNowUtc: time },
      attempts, savedTargets: [], puzzleSessions: sessions, editionOpens: [open], reviewRecords: [reviewRecord(clock, review, null)] };
    await page.goto(base + "/learn/progress");
    await page.getByLabel("Choose a progress JSON file").setInputFiles({ name: "synthetic.json", mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(file)) });
    await page.getByRole("checkbox", { name: /I reviewed this preview/ }).check();
    await page.getByRole("button", { name: "Apply import" }).click();
    await expect(page.getByText(/Import complete/)).toBeVisible();
    await page.getByRole("button", { name: "Back to today" }).click();
    await expect(page.getByRole("button", { name: "Resume lesson" })).toBeVisible();
    await page.getByRole("button", { name: "Resume lesson" }).click();
    await expect(page.getByText("Step 2 of 8")).toBeVisible();
    await page.getByRole("button", { name: "Return to route" }).click();
    await page.getByRole("button", { name: "View all lessons" }).click();
    const group = page.locator("details").filter({ hasText: "Lesson 38" });
    if (await group.getAttribute("open") === null) await group.locator("summary").click();
    const row = page.getByRole("listitem").filter({ has: page.getByText("Lesson 38", { exact: true }) });
    await expect(row).toContainText("Complete");
    await page.getByRole("button", { name: "Back to today" }).click();
    await page.getByRole("button", { name: "Review due words" }).click();
    await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeVisible();
    await page.getByLabel("Your reply").fill(prompt.answerModel);
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "Review feedback" })).toBeVisible();
  } finally {
    preview?.kill();
    rmSync(root, { recursive: true, force: true });
  }
});
