import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { createSituationTestData } from "./fixtures/situation-puzzle-data.mjs";
import { auditContentPack } from "../../tools/content-audit/audit.mjs";

test.beforeEach(async ({ page }) => {
  const { manifest, projection } = createSituationTestData();
  await page.route("**/vs02-test-data", route => route.fulfill({ json: { manifest, projection } }));
});

test("situation puzzle supports keyboard, ordered hints, retry and feedback", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:4174/tests/browser/fixtures/situation-puzzle.html");
  const check = page.getByRole("button", { name: "Check answer" });
  const radios = page.getByRole("radio");
  await expect(radios).toHaveCount(3);
  await page.evaluate(() => document.fonts.ready);
  await expect(check).toBeDisabled();
  if (process.env.VS02_CAPTURE) {
    await mkdir("artifacts/VS-02/captures", { recursive: true });
    await page.screenshot({ path: "artifacts/VS-02/captures/initial-390.png", fullPage: true });
  }
  await page.keyboard.press("Tab");
  await expect(radios.first()).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(radios.nth(1)).toBeChecked();
  await page.getByRole("button", { name: "Show hint" }).click();
  await expect(page.getByText("Fikirkan tempat minuman itu akan diminum.")).toBeVisible();
  await page.getByRole("button", { name: "Reveal a little more" }).click();
  await expect(page.getByText("Pilih ungkapan untuk meminta minuman dibungkus.")).toBeVisible();
  await expect(radios.nth(1)).toBeChecked();
  if (process.env.VS02_CAPTURE)
    await page.screenshot({ path: "artifacts/VS-02/captures/hints-390.png", fullPage: true });
  await check.click();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
  await expect(page.getByText("Makan sini bermaksud makan di sini. Cuba lagi.")).toBeVisible();
  if (process.env.VS02_CAPTURE)
    await page.screenshot({ path: "artifacts/VS-02/captures/rejected-390.png", fullPage: true });
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(radios.first()).toBeFocused();
  await page.keyboard.press("Space");
  await expect(radios.first()).toBeChecked();
  await check.click();
  await expect(page.getByText("Permintaan ini sesuai untuk dibawa pulang.")).toBeVisible();
  if (process.env.VS02_CAPTURE)
    await page.screenshot({ path: "artifacts/VS-02/captures/accepted-390.png", fullPage: true });
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Continued" })).toBeVisible();
});

test("situation puzzle reflows at narrow and desktop widths", async ({ page }) => {
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("http://127.0.0.1:4174/tests/browser/fixtures/situation-puzzle.html");
    await expect(page.getByRole("radio").first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    if (process.env.VS02_CAPTURE)
      await page.screenshot({ path: "artifacts/VS-02/captures/initial-" + width + ".png", fullPage: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test("radio focus survives an in-flight checkpoint and supports arrow navigation", async ({ page }) => {
  await page.goto("http://127.0.0.1:4174/tests/browser/fixtures/situation-puzzle.html?hold=1");
  const radios = page.getByRole("radio");
  await radios.first().focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("status")).toHaveText("Saving progress.");
  await expect(radios.first()).toBeFocused();
  if (process.env.FIX01_CAPTURE === "1") {
    await mkdir("artifacts/FIX-01/captures", { recursive: true });
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/FIX-01/captures/focus-${width}.png`, fullPage: true });
    }
  }
  await page.evaluate(() => window.dispatchEvent(new Event("release-checkpoint")));
  await expect(page.getByRole("button", { name: "Check answer" })).toBeEnabled();
  await page.keyboard.press("ArrowRight");
  await expect(radios.nth(1)).toBeChecked();
  await expect(radios.nth(1)).toBeFocused();
  await page.evaluate(() => window.dispatchEvent(new Event("release-checkpoint")));
});

test("alternate accepted reply uses its routed feedback", async ({ page }) => {
  await page.goto("http://127.0.0.1:4174/tests/browser/fixtures/situation-puzzle.html");
  await page.getByRole("radio", { name: /C. Bungkus/ }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Permintaan ini sesuai untuk dibawa pulang.")).toBeVisible();
  await expect(page.locator("main")).not.toContainText("Synthetic internal");
});

test("adapted test fixture passes structural checks and retains release blockers", () => {
  const { pack, projection, manifest } = createSituationTestData();
  const report = auditContentPack({ pack, learnerProjection: projection, evaluationManifest: manifest });
  expect(report.structuralStatus).toBe("pass");
  expect(report.candidateStatus).toBe("blocked");
});
