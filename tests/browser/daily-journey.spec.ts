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
