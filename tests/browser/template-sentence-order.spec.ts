import { expect, test, type BrowserContext } from "@playwright/test";
import { sentenceOrderData } from "./fixtures/sentence-order-data.mjs";
const base = `http://127.0.0.1:${process.env.TPL03_PORT ?? 4174}`;
async function installSentenceFixture(context: BrowserContext) {
  await context.route("**/sentence-order-data*", async route => {
    const scenario = new URL(route.request().url()).searchParams.get("scenario") ?? "office";
    await route.fulfill({ json: sentenceOrderData(scenario) });
  });
}
test.beforeEach(async ({ context }) => { await installSentenceFixture(context); });

test("sentence order supports keyboard, hints, retry, exit and offline resume", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(base + "/tests/browser/fixtures/sentence-order.html");
  await expect(page.getByRole("heading", { name: "Arrange the sentence" })).toBeVisible();
  await page.getByRole("button", { name: "Show hint" }).click();
  await page.getByRole("button", { name: "Show hint" }).click();
  await expect(page.getByText("Hint 2 of 2", { exact: true })).toBeVisible();
  if (process.env.TPL03_CAPTURE === "1") await page.screenshot({ path: "artifacts/TPL-03/captures/hints-390.png", fullPage: true });
  const up = page.getByRole("button", { name: "Move tutup down" });
  await up.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("tutup, position 2 of 3");
  await expect(page.getByRole("button", { name: "Move tutup down" })).toBeFocused();
  await page.getByRole("button", { name: "Move tutup up" }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeVisible();
  if (process.env.TPL03_CAPTURE === "1") await page.screenshot({ path: "artifacts/TPL-03/captures/rejected-390.png", fullPage: true });
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(page.getByRole("button", { name: "Move tutup down" })).toBeFocused();
  await page.getByRole("button", { name: "Return to route" }).click();
  await context.setOffline(true);
  try {
    await page.getByRole("button", { name: "Resume puzzle" }).click();
    await expect(page.getByText("Hint 2 of 2", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Move tutup down" }).click();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the sentence" })).toBeVisible();
    if (process.env.TPL03_CAPTURE === "1") await page.screenshot({ path: "artifacts/TPL-03/captures/accepted-390.png", fullPage: true });
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: "Continued" })).toBeVisible();
  } finally { await context.setOffline(false); }
});

test("accepts a documented alternate ordering", async ({ page }) => {
  await page.goto(base + "/tests/browser/fixtures/sentence-order.html");
  await page.getByRole("button", { name: "Move pintu itu up" }).click();
  await page.getByRole("button", { name: "Move pintu itu up" }).click();
  await page.getByRole("button", { name: "Move tutup down" }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That fits the sentence" })).toBeVisible();
});

test("responsive sentence states", async ({ browser }) => {
  for (const width of [320, 390, 768, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    await installSentenceFixture(context);
    const page = await context.newPage();
    await page.goto(base + "/tests/browser/fixtures/sentence-order.html");
    await expect(page.getByRole("heading", { name: "Arrange the sentence" })).toBeVisible();
    await expect(page.getByRole("listitem")).toHaveCount(3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    if (process.env.TPL03_CAPTURE === "1") {
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/TPL-03/captures/order-${width}.png`, fullPage: true, animations: "disabled" });
    }
    await context.close();
  }
});

test("a second synthetic context uses its own segments and feedback", async ({ page }) => {
  await page.goto(base + "/tests/browser/fixtures/sentence-order.html?scenario=library");
  await expect(page.getByText("You are asking a friend to open a book in the library.")).toBeVisible();
  await page.getByRole("button", { name: "Move buku itu up" }).click();
  await page.getByRole("button", { name: "Move buku itu up" }).click();
  await page.getByRole("button", { name: "Move buka down" }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That fits the sentence" })).toBeVisible();
});
