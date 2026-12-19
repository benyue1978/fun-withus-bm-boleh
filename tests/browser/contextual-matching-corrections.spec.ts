import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openArchiveLesson } from "./archive-helpers";
import { selectResponse, stepsFor } from "./current-pack";

test.use({ baseURL: "http://127.0.0.1:4189" });

for (const [day, contexts] of [
  [32, ["Identify a price reduction.", "Identify a fixed price."]],
  [46, ["Identify another option.", "State that it has been confirmed."]],
] as const) {
  for (const width of [320, 390, 768, 1440]) {
    test(`Lesson ${day} presents corrected matching contexts offline at ${width}px`, async ({ page, context }) => {
      await page.setViewportSize({ width, height: 900 });
      test.setTimeout(120_000);
      await page.goto("/learn");
      await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
      await page.getByRole("button", { name: "Archive" }).click();
      await openArchiveLesson(page, `Open Lesson ${day}`);
      const steps = stepsFor(day);
      for (const [index, step] of steps.entries()) {
        await expect(page.getByText(`Step ${index + 1} of 8`)).toBeVisible();
        if (index === 5) {
          await expect(page.getByText(contexts[0], { exact: true })).toBeVisible();
          await context.setOffline(true);
        }
        if (index === 6) await expect(page.getByText(contexts[1], { exact: true })).toBeVisible();
        if (index === 5 || index === 6) {
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
          await expect(page.getByRole("combobox").first()).toBeEnabled();
          if (process.env.LANG_FIX_03_CAPTURE === "1" &&
            ((day === 32 && ((width === 320 && index === 5) || (width === 390 && index === 6))) ||
             (day === 46 && ((width === 768 && index === 5) || (width === 1440 && index === 6))))) {
            await mkdir("artifacts/LANG-FIX-03-BUILD/captures", { recursive: true });
            await page.screenshot({ path: `artifacts/LANG-FIX-03-BUILD/captures/l${day}-step-${index + 1}-${width}.png`, fullPage: true });
          }
        }
        await selectResponse(page, step);
        await page.getByRole("button", { name: "Check answer" }).click();
        await expect(page.getByRole("heading", { name: "That fits the contexts" })).toBeFocused();
        await page.getByRole("button", { name: "Continue", exact: true }).click();
      }
      await expect(page.getByRole("button", { name: "Finish edition" })).toBeVisible();
    });
  }
}
