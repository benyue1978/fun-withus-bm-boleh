import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openArchiveLesson } from "./archive-helpers";
import { selectResponse, stepsFor } from "./current-pack";

test.use({ baseURL: "http://127.0.0.1:4189" });

for (const [lesson, stepNumber, prompt] of [
  [1, 4, "Which phrase means “good evening”?"],
  [43, 2, "Which word means “event” in general?"],
] as const) {
  for (const width of [320, 390, 768, 1440]) {
    test(`Lesson ${lesson} clarified prompt at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/learn");
      await page.getByRole("button", { name: "Archive" }).click();
      await openArchiveLesson(page, `Open Lesson ${String(lesson).padStart(2, "0")}`);
      const steps = stepsFor(lesson);
      for (let index = 0; index < stepNumber - 1; index++) {
        await selectResponse(page, steps[index]);
        await page.getByRole("button", { name: "Check answer" }).click();
        await page.getByRole("button", { name: "Continue", exact: true }).click();
      }
      await expect(page.getByText(prompt, { exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      if (process.env.LANG_FIX_04_CAPTURE === "1") {
        await mkdir("artifacts/LANG-FIX-04-BUILD/captures", { recursive: true });
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: `artifacts/LANG-FIX-04-BUILD/captures/l${lesson}-step-${stepNumber}-${width}.png`,
          fullPage: true, animations: "disabled" });
      }
      await selectResponse(page, steps[stepNumber - 1]);
      await page.getByRole("button", { name: "Check answer" }).click();
      await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeFocused();
    });
  }
}
