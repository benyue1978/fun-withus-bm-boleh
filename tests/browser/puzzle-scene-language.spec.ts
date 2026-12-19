import { mkdir, readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openArchiveLesson } from "./archive-helpers";
import { selectResponse, stepsFor } from "./current-pack";

test.use({ baseURL: "http://127.0.0.1:4189" });
const pack = JSON.parse(await readFile("artifacts/LANG-FIX-04-BUILD/candidate/pack.json", "utf8")) as {
  puzzleInstances: { id: string; prompt: string; learningLocale: string; authoringLocale: string }[];
};

for (const lesson of [1, 3, 4, 5, 57]) {
  for (const width of [320, 390, 768, 1440]) {
    test(`Lesson ${lesson} context language at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/learn");
      await page.getByRole("button", { name: "Archive" }).click();
      await openArchiveLesson(page, `Open Lesson ${String(lesson).padStart(2, "0")}`);
      const puzzle = pack.puzzleInstances.find(p => p.id === `l${String(lesson).padStart(2, "0")}-puzzle`)!;
      const heading = page.getByRole("heading", { name: lesson === 57 ? "Lesson focus" : "Lesson theme" });
      await expect(heading).toBeVisible();
      const text = heading.locator("..").locator("p");
      await expect(text).toHaveText(puzzle.prompt);
      await expect(text).toHaveAttribute("lang", lesson === 57 ? puzzle.authoringLocale : puzzle.learningLocale);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      if (process.env.SCENE_CAPTURE === "1" && [320, 390, 768, 1440].includes(width)) {
        await mkdir("artifacts/UI-05/captures", { recursive: true });
        await page.screenshot({ path: `artifacts/UI-05/captures/l${lesson}-${width}.png`, fullPage: true, animations: "disabled" });
      }
      const first = stepsFor(lesson)[0];
      await selectResponse(page, first);
      await page.getByRole("button", { name: "Check answer" }).click();
      await expect(page.getByRole("heading", { name: /^That (fits the (situation|contexts|sentence)|meaning fits)$/ })).toBeFocused();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      await expect(page.getByText("Step 2 of 8")).toBeVisible();
      await expect(heading).toBeVisible();
    });
  }
}
