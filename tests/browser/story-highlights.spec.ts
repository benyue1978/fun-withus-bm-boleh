import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`story highlight exploration and persisted revisit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("http://127.0.0.1:4174/tests/browser/story-highlights.html");
    await expect(page.getByRole("heading", { name: "At the morning stall" })).toBeVisible();
    await page.getByText("Highlighted word list").click();
    const seller = page.getByRole("button", { name: "Penjual" }).last();
    await expect(seller).toHaveCSS("min-height", "44px");
    await seller.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("seller", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Save to Pocket" })).toBeEnabled();
    await page.getByRole("button", { name: "Save to Pocket" }).click();
    await expect(page.getByRole("status")).toHaveText("Saved to Pocket.");
    await page.reload();
    await page.getByRole("button", { name: "Penjual" }).click();
    await expect(page.getByText("seller", { exact: true })).toBeVisible();
    await expect(page.getByRole("status")).toHaveText("Saved to Pocket.");
    await page.getByRole("button", { name: "dibungkus" }).click();
    await expect(page.getByText("to be wrapped for takeaway")).toBeVisible();
    await expect(page.getByRole("status")).toHaveText("Not saved to Pocket.");
  });
}
