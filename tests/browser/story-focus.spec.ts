import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`story keyboard focus survives pending writes and retries at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("http://127.0.0.1:4174/tests/browser/story-focus.html");
    const heading = page.getByRole("heading", { name: "At the morning stall" });
    const openRetry = page.getByRole("button", { name: "Retry story progress" });
    await expect(openRetry).toBeVisible();
    await openRetry.focus();
    await page.keyboard.press("Enter");
    await expect(heading).toBeFocused();
    const save = page.getByRole("button", { name: "Save to Pocket" });
    await expect(save).toBeEnabled();
    await save.focus();
    await page.keyboard.press("Enter");
    await expect(save).toHaveAttribute("aria-disabled", "true");
    await expect(save).toBeFocused();
    const retry = page.getByRole("button", { name: "Retry save" });
    await expect(retry).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(retry).toHaveAttribute("aria-disabled", "true");
    await expect(page.getByRole("button", { name: "Undo save" })).toBeFocused();
    await expect(page.getByText("Saved to Pocket.", { exact: true })).toBeVisible();
  });
}
