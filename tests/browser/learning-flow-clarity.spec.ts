import { mkdir } from "node:fs/promises";
import process from "node:process";
import { expect, test } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4189" });

for (const width of [320, 390, 768, 1440]) {
  test(`first lesson keeps navigation and feedback clear at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/learn");
    await expect(page.getByText("Offline content is ready.")).toHaveCount(0);
    await page.getByRole("button", { name: "Start lesson" }).click();
    const back = page.getByRole("button", { name: "Back to learning path" });
    await expect(back).toBeVisible();
    await expect(page.getByText("See a similar situation")).toBeVisible();
    await expect(page.getByText("Offline content is ready.")).toHaveCount(0);
    await page.getByRole("radio", { name: /helo$/ }).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    await expect(page.getByText("hello", { exact: true })).toBeVisible();
    await expect(page.getByText("Pilihan ini sepadan dengan maksud yang diminta.")).toHaveCount(0);
    const feedback = await page.locator(".situation-puzzle__feedback").boundingBox();
    const navigation = await back.boundingBox();
    expect(navigation!.y + navigation!.height).toBeLessThan(feedback!.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (process.env.UX06_CAPTURE === "1") {
      await mkdir("artifacts/UX-06/captures", { recursive: true });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/UX-06/captures/feedback-${width}.png`, fullPage: true, animations: "disabled" });
    }
    await back.click();
    await expect(page.getByRole("heading", { name: "Your learning path" })).toBeVisible();
    await page.getByRole("button", { name: "Resume lesson" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(page.getByText("Step 2 of 8")).toBeVisible();
  });
}
