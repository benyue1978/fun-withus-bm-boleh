import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const boundary = new Date("2027-01-31T16:00:00.000Z");
const dev = "http://127.0.0.1:4174";

for (const width of [390, 1440]) {
  test(`first stop boundary and keyboard journey at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.clock.setFixedTime(new Date(boundary.getTime() - 1));
    await page.goto(dev + "/learn/puzzle");
    await expect(page.getByRole("heading", { name: "The route opens 1 Feb 2027" })).toBeVisible();
    await expect(page.getByRole("radio")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Start today’s route" })).toHaveCount(0);
    const capture = async (name: string) => {
      if (process.env.VS02_CAPTURE !== "1") return;
      await mkdir("artifacts/VS-02/journey", { recursive: true });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/VS-02/journey/${width}-${name}.png`, fullPage: true });
    };
    await capture("before-release");
    await page.clock.setFixedTime(boundary);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(page.getByRole("heading", { name: "Your first stop" })).toBeVisible();
    await capture("at-release");
    await page.getByRole("button", { name: "Start today’s route" }).click();
    await expect(page.getByRole("heading", { name: "Situation and register" })).toBeFocused();
    await expect(page.getByRole("button", { name: "Check answer" })).toBeDisabled();
    await capture("puzzle");
    const wrong = page.getByRole("radio", { name: /Synthetic distractor/ });
    await wrong.focus();
    await page.keyboard.press("Space");
    await expect(wrong).toBeChecked();
    await page.getByRole("button", { name: "Show hint" }).click();
    await page.getByRole("button", { name: "Reveal a little more" }).click();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page).toHaveURL(/\/learn\/feedback$/);
    await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
    await capture("retry-feedback");
    await page.getByRole("button", { name: "Retry" }).click();
    await expect(page).toHaveURL(/\/learn\/puzzle$/);
    await page.getByRole("radio", { name: /Synthetic correct choice/ }).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeFocused();
    await capture("accepted-feedback");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page).toHaveURL(/\/learn\/puzzle$/);
    await expect(page.getByText("Step 2 of 5")).toBeVisible();
    await page.getByRole("button", { name: "Return to route" }).click();
    await expect(page.getByRole("heading", { name: "Your first stop" })).toBeVisible();
  });
}

test("the route unlocks at pack midnight while the page stays open", async ({ page }) => {
  await page.clock.install({ time: new Date(boundary.getTime() - 2_000) });
  await page.goto(dev + "/learn");
  await expect(page.getByRole("heading", { name: "The route opens 1 Feb 2027" })).toBeVisible();
  await page.clock.fastForward(2_000);
  await expect(page.getByRole("heading", { name: "Your first stop" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start today’s route" })).toBeVisible();
});

test("unavailable development data offers a safe exit", async ({ page }) => {
  await page.clock.setFixedTime(boundary);
  await page.route("**/evaluator-manifest.v1.2.0.json", route => route.fulfill({ status: 503 }));
  await page.goto(dev + "/learn/puzzle");
  await expect(page.getByRole("alert")).toContainText("This puzzle is unavailable");
  await page.getByRole("button", { name: "Return to route" }).click();
  await expect(page.getByRole("heading", { name: "Your first stop" })).toBeVisible();
});

test("production keeps the synthetic puzzle unavailable", async ({ page }) => {
  await page.clock.setFixedTime(boundary);
  await page.goto("/learn/puzzle");
  await expect(page.getByRole("alert")).toContainText("This puzzle is unavailable");
  await expect(page.getByRole("radio")).toHaveCount(0);
  await page.getByRole("button", { name: "Return to route" }).click();
  await expect(page.getByText("This route is unavailable until an accepted content pack is connected.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Start today’s route" })).toHaveCount(0);
});
