import { expect, test } from "@playwright/test";

test("review follows the due queue and confirms a deferral", async ({ page }) => {
  await page.goto("http://127.0.0.1:4174/artifacts/VS-05/preview.html");
  await expect(page.getByText("Position 1 of 5 · 5 due")).toBeVisible();
  await expect(page.getByText(/Due 4 Jan 2026 at 16:00 America\/New_York/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Check answer" })).toBeDisabled();
  await page.getByLabel("Your reply").fill("A synthetic response");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Review feedback" })).toBeFocused();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Position 2 of 5 · 4 due")).toBeVisible();
  await page.getByRole("button", { name: "Defer today" }).click();
  await expect(page.getByRole("heading", { name: "Review deferred" })).toBeVisible();
  await expect(page.getByRole("status")).toContainText("20:00 America/New_York");
});
test("single item reaches empty and before boundary stays empty", async ({ page }) => {
  const url = "http://127.0.0.1:4174/artifacts/VS-05/preview.html";
  await page.goto(url + "?before");
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();
  await page.goto(url + "?single");
  await page.getByLabel("Your reply").fill("A synthetic response");
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();
  await page.getByRole("button", { name: "Back to today" }).click();
  await expect(page.getByRole("heading", { name: "Today" })).toBeVisible();
});
test("review controls support keyboard and narrow reflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("http://127.0.0.1:4174/artifacts/VS-05/preview.html");
  await page.getByLabel("Your reply").focus();
  await expect(page.getByLabel("Your reply")).toBeFocused();
  const geometry = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth, content: document.documentElement.scrollWidth,
    height: document.querySelector("button")!.getBoundingClientRect().height,
  }));
  expect(geometry.content).toBeLessThanOrEqual(geometry.viewport);
  expect(geometry.height).toBeGreaterThanOrEqual(44);
});
