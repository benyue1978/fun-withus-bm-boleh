import { readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import type { PortableProgressFile } from "../../src/domain/progress-transfer";
import { editionOpenId } from "../../src/domain/edition-progress";
import { puzzleSessionId } from "../../src/domain/puzzle-progress";

test.use({ baseURL: "http://127.0.0.1:4188" });
import { currentProgressFixture } from "../current-progress-fixture";
const current = currentProgressFixture();

function forLocalProfile(file: PortableProgressFile) {
  const result = structuredClone(file);
  result.profile.id = "local-profile";
  for (const attempt of result.attempts) attempt.profileId = "local-profile";
  for (const saved of result.savedTargets) saved.profileId = "local-profile";
  for (const record of result.reviewRecords ?? []) {
    record.profileId = "local-profile";
    record.event.profileId = "local-profile";
    record.schedule.profileId = "local-profile";
  }
  for (const session of result.puzzleSessions ?? []) {
    session.profileId = "local-profile";
    session.id = puzzleSessionId("local-profile", session.state.ref);
  }
  for (const open of result.editionOpens ?? []) {
    open.profileId = "local-profile";
    open.id = editionOpenId("local-profile", open.contentVersionId, open.packChecksum, open.editionId, open.sparkId);
  }
  return result;
}

async function openProgress(page: import("@playwright/test").Page) {
  await page.goto("/learn/progress");
  await expect(page.getByRole("heading", { name: "Progress and transfer" })).toBeVisible();
}
async function choose(page: import("@playwright/test").Page, file: PortableProgressFile, name = "progress.json") {
  await page.getByLabel("Choose a progress JSON file").setInputFiles({
    name, mimeType: "application/json", buffer: Buffer.from(JSON.stringify(file)),
  });
}
async function capture(page: import("@playwright/test").Page, width: number, state = "empty") {
  if (process.env.PORT01_CAPTURE !== "1") return;
  await mkdir("artifacts/PORT-01/captures", { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `artifacts/PORT-01/captures/${state}-${width}.png`, fullPage: true, animations: "disabled" });
}

test("rejects unsupported versions and applies current file only after confirmation", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
  await openProgress(page);
  for (const version of ["1.0.0", "1.1.0", "1.2.0", "1.3.0", "1.4.0", "1.5.0"]) {
    await choose(page, { ...current, formatVersion: version } as PortableProgressFile, `v${version}.json`);
    await expect(page.getByRole("alert").filter({ hasText: "not a supported progress export" })).toBeVisible();
    await expect(page.getByText(/Preview for version/)).toHaveCount(0);
  }
  const clean = forLocalProfile(current);
  await choose(page, clean, "current-v1.6.json");
  await expect(page.getByText("Saved phrases", { exact: true })).toBeVisible();
  const apply = page.getByRole("button", { name: "Apply import" });
  await expect(apply).toBeDisabled();
  await page.getByLabel("I reviewed this preview and want to add the listed progress.").check();
  await apply.click();
  await expect(page.getByRole("status").filter({ hasText: "Import complete" })).toBeVisible();
  const contents = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("bm-boleh-progress-current", 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(["profiles", "attemptEvents", "savedTargets", "reviewEvents", "puzzleSessions", "editionOpens"], "readonly");
      const result: Record<string, unknown[]> = {};
      for (const name of Array.from(tx.objectStoreNames)) {
        const request = tx.objectStore(name).getAll();
        request.onsuccess = () => { result[name] = request.result; };
      }
      tx.oncomplete = () => { db.close(); resolve(result); }; tx.onerror = () => reject(tx.error);
    });
  });
  expect(contents.profiles).toHaveLength(1);
  expect(contents.attemptEvents).toHaveLength(clean.attempts.length);
  await choose(page, clean, "duplicate-v1.6.json");
  await expect(page.getByRole("status").filter({ hasText: /0 additions, .* duplicates, 0 conflicts/ })).toBeVisible();
  await page.getByLabel("I reviewed this preview and want to add the listed progress.").check();
  await page.getByRole("button", { name: "Apply import" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Import complete" })).toBeVisible();
});

test("conflicts and invalid files do not overwrite, and cancel has no side effects", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
  await openProgress(page);
  const clean = forLocalProfile(current);
  await choose(page, clean, "base.json");
  await page.getByLabel("I reviewed this preview and want to add the listed progress.").check();
  await page.getByRole("button", { name: "Apply import" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Import complete" })).toBeVisible();
  const conflict = structuredClone(clean);
  conflict.attempts[0].snapshot.prompt = "Changed conflicting prompt";
  await choose(page, conflict, "conflict.json");
  await expect(page.getByRole("alert").filter({ hasText: "Conflicts must be resolved" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Apply import" })).toHaveCount(0);
  await page.getByRole("button", { name: "Cancel import" }).click();
  const before = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("bm-boleh-progress-current", 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("attemptEvents", "readonly"); const req = tx.objectStore("attemptEvents").getAll();
      req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
    });
  });
  expect(before).toHaveLength(clean.attempts.length);
  await choose(page, { format: "bad" } as unknown as PortableProgressFile, "bad.json");
  await expect(page.getByRole("alert").filter({ hasText: "not a supported progress export" })).toBeVisible();
  await expect(page.getByText(/Preview for version/)).toHaveCount(0);
});

test("explicit download includes only confirmed data and explains pending exclusions", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Start lesson" })).toBeVisible();
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("bm-boleh-progress-current", 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("pendingActions", "readwrite");
      tx.objectStore("pendingActions").put({ id: "pending-transfer-test", action: { id: "pending-transfer-test", profileId: "local-profile" } });
      tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error);
    });
    db.close();
  });
  await openProgress(page);
  await expect(page.getByRole("status").filter({ hasText: "1 journaled and 0 session-only" })).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download progress JSON" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^bm-boleh-progress-\d{4}-\d\d-\d\d\.json$/);
  const path = await download.path();
  const file = JSON.parse(readFileSync(path!, "utf8")) as PortableProgressFile;
  expect(file.format).toBe("bm-boleh-progress-export");
  await expect(page.getByRole("status").filter({ hasText: "1 pending local changes are excluded" })).toBeVisible();
});

for (const width of [320, 390, 768, 1440]) {
  test(`progress transfer keyboard and layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
    await openProgress(page);
    await capture(page, width);
    await expect(page.getByRole("heading", { name: "Progress and transfer" })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const choose = page.getByLabel("Choose a progress JSON file");
    await choose.focus();
    await expect(choose).toBeFocused();
    await page.getByRole("button", { name: "Back to today" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Your learning path" })).toBeVisible();
  });
}

test("progress file preview and cancel remain available offline after verified install", async ({ page, context }) => {
  await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await openProgress(page);
  await context.setOffline(true);
  await choose(page, forLocalProfile(current), "offline.json");
  await expect(page.getByRole("status").filter({ hasText: "Preview for version 1.6.0" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel import" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Import cancelled" })).toBeVisible();
  await context.setOffline(false);
});
