import { expect, test, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";

test.use({ baseURL: "http://127.0.0.1:4187" });

async function capture(page: Page, name: string) {
  if (process.env.PACK01_CAPTURE !== "1") return;
  await mkdir("artifacts/PACK-01/captures", { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `artifacts/PACK-01/captures/${name}.png`, fullPage: true, animations: "disabled" });
}

test("gated production journey plays, reads, saves and recovers offline", async ({ page, context }) => {
  await page.clock.setFixedTime(new Date("2027-02-01T02:00:00Z"));
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your daily route" })).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const manifest = await page.evaluate(async () => (await fetch("/offline-manifest.json")).json());
  expect(manifest.packFormat).toBe("learner-projection");
  expect(manifest.packPath).toMatch(/^content\/learner\/projection-[a-f0-9]{64}\.json$/);
  expect(manifest.files.some((file: { path: string }) => file.path.includes("smoke-pack"))).toBe(false);
  await page.getByRole("button", { name: "Open current stop" }).click();
  for (let step = 0; step < 5; step++) {
    await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
    if (step === 0) {
      await page.getByRole("button", { name: "Show hint" }).click();
      await page.getByRole("radio").nth(1).check();
      await page.getByRole("button", { name: "Check answer" }).click();
      await page.getByRole("button", { name: "Retry", exact: true }).click();
    }
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  await expect(page.getByRole("button", { name: "Save to Pocket" })).toBeVisible();
  await capture(page, "spark-390");
  await page.getByRole("button", { name: "Save to Pocket" }).click();
  await expect(page.getByText("Saved to Pocket.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Finish edition" }).click();
  await page.getByRole("button", { name: "Archive" }).click();
  await expect(page.getByRole("heading", { name: "Archive" })).toBeVisible();
  await page.getByRole("button", { name: /Read story Day 01/ }).click();
  await expect(page.getByRole("button", { name: "Undo save" })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("button", { name: "Undo save" })).toBeVisible();
  await page.getByRole("button", { name: "Back to today" }).click();
  await page.clock.setFixedTime(new Date("2027-02-01T21:00:00Z"));
  await page.getByRole("button", { name: "Review due words" }).click();
  await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeVisible();
  await capture(page, "review-390");
  await page.getByLabel("Your reply").fill("Synthetic response model.");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Review feedback" })).toBeVisible();
});

test("a corrupted learner asset fails closed before showing the route", async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  await page.route("**/content/learner/projection-*.json", route => route.fulfill({ status: 200, body: "{}" }));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Route unavailable" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open current stop" })).toHaveCount(0);
  await context.close();
});

test("the neutral smoke route remains separate from the learner landing", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-02-01T02:00:00Z"));
  await page.goto("/smoke");
  await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open current stop" })).toHaveCount(0);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Your daily route" })).toBeVisible();
});

for (const width of [320, 390, 768, 1440]) {
  test(`production route and keyboard navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.setFixedTime(new Date("2027-02-01T02:00:00Z"));
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Your daily route" })).toBeVisible();
    await capture(page, `today-${width}`);
    await page.getByRole("button", { name: "Open current stop" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: "Check answer" })).toBeVisible();
    await expect(page.getByRole("radio").first()).toBeVisible();
    await capture(page, `puzzle-${width}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    expect(await page.locator("body").innerText()).not.toMatch(/agent-review-pending|release-eligible|reviewerQualification|actorId/);
    expect(await page.locator("body").ariaSnapshot()).not.toMatch(/agent-review-pending|release-eligible|reviewerQualification|actorId/);
  });
}

for (const [day, heading, feedback] of [
  ["02", "Word form and meaning", "That meaning fits"],
  ["03", "Arrange the sentence", "That fits the sentence"],
  ["04", "Match context and expression", "That fits the contexts"],
] as const) {
  test(`production archive opens and evaluates template for Day ${day}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date("2027-02-04T02:00:00Z"));
    await page.goto("/");
    await page.getByRole("button", { name: "Archive" }).click();
    await page.getByRole("button", { name: `Open Day ${day}` }).click();
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    if (day === "02") {
      const first = page.getByRole("radio").first();
      await first.focus();
      await page.keyboard.press("Space");
      await expect(first).toBeChecked();
      await expect(first).toBeFocused();
    }
    if (day === "04") {
      const selects = page.getByRole("combobox");
      await selects.nth(0).selectOption(`edition-${day}-step-1-expression-1`);
      await selects.nth(1).selectOption(`edition-${day}-step-1-expression-2`);
    }
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: feedback })).toBeVisible();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(page.getByText("Step 2 of 5")).toBeVisible();
  });
}
