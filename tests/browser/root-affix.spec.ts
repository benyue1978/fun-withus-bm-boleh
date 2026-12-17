import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { createRootAffixData } from "./fixtures/root-affix-data.mjs";
import { auditContentPack } from "../../tools/content-audit/audit.mjs";

const base = process.env.ROOT_AFFIX_URL ?? "http://127.0.0.1:4174";
for (const step of [1, 2]) {
  test(`root affix step ${step} follows the shared attempt contract`, async ({ page, context }) => {
    const data = createRootAffixData();
    const report = auditContentPack({ pack: data.pack, learnerProjection: data.projection, evaluationManifest: data.manifest });
    expect(report.structuralStatus).toBe("pass");
    expect(report.candidateStatus).toBe("blocked");
    await page.route("**/root-affix-test-data", route => route.fulfill({ json: data }));
    await page.goto(base + "/tests/browser/fixtures/root-affix.html?step=" + step);
    const radios = page.getByRole("radio");
    await expect(radios).toHaveCount(2);
    await expect(page.locator("main")).not.toContainText(/answerVariants|editorialReviews|agent-reviewed|release-eligible|rationale/);
    await expect(page.getByRole("button", { name: "Check answer" })).toBeDisabled();
    const capture = async (name: string) => {
      if (!process.env.ROOT_AFFIX_CAPTURE) return;
      await mkdir("artifacts/TPL-02/captures", { recursive: true });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/TPL-02/captures/step-${step}-${name}.png`, fullPage: true });
    };
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await capture(String(width));
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.keyboard.press("Tab");
    await expect(radios.first()).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(radios.nth(1)).toBeChecked();
    await page.getByRole("button", { name: "Show hint" }).click();
    await expect(page.getByRole("status")).toContainText("Hint 1 of 2");
    await page.getByRole("button", { name: "Reveal a little more" }).click();
    await expect(page.getByRole("status")).toContainText("Hint 2 of 2");
    await capture("hints");
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
    await capture("rejected");
    await page.reload();
    await expect(page.getByRole("heading", { name: "Try again" })).toBeVisible();
    await page.getByRole("button", { name: "Retry" }).click();
    await expect(radios.first()).toBeFocused();
    await radios.first().check();
    await page.getByRole("button", { name: "Return to route" }).click();
    await page.getByRole("button", { name: "Resume" }).click();
    await expect(radios.first()).toBeChecked();
    await context.setOffline(true);
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That meaning fits" })).toBeFocused();
    await capture("accepted");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: "Continued" })).toBeVisible();
    await context.setOffline(false);
  });
}

test("invalid bound data fails closed", async ({ page }) => {
  const data = createRootAffixData();
  const puzzle = data.projection.puzzles.find(p => p.id === "edition-02-puzzle")!;
  puzzle.steps[0].interaction.forms.push({ id: "extra-form", text: "extra" });
  await page.route("**/root-affix-test-data", route => route.fulfill({ json: data }));
  await page.goto(base + "/tests/browser/fixtures/root-affix.html");
  await expect(page.getByRole("alert")).toContainText("unavailable");
  await expect(page.getByRole("radio")).toHaveCount(0);
  await page.getByRole("button", { name: "Return to route" }).click();
  await expect(page.getByRole("heading", { name: "Returned" })).toBeVisible();
});

test("a failed recording retries the same submission identity", async ({ page }) => {
  const data = createRootAffixData();
  await page.route("**/root-affix-test-data", route => route.fulfill({ json: data }));
  await page.goto(base + "/tests/browser/fixtures/root-affix.html?fail=1");
  await page.getByRole("radio").first().check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("status")).toContainText("could not be confirmed");
  await page.getByRole("button", { name: "Retry saving progress" }).click();
  await expect(page.getByRole("heading", { name: "That meaning fits" })).toBeFocused();
});
