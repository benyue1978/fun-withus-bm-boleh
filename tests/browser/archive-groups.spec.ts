import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1440]) {
  test(`curriculum groups remain usable at ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://127.0.0.1:4187/learn");
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.getByRole("button", { name: "Start lesson" }).click();
    await page.getByRole("button", { name: "Show hint" }).click();
    await page.getByRole("button", { name: "Back to learning path" }).click();
    await page.getByRole("button", { name: "Archive", exact: true }).click();
    const groups = page.locator("details.archive-group");
    await expect(groups.first()).toHaveAttribute("open", "");
    await expect(page.getByRole("button", { name: "Resume Lesson 01" })).toBeVisible();
    const last = groups.last().locator("summary");
    await last.focus();
    await page.keyboard.press("Enter");
    await expect(groups.last()).toHaveAttribute("open", "");
    await page.keyboard.press("Space");
    await expect(groups.last()).not.toHaveAttribute("open", "");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Archive" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Resume Lesson 01" })).toBeVisible();
    await page.getByRole("button", { name: "Resume Lesson 01" }).click();
    await expect(page.getByText("Hint 1 of 2")).toBeVisible();
    await context.setOffline(false);
  });
}
