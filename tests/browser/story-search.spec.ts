import { expect, test } from "@playwright/test";

for (const width of [390, 1280]) {
  test(`story text search works with keyboard offline at ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://127.0.0.1:4174/tests/browser/story-search.html");
    const search = page.getByRole("searchbox", { name: "Search stories" });
    await expect(search).toBeVisible();
    await context.setOffline(true);
    await search.focus(); await page.keyboard.type("sayur");
    await expect(page.getByRole("status").filter({ hasText: "1 story found" })).toBeVisible();
    await expect(page.locator(".story-match-snippet mark")).toHaveText("sayur");
    const read = page.getByRole("button", { name: "Read story: Di pasar" });
    await read.focus(); await page.keyboard.press("Enter");
    await expect(page.getByText("Selected Di pasar")).toBeVisible();
    await search.fill("missing");
    await expect(page.getByText("No stories match your search.")).toBeVisible();
    await search.fill("read");
    await expect(page.locator(".story-match-snippet mark")).toHaveText("read");
    await expect(page.getByRole("button", { name: "Read story: Di rumah" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
