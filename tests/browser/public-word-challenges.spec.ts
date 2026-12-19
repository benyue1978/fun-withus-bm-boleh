import { openArchiveLesson } from "./archive-helpers";
import { expect, test } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";

test.describe.configure({ mode: "serial" });
let server: ChildProcess;
test.beforeAll(async () => {
  test.setTimeout(120_000);
  server = spawn(process.execPath, ["tests/serve-synthetic-public.mjs"], { stdio: "inherit" });
  const deadline = Date.now() + 100_000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) throw new Error("Synthetic public server failed");
    try { if ((await fetch("http://127.0.0.1:4199")).ok) return; } catch { /* Starting. */ }
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error("Synthetic public server did not start");
});
test.afterAll(() => { server?.kill(); });

for (const [lesson, label] of [["02", "Root and affix practice"], ["06", "Reduplication practice"]]) {
  test(`public lesson ${lesson} opens the authored challenge offline`, async ({ page, context }) => {
    await page.goto("http://127.0.0.1:4199/");
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.getByRole("button", { name: "Archive" }).click();
    await openArchiveLesson(page, `Open Lesson ${lesson}`);
    await expect(page.getByRole("region", { name: label })).toBeVisible();
    await expect(page.getByRole("radio").first()).toBeVisible();
    await page.setViewportSize({ width: lesson === "02" ? 390 : 1280, height: 900 });
    const summary = page.getByText(lesson === "02" ? "Extra practice with word roots and affixes" : "Extra practice with repeated words");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Example 1 of 2")).toBeVisible();
    if (lesson === "02") {
      await page.getByLabel("faham", { exact: true }).check();
      await page.getByLabel("meN-…-i", { exact: true }).check();
    } else {
      await expect(page.getByText("Buku-buku itu disusun di atas rak.")).toBeVisible();
      await page.getByLabel("buku", { exact: true }).check();
      await page.getByLabel("books in a group", { exact: true }).check();
    }
    await page.getByRole("button", { name: "Check practice" }).click();
    await expect(page.getByRole("status").filter({ hasText: "That fits" })).toBeVisible();
    await page.getByRole("button", { name: "Next example" }).click();
    await expect(page.getByText("Example 2 of 2")).toBeVisible();
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("region", { name: label })).toBeVisible();
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("button", { name: /^(Continue|Retry)$/ })).toBeVisible();
  });
}
