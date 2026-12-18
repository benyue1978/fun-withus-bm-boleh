import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

for (const width of [320, 390, 768, 1440]) {
  test(`topic practice is usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("http://127.0.0.1:4174/tests/browser/topic-practice.html");
    await expect(page.getByRole("heading", { name: "Practice by topic" })).toBeVisible();
    if (process.env.CAPTURE_LONG01) {
      await mkdir("artifacts/LONG-01/captures", { recursive: true });
      await page.screenshot({ path: `artifacts/LONG-01/captures/topics-${width}.png`, fullPage: true });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const start = page.getByRole("button", { name: /^Start challenge:/ });
    await start.focus(); await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "A new situation" })).toBeFocused();
    await expect(page.getByText("Order tea at the stall.")).toBeVisible();
    if (process.env.CAPTURE_LONG01) await page.screenshot({ path: `artifacts/LONG-01/captures/challenge-${width}.png`, fullPage: true });
    await page.getByLabel("Your reply").fill("Teh, sila.");
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "Practice feedback" })).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByLabel("Your reply").fill("How much?");
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "Compare your reply" })).toBeFocused();
    await page.getByRole("button", { name: "Needs practice" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: "Challenge complete" })).toBeFocused();
  });
}
