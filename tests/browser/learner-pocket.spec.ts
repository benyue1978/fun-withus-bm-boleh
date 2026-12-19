import { mkdir, readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import type {} from "./progress-harness";

test.use({ baseURL: "http://127.0.0.1:4188" });
const pack = JSON.parse(await readFile("content/packs/bm-boleh-internal-v1.json", "utf8")) as {
  puzzleInstances: { editionId: string; steps: { answerVariants: {
    decision: string; response: { optionId: string }
  }[] }[] }[];
  sparks: { id: string; title: string }[];
};
const forbidden = /agent-review-pending|agent-reviewed|release-eligible|not-reviewed|reviewerQualification|editorialReviewIds|answerVariants|responseRoutes|actorId|reviewReport|\/root\//i;
async function insertSaved(page: Page, records: object[]) {
  await page.evaluate(async rows => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const r = indexedDB.open("bm-boleh-progress-current", 1);
      r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error);
    });
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("savedTargets", "readwrite");
      for (const row of rows) tx.objectStore("savedTargets").put(row);
      tx.oncomplete = () => resolve(); tx.onabort = () => reject(tx.error);
    });
    db.close();
  }, records);
}
async function inspect(page: Page) {
  const body = page.locator("body");
  expect(await body.innerText()).not.toMatch(forbidden);
  expect(await body.evaluate(el => el.outerHTML)).not.toMatch(forbidden);
  expect(await body.ariaSnapshot()).not.toMatch(forbidden);
}
async function openPocket(page: Page) {
  await page.getByRole("navigation", { name: "Learning navigation" })
    .getByRole("button", { name: "Pocket", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Pocket", exact: true })).toBeVisible();
}
async function capture(page: Page, width: number, state = "empty") {
  if (process.env.LIB01_CAPTURE !== "1") return;
  await mkdir("artifacts/LIB-01/captures", { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `artifacts/LIB-01/captures/${state}-${width}.png`, fullPage: true, animations: "disabled" });
}

test("real candidate: save, Pocket, revisit, offline reload and undo", async ({ page, context }) => {
  test.setTimeout(90_000);
  await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await openPocket(page);
  await expect(page.getByRole("status").filter({ hasText: "Your Pocket is empty" })).toBeVisible();
  await page.getByRole("button", { name: "Back to today" }).click();
  await page.getByRole("button", { name: "Start lesson" }).click();
  const puzzle = pack.puzzleInstances.find(p => p.editionId === "edition-01")!;
  for (const step of puzzle.steps) {
    const accepted = step.answerVariants.find(v => v.decision === "accept")!;
    await page.locator(`input[value="${accepted.response.optionId}"]`).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  await page.getByRole("button", { name: "Save to Pocket" }).click();
  await expect(page.getByText("Saved to Pocket.", { exact: true })).toBeVisible();
  await openPocket(page);
  const revisit = page.getByRole("button", { name: "Revisit story" });
  await expect(revisit).toBeVisible();
  await inspect(page);
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await capture(page, width, "saved");
  }
  await context.setOffline(true);
  await page.reload();
  await expect(revisit).toBeVisible();
  await revisit.click();
  await expect(page.getByRole("heading", { name: pack.sparks[0].title })).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo save" })).toBeVisible();
  await page.getByRole("button", { name: "Back to today" }).click();
  await openPocket(page);
  await page.getByRole("button", { name: "Undo save" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Removed from Pocket." })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Your Pocket is empty" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("status").filter({ hasText: "Your Pocket is empty" })).toBeVisible();
  await inspect(page);
});

test("stale saved records stay unavailable and can be removed", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Start lesson" })).toBeVisible();
  await insertSaved(page, [
    { id: "stale-save", profileId: "local-profile", targetId: "lex-bm-pagi-001", contextRef: "spark-01-highlight-1",
      contentVersionId: "pack-version-1", packChecksum: "c".repeat(64), createdAt: "2026-11-01T00:00:00.000Z" },
    { id: "changed-save", profileId: "local-profile", targetId: "lex-bm-terima-kasih-001", contextRef: "spark-01-highlight-2",
      contentVersionId: "pack-version-1", packChecksum: "b".repeat(64), createdAt: "2026-11-01T00:00:00.000Z" },
  ]);
  await openPocket(page);
  await expect(page.getByRole("heading", { name: "Saved phrase unavailable" })).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Revisit story" })).toHaveCount(0);
  await inspect(page);
  await page.getByRole("button", { name: "Undo save" }).first().click();
  await expect(page.getByRole("button", { name: "Undo save" })).toHaveCount(1);
  await page.getByRole("button", { name: "Undo save" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Your Pocket is empty" })).toBeVisible();
});

test("unavailable bundle does not block Pocket or undo", async ({ browser }) => {
  const context = await browser.newContext({ baseURL: "http://127.0.0.1:4188", serviceWorkers: "block" });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Start lesson" })).toBeVisible();
  await insertSaved(page, [{ id: "saved-offline", profileId: "local-profile", targetId: "lex-bm-pagi-001",
    contextRef: "spark-01-highlight-1", contentVersionId: "pack-version-1", packChecksum: "a".repeat(64),
    createdAt: "2026-12-01T01:00:00.000Z" }]);
  await page.route("**/content/learner/projection-*.json", route => route.abort("failed"));
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("route could not be loaded");
  await page.getByRole("button", { name: "Pocket", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Saved phrase unavailable" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "Story content could not be loaded" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Revisit story" })).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "Undo save" })).toBeVisible();
  await page.getByRole("button", { name: "Undo save" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Your Pocket is empty" })).toBeVisible();
  await context.close();
});

test("storage failure offers an accessible retry", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Start lesson" })).toBeVisible();
  await page.evaluate(() => {
    const original = indexedDB.open.bind(indexedDB);
    Object.defineProperty(indexedDB, "open", { configurable: true, value: () => { throw new Error("Test storage failure"); } });
    document.addEventListener("restore-test-storage", () => {
      Object.defineProperty(indexedDB, "open", { configurable: true, value: original });
    }, { once: true });
  });
  await openPocket(page);
  await expect(page.getByRole("alert")).toContainText("Pocket could not be loaded");
  await page.evaluate(() => document.dispatchEvent(new Event("restore-test-storage")));
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Your Pocket is empty" })).toBeVisible();
});

test("pinned saves round trip through the native v1.6 export and clean import", async ({ page }) => {
  await page.goto("http://127.0.0.1:4174/tests/browser/progress-harness.html");
  const result = await page.evaluate(async () => {
    const h = window.progressHarness;
    const profile = { id: "profile-1", reviewTimezone: "Asia/Kuala_Lumpur", createdAt: "2027-02-08T06:00:00Z",
      lastObservedNowUtc: "2027-02-08T06:00:00Z" };
    await h.open("pocket-export-source");
    await h.repo.initializeProfile(profile);
    const pinned = h.saveAction("pinned");
    pinned.savedTarget.packChecksum = "a".repeat(64);
    const second = h.saveAction("second"); second.savedTarget.targetId = "target-2"; second.savedTarget.packChecksum = "b".repeat(64);
    await h.repo.saveTarget(pinned); await h.repo.saveTarget(second);
    const exported = (await h.repo.exportProgress(profile.id, profile.createdAt)).file;
    await h.open("pocket-export-clean");
    await h.repo.applyImport(await h.repo.previewImport(exported));
    const imported = (await h.repo.exportProgress(profile.id, profile.createdAt)).file;
    const repeated = await h.repo.applyImport(await h.repo.previewImport(exported));
    return { exported, imported, dispositions: repeated.entries.map(x => x.disposition) };
  });
  expect(result.exported.formatVersion).toBe("1.6.0");
  expect(result.exported.savedTargets).toHaveLength(2);
  expect(result.exported.savedTargets.some(s => s.packChecksum === "a".repeat(64))).toBe(true);
  expect(result.imported).toEqual(result.exported);
  expect(result.dispositions.every(x => x === "duplicate")).toBe(true);
});

for (const width of [320, 390, 768, 1440]) {
  test(`Pocket keyboard and layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
    await page.goto("/");
    const pocket = page.getByRole("navigation").getByRole("button", { name: "Pocket", exact: true });
    await pocket.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Pocket", exact: true })).toBeFocused();
    await expect(page.getByRole("status").filter({ hasText: "Your Pocket is empty" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await inspect(page);
    await capture(page, width);
    const back = page.getByRole("button", { name: "Back to today" });
    await back.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Your learning path" })).toBeVisible();
  });
}
