import { expect, test } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4189" });
for (const width of [320, 390, 768, 1440]) {
  test(`first lesson explains hints and rejection at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/learn");
    await page.getByRole("button", { name: "Start lesson" }).click();
    await page.getByRole("button", { name: "Show hint" }).click();
    await expect(page.getByText("Think of a greeting when a friend joins a call.")).toBeVisible();
    await page.getByRole("button", { name: "Reveal a little more" }).click();
    await expect(page.getByText(/Look for a phrase with 1 word/)).toBeVisible();
    await page.getByRole("radio", { name: /jumpa lagi/i }).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
    await expect(page.getByText(/Helo means hello when you start speaking/)).toBeVisible();
    await page.getByRole("button", { name: "Retry" }).click();
    await page.getByRole("radio", { name: /helo/i }).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText(/Step 2 of 8/)).toBeVisible();
    await expect(page.getByText(/Helo means hello when you start speaking/)).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
