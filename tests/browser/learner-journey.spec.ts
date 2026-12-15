import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";

const boundary = new Date("2027-01-31T16:00:00.000Z");

for (const width of [390, 1440]) {
  test(`first stop boundary and keyboard journey at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.clock.setFixedTime(new Date(boundary.getTime() - 1));
    await page.goto("/learn/puzzle");
    await expect(page.getByRole("heading", { name: "The route opens 1 Feb 2027" })).toBeVisible();
    await expect(page.getByRole("radio")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Start today’s route" })).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    const capture = async (name: string) => {
      if (process.env.VS01_CAPTURE !== "1") return;
      mkdirSync("artifacts/VS-01/captures", { recursive: true });
      await page.screenshot({ path: `artifacts/VS-01/captures/${width}-${name}.png`, fullPage: true });
    };
    await capture("before-release");
    await page.clock.setFixedTime(boundary);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(page.getByRole("heading", { name: "Your first stop" })).toBeVisible();
    await capture("at-release");
    await page.getByRole("button", { name: "Start today’s route" }).click();
    await expect(page.getByRole("heading", { name: "A morning greeting" })).toBeFocused();
    await expect(page.getByRole("button", { name: "Check answer" })).toBeDisabled();
    await capture("puzzle");
    const wrong = page.getByRole("radio", { name: "Selamat malam." });
    await wrong.focus();
    await page.keyboard.press("Space");
    await expect(wrong).toBeChecked();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
    await expect(page.getByText(/evening greeting/)).toBeVisible();
    await capture("retry-feedback");
    await page.getByRole("button", { name: "Retry question" }).click();
    await page.getByRole("radio", { name: "Selamat pagi." }).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeFocused();
    await capture("accepted-feedback");
    await page.getByRole("button", { name: "Back to Today" }).click();
    await expect(page.getByRole("heading", { name: "Your first stop" })).toBeVisible();
  });
}

test("the route unlocks at pack midnight while the page stays open", async ({ page }) => {
  await page.clock.install({ time: new Date(boundary.getTime() - 2_000) });
  await page.goto("/learn");
  await expect(page.getByRole("heading", { name: "The route opens 1 Feb 2027" })).toBeVisible();
  await page.clock.fastForward(2_000);
  await expect(page.getByRole("heading", { name: "Your first stop" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start today’s route" })).toBeVisible();
});
