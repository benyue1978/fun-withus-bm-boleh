import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.env.JOUR01_BASE_URL ?? "http://127.0.0.1:4174";
const capture = async (page: import("@playwright/test").Page, name: string) => {
  if (process.env.JOUR01_CAPTURE !== "1") return;
  await mkdir("artifacts/JOUR-01/captures", { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `artifacts/JOUR-01/captures/${name}.png`, fullPage: true });
};

for (const width of [320, 390, 768, 1440]) {
  test(`missed-week route and archive at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.setFixedTime(new Date("2027-02-09T16:00:00Z"));
    await page.goto(base + "/learn");
    await expect(page.getByRole("heading", { name: "Your daily route" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Day 10" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Catch up · Day 01" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await capture(page, `today-${width}`);
    await page.getByRole("button", { name: "Archive" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Archive" })).toBeFocused();
    await expect(page.getByRole("listitem")).toHaveCount(10);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await capture(page, `archive-${width}`);
    await page.getByRole("button", { name: "Open Day 02" }).click();
    await expect(page.getByRole("heading", { name: "Word form and meaning" })).toBeVisible();
    await page.getByRole("button", { name: "Show hint" }).click();
    await page.getByRole("button", { name: "Return to route" }).click();
    await page.getByRole("button", { name: "Archive" }).click();
    await page.getByRole("button", { name: "Resume Day 02" }).click();
    await expect(page.getByText("Hint 1 of 2")).toBeVisible();
  });
}

test("catch-up completes the oldest stop and advances without blocking the current stop", async ({ page, context }) => {
  await page.clock.setFixedTime(new Date("2027-02-09T16:00:00Z"));
  await page.goto(base + "/learn");
  await page.getByRole("button", { name: "Open catch-up stop" }).click();
  for (let i = 0; i < 5; i++) {
    await page.getByRole("radio", { name: /Synthetic correct choice/ }).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
  }
  await expect(page.getByRole("heading", { name: "Synthetic Spark 1" })).toBeVisible();
  await page.getByRole("button", { name: "Finish edition" }).click();
  await expect(page.getByRole("heading", { name: "Catch up · Day 02" })).toBeVisible();
  await page.getByRole("button", { name: "Open catch-up stop" }).click();
  await expect(page.getByRole("heading", { name: "Word form and meaning" })).toBeVisible();
  await context.setOffline(true);
  try {
    const choice = page.getByRole("radio", { name: /Synthetic correct choice/ });
    await choice.click();
    await expect(choice).toBeChecked();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That meaning fits" })).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("button", { name: "Return to route" }).click();
    await expect(page.getByRole("heading", { name: "Catch up · Day 02" })).toBeVisible();
  } finally { await context.setOffline(false); }
});

test("a released sentence stop resumes its pinned step from Archive", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-02-03T00:00:00Z"));
  await page.goto(base + "/learn/archive");
  await page.getByRole("button", { name: "Open Day 03" }).click();
  await expect(page.getByRole("heading", { name: "Arrange the sentence" })).toBeVisible();
  await page.getByRole("button", { name: "Move Synthetic segment 1 down" }).click();
  await page.getByRole("button", { name: "Move Synthetic segment 1 up" }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That fits the sentence" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Step 2 of 5")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Step 2 of 5")).toBeVisible();
  await page.getByRole("button", { name: "Return to route" }).click();
  await page.getByRole("button", { name: "Archive" }).click();
  await page.getByRole("button", { name: "Resume Day 03" }).click();
  await expect(page.getByText("Step 2 of 5")).toBeVisible();
});

test("future and unknown stops cannot be opened by a direct URL", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-02-02T00:00:00Z"));
  for (const id of ["edition-30", "missing-edition"]) {
    await page.goto(base + "/learn/puzzle?edition=" + id);
    await expect(page.getByRole("heading", { name: "Your daily route" })).toBeVisible();
    await expect(page.getByRole("radio")).toHaveCount(0);
    await expect(page).toHaveURL(/\/learn$/);
  }
});

test("an injected source opens the learner root and keeps the smoke route separate", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-02-01T00:00:00Z"));
  await page.goto(base + "/tests/browser/fixtures/journey-injected.html");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { name: "Your daily route" })).toBeVisible();
  await page.getByRole("button", { name: "Open current stop" }).click();
  await expect(page.getByRole("heading", { name: "Situation and register" })).toBeVisible();
  await page.goto(base + "/tests/browser/fixtures/journey-injected.html?path=smoke");
  await expect(page).toHaveURL(/\/smoke$/);
  await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
});

test("injected route shows pre-release and Day 30 backlog without a Day 31", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.clock.setFixedTime(new Date("2027-01-31T15:59:59.999Z"));
  await page.goto(base + "/tests/browser/fixtures/journey-injected.html");
  await expect(page.getByRole("heading", { name: "The route has not opened yet" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open current stop" })).toHaveCount(0);
  await capture(page, "injected-pre-release-390");
  await page.clock.setFixedTime(new Date("2027-03-02T00:00:00Z"));
  // Reopen the fixture to inject the source at the learner root.
  await page.goto(base + "/tests/browser/fixtures/journey-injected.html");
  await expect(page.getByRole("heading", { name: "Day 30" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Catch up · Day 01" })).toBeVisible();
  await expect(page.getByText("Day 31")).toHaveCount(0);
  await page.setViewportSize({ width: 1440, height: 900 });
  await capture(page, "injected-day30-backlog-1440");
});

test("a released matching stop persists its selected pairs and resumes", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-02-04T00:00:00Z"));
  await page.goto(base + "/learn/archive");
  await page.getByRole("button", { name: "Open Day 04" }).click();
  await expect(page.getByRole("heading", { name: "Match context and expression" })).toBeVisible();
  const choices = page.getByRole("combobox");
  await choices.nth(0).selectOption("edition-04-step-1-expression-1");
  await expect(choices.nth(0)).toHaveValue("edition-04-step-1-expression-1");
  await page.getByRole("button", { name: "Return to route" }).click();
  await page.getByRole("button", { name: "Archive" }).click();
  await page.getByRole("button", { name: "Resume Day 04" }).click();
  await expect(page.getByRole("combobox").nth(0)).toHaveValue("edition-04-step-1-expression-1");
});
