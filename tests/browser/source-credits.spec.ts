import { expect, test } from "@playwright/test";

test.use({ baseURL: process.env.ATTR01_BASE_URL ?? "http://127.0.0.1:4189" });

test("credits are searchable and keyboard accessible offline at responsive widths", async ({ page, context }) => {
  await page.goto("/learn");
  await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  const link = page.getByRole("link", { name: "Source credits" });
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Source credits" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Source credits" })).toBeVisible();
  const search = page.getByRole("searchbox", { name: "Search sources" });
  await search.focus();
  await search.fill("TALPCo");
  await expect(page.getByRole("status").filter({ hasText: /sources? found/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /CC BY 4.0/ }).first()).toHaveAttribute("href", /creativecommons.org\/licenses\/by\/4.0/);
  await search.fill("Pawa");
  const pawa = page.locator(".source-credits > ul > li").filter({ hasText: "Soalan Akhir Tahun Matematik Tahun 2" });
  await expect(pawa).toContainText("Brand name, logo, pet and characters are excluded");
  await expect(pawa.getByRole("link", { name: /CC BY 4.0/ })).toHaveAttribute("href", /creativecommons.org/);
  await expect(pawa.getByRole("link", { name: /CC BY-SA 4.0/ })).toHaveAttribute("href", /creativecommons.org/);
  const changes = page.getByText("Exercise format changes", { exact: true });
  await changes.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Lesson 02 · word meaning to situational choice/)).toBeVisible();
  await page.keyboard.press("Enter");
  await search.fill("no such source 927431");
  await expect(page.getByText("0 sources found")).toBeVisible();
  await search.fill("");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(search).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
    if (process.env.ATTR01_CAPTURE) await page.screenshot({ path: `artifacts/ATTR-01/credits-${width}.png` });
  }
  await page.getByRole("button", { name: "Show more sources" }).click();
  await expect(page.locator(".source-credits > ul > li")).toHaveCount(40);
  await page.getByRole("button", { name: "Back to today" }).click();
  await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
});
