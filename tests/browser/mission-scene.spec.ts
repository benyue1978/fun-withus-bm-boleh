import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test.use({ baseURL: "http://127.0.0.1:4188" });

for (const width of [320, 390, 768, 1440]) {
  test(`illustrated mission and keyboard entry at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/learn");
    const mission = page.getByRole("region", { name: "Current lesson" });
    await expect(mission).toBeVisible();
    await expect(mission.getByRole("heading", { name: /Lesson \d+/ })).toBeVisible();
    await expect(mission.locator(".mission-scene img")).toHaveAttribute("alt", "");
    await expect(page.locator('[aria-current="step"]')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    if (process.env.VIS01_CAPTURE === "1") {
      await mkdir("artifacts/VIS-01/captures", { recursive: true });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/VIS-01/captures/entry-${width}.png`, fullPage: true });
    }
    const start = mission.getByRole("button", { name: "Start lesson" });
    for (let i = 0; i < 20 && !await start.evaluate(el => el === document.activeElement); i++)
      await page.keyboard.press("Tab");
    await expect(start).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(mission).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Back to learning path" })).toBeVisible();
  });
}

test("mission returns focus and resumes after an offline reload", async ({ page, context }) => {
  await page.goto("/learn");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.getByRole("button", { name: "Start lesson" }).click();
  await page.getByRole("button", { name: "Show hint" }).click();
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back to learning path" }).click();
  await expect(page.getByRole("heading", { name: "Your learning path" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Resume lesson" })).toBeVisible();
  await context.setOffline(true);
  try {
    await page.reload();
    await page.getByRole("button", { name: "Resume lesson" }).click();
    await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
  } finally { await context.setOffline(false); }
});
