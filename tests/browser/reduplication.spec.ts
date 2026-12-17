import { expect, test } from "@playwright/test";
import { createReduplicationData } from "./fixtures/reduplication-data.mjs";
import { auditContentPack } from "../../tools/content-audit/audit.mjs";

const base = process.env.REDUPLICATION_URL ?? "http://127.0.0.1:4174";
test("reduplication journey persists hints, rejection and retry across reload and offline", async ({ page, context }) => {
  const data = createReduplicationData();
  const report = auditContentPack({ pack: data.pack, learnerProjection: data.projection, evaluationManifest: data.manifest });
  expect(report.structuralStatus).toBe("pass");
  expect(report.candidateStatus).toBe("blocked");
  await page.route("**/reduplication-test-data", route => route.fulfill({ json: data }));
  await page.goto(base + "/tests/browser/fixtures/reduplication.html");
  const radios = page.getByRole("radio");
  await expect(radios).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Check answer" })).toBeDisabled();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.keyboard.press("Tab");
  await expect(page.getByText("Optional warm-up", { exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(radios.first()).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(radios.nth(1)).toBeChecked();
  await page.getByRole("button", { name: "Show hint" }).click();
  await page.getByRole("button", { name: "Reveal a little more" }).click();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeVisible();
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(radios.first()).toBeFocused();
  await radios.nth(2).check();
  await page.getByRole("button", { name: "Return to route" }).click();
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(radios.nth(2)).toBeChecked();
  await context.setOffline(true);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That meaning fits" })).toBeFocused();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText(/Rumah-rumah/)).toBeVisible();
  await context.setOffline(false);
});

test("unbound challenge fails closed", async ({ page }) => {
  const data = createReduplicationData();
  data.projection.puzzles.find(p => p.id === "edition-02-puzzle")!.steps[0].interaction.forms.push({ id: "extra-form", text: "extra" });
  await page.route("**/reduplication-test-data", route => route.fulfill({ json: data }));
  await page.goto(base + "/tests/browser/fixtures/reduplication.html");
  await expect(page.getByRole("alert")).toContainText("cannot be opened");
  await expect(page.getByRole("radio")).toHaveCount(0);
});
