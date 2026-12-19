import { openArchiveLesson } from "./archive-helpers";
import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4189" });

for (const lesson of [
  { id: "05", kind: "root and affix", width: 390, base: "faham", answer: "meN-…-i" },
  { id: "06", kind: "reduplication", width: 1280, base: "buku", answer: "books in a group" },
]) {
  test(`real candidate lesson ${lesson.id} supports morphology practice offline`, async ({ page, context }) => {
    await page.setViewportSize({ width: lesson.width, height: 900 });
    await page.goto("/");
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await openArchiveLesson(page, `Open Lesson ${lesson.id}`);
    const summary = page.getByText(lesson.kind === "root and affix" ? "Extra practice with word roots and affixes" : "Extra practice with repeated words");
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Example 1 of 2")).toBeVisible();
    await page.getByLabel(lesson.base, { exact: true }).check();
    await page.getByLabel(lesson.answer, { exact: true }).check();
    await page.getByRole("button", { name: "Check practice" }).click();
    await expect(page.getByRole("status").filter({ hasText: "That fits" })).toBeVisible();
    if (process.env.GAME04_CAPTURE === "1") {
      await mkdir("artifacts/GAME-04/captures", { recursive: true });
      await page.screenshot({ path: `artifacts/GAME-04/captures/${lesson.id === "05" ? "root-mobile" : "reduplication-desktop"}.png`,
        fullPage: true, animations: "disabled" });
    }
    await context.setOffline(true);
    await page.getByRole("button", { name: "Next example" }).click();
    await expect(page.getByText("Example 2 of 2")).toBeVisible();
    await page.getByText(lesson.kind === "root and affix" ? "Extra practice with word roots and affixes" : "Extra practice with repeated words").click();
    await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
  });
}
