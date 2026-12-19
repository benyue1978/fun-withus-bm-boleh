import { openArchiveLesson } from "./archive-helpers";
import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4189" });
for (const item of [
  { lesson: "05", kind: "root and affix", answer: "memahami", width: 390 },
  { lesson: "06", kind: "reduplication", answer: "buku-buku", width: 1280 },
]) {
  test(`word production in real lesson ${item.lesson} works offline`, async ({ page, context }) => {
    await page.setViewportSize({ width: item.width, height: 900 });
    await page.goto("/");
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await openArchiveLesson(page, `Open Lesson ${item.lesson}`);
    const outer = page.getByText(item.kind === "root and affix" ? "Extra practice with word roots and affixes" : "Extra practice with repeated words");
    await outer.focus(); await page.keyboard.press("Enter");
    const summary = page.getByText("Build the word");
    await summary.focus(); await page.keyboard.press("Enter");
    const input = page.getByLabel("Malay word");
    await input.fill("incorrect"); await page.getByRole("button", { name: "Check word" }).click();
    await expect(page.getByRole("status").filter({ hasText: item.kind === "root and affix" ? "Compare the prefix and suffix" : "Compare both repeated parts" })).toBeVisible();
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(input).toBeFocused();
    await input.fill(item.answer); await input.press("Enter");
    await expect(page.getByRole("status").filter({ hasText: "matches the model" })).toBeVisible();
    if (process.env.GAME06_CAPTURE === "1") {
      await mkdir("artifacts/GAME-06/captures", { recursive: true });
      await page.screenshot({ path: `artifacts/GAME-06/captures/lesson-${item.lesson}.png`, fullPage: true, animations: "disabled" });
    }
    await context.setOffline(true);
    await page.getByRole("button", { name: "Next word" }).click();
    await expect(page.getByRole("heading", { name: "Word 2 of 2" })).toBeFocused();
    await page.getByRole("button", { name: "Show model" }).click();
    await page.getByRole("button", { name: "Finish word building" }).click();
    await expect(page.getByRole("heading", { name: "Word building complete" })).toBeVisible();
  });
}
