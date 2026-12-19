import { openArchiveLesson } from "./archive-helpers";
import { expect, test } from "@playwright/test";

const base = process.env.JOUR01_BASE_URL ?? "http://127.0.0.1:4174";

for (const width of [320, 390, 768, 1440]) {
  test(`personal learning path and archive at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.setFixedTime(new Date("2026-12-17T00:00:00Z"));
    await page.goto(base + "/learn");
    await expect(page.getByRole("heading", { name: "Your learning path" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.getByRole("button", { name: "Archive" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Archive" })).toBeFocused();
    await expect(page.getByRole("listitem", { includeHidden: true })).toHaveCount(30);
    await openArchiveLesson(page, "Open Lesson 02");
    await expect(page.getByRole("heading", { name: "Word form and meaning" })).toBeVisible();
    await page.getByRole("button", { name: "Show hint" }).click();
    await page.getByRole("button", { name: "Return to route" }).click();
    await page.getByRole("button", { name: "Archive" }).click();
    await openArchiveLesson(page, "Resume Lesson 02");
    await expect(page.getByText("Hint 1 of 2")).toBeVisible();
  });
}

test("finishing a lesson advances without waiting for a date", async ({ page, context }) => {
  await page.clock.setFixedTime(new Date("2026-12-17T00:00:00Z"));
  await page.goto(base + "/learn");
  await page.getByRole("button", { name: "Start lesson" }).click();
  for (let i = 0; i < 5; i++) {
    await page.getByRole("radio", { name: /Synthetic correct choice/ }).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
  }
  await expect(page.getByRole("heading", { name: "Synthetic Spark 1" })).toBeVisible();
  await page.getByRole("button", { name: "Finish edition" }).click();
  await expect(page.getByRole("heading", { name: "Lesson 02" })).toBeVisible();
  await page.getByRole("button", { name: "Start lesson" }).click();
  await expect(page.getByRole("heading", { name: "Word form and meaning" })).toBeVisible();
  await context.setOffline(true);
  try {
    await page.getByRole("radio", { name: /Synthetic correct choice/ }).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That meaning fits" })).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Return to route" }).click();
    await expect(page.getByRole("heading", { name: "Lesson 02" })).toBeVisible();
  } finally { await context.setOffline(false); }
});

test("unknown lessons cannot be opened directly", async ({ page }) => {
  await page.goto(base + "/learn/puzzle?edition=missing-edition");
  await expect(page.getByRole("heading", { name: "Your learning path" })).toBeVisible();
  await expect(page.getByRole("radio")).toHaveCount(0);
  await expect(page).toHaveURL(/\/learn$/);
});

test("the learner root stays independent of the smoke route and calendar", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-01-01T00:00:00Z"));
  await page.goto(base + "/tests/browser/fixtures/journey-injected.html");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
  await page.getByRole("button", { name: "Start lesson" }).click();
  await expect(page.getByRole("heading", { name: "Situation and register" })).toBeVisible();
  await page.goto(base + "/tests/browser/fixtures/journey-injected.html?path=smoke");
  await expect(page).toHaveURL(/\/smoke$/);
  await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
});

test("matching lesson persists selected pairs and resumes", async ({ page }) => {
  await page.goto(base + "/learn/archive");
  await openArchiveLesson(page, "Open Lesson 04");
  await expect(page.getByRole("heading", { name: "Match context and expression" })).toBeVisible();
  const choices = page.getByRole("combobox");
  await choices.nth(0).selectOption("edition-04-step-1-expression-1");
  await page.getByRole("button", { name: "Return to route" }).click();
  await page.getByRole("button", { name: "Archive" }).click();
  await openArchiveLesson(page, "Resume Lesson 04");
  await expect(page.getByRole("combobox").nth(0)).toHaveValue("edition-04-step-1-expression-1");
});
