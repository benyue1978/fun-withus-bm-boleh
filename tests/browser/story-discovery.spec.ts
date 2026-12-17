import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1440]) {
  test(`Explore keyboard and filters at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://127.0.0.1:4174/learn/explore");
    await expect(page.getByRole("heading", { name: "Explore stories" })).toBeVisible();
    await page.getByRole("searchbox", { name: "Search stories" }).focus();
    await page.keyboard.type("missing");
    await expect(page.getByText(/No stories match your search|Complete a lesson to unlock its story/)).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("searchbox")).toHaveValue("");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole("button", { name: "Open saved phrases" }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/learn\/pocket/);
  });
}
