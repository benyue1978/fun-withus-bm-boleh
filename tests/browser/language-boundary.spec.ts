import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openArchiveLesson } from "./archive-helpers";

test.use({ baseURL: "http://127.0.0.1:4189" });

for (const item of [
  { lesson: "01", width: 320, hint: "Look at the first letter.", example: "H" },
  { lesson: "03", width: 390, hint: "Look at the first letter of the target expression.", example: "D" },
  { lesson: "04", width: 768, hint: "Look at the first letter.", example: "S" },
  { lesson: "05", width: 1440, hint: "Look at the first letter.", example: "M" },
  { lesson: "57", width: 390, hint: "Consider the meaning of each situation.", example: null },
]) {
  test(`lesson ${item.lesson} separates instruction and learning language`, async ({ page }) => {
    await page.setViewportSize({ width: item.width, height: 900 });
    await page.goto("/learn");
    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await openArchiveLesson(page, `Open Lesson ${item.lesson}`);
    const hintButton = page.getByRole("button", { name: "Show hint" });
    await hintButton.focus();
    await page.keyboard.press("Enter");
    const instruction = page.locator('span[lang="en"]').filter({ hasText: item.hint });
    await expect(instruction).toBeVisible();
    if (item.example) await expect(instruction.locator('[lang="ms-MY"]')).toHaveText(item.example);
    if (item.lesson === "04" || item.lesson === "57")
      await expect(page.locator(".context-puzzle__item > span").first()).toHaveAttribute("lang", "en-MY");
    if (item.lesson === "05")
      await expect(page.locator(".word-form-meaning > fieldset .situation-puzzle__choice > span").first()).toHaveAttribute("lang", "en-MY");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(item.width);
    if (process.env.UX07_CAPTURE === "1") {
      await mkdir("artifacts/UX-07/captures", { recursive: true });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/UX-07/captures/lesson-${item.lesson}-${item.width}.png`, fullPage: true, animations: "disabled" });
    }
  });
}
