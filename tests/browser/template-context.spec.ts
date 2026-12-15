import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.env.CONTEXT_BASE_URL ?? "http://127.0.0.1:4174";
for (const scenario of ["kopitiam", "office"] as const) {
  test(`context matching ${scenario} supports responsive, keyboard and offline recovery`, async ({ page, context }) => {
    await page.goto(`${base}/tests/browser/fixtures/context-expression.html?scenario=${scenario}`);
    const choices = page.getByRole("combobox");
    await expect(choices).toHaveCount(2);
    const edition = scenario === "office" ? "08" : "04";
    const prefix = `edition-${edition}-step-1-expression-`;
    const capture = async (name: string) => {
      if (!process.env.CONTEXT_CAPTURE) return;
      await mkdir("artifacts/TPL-04/captures", { recursive: true });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/TPL-04/captures/${scenario}-${name}.png`, fullPage: true });
    };
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await capture(String(width));
    }
    await page.setViewportSize({ width: 390, height: 900 });
    await page.keyboard.press("Tab");
    await expect(choices.first()).toBeFocused();
    await choices.nth(0).press(scenario === "office" ? "s" : "b");
    await expect(choices.nth(0)).toHaveValue(prefix + "2");
    await expect(choices.nth(0)).toBeFocused();
    await expect(page.getByRole("status")).toContainText("Pair 1 selected. 1 match remaining.");
    await expect(choices.nth(1).locator(`option[value="${prefix}2"]`)).toBeDisabled();
    await choices.nth(1).selectOption(prefix + "1");
    await expect(page.getByRole("status")).toContainText("Pair 2 selected. All matches selected.");
    await page.getByRole("button", { name: "Show hint" }).click();
    await expect(page.getByRole("status")).toContainText("Hint 1 of 2 shown.");
    await page.getByRole("button", { name: "Reveal a little more" }).click();
    await expect(page.getByRole("status")).toContainText("Hint 2 of 2 shown.");
    await capture("hints");
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
    await capture("rejected");
    await page.getByRole("button", { name: "Retry" }).click();
    await context.setOffline(true);
    await page.getByRole("button", { name: "Return to route" }).click();
    await page.getByRole("button", { name: "Resume puzzle" }).click();
    await expect(choices.nth(0)).toHaveValue(prefix + "2");
    await choices.nth(0).focus();
    await choices.nth(0).press("c");
    await expect(choices.nth(0)).toHaveValue("");
    await expect(choices.nth(0)).toBeFocused();
    await expect(page.getByRole("status")).toContainText("Pair 1 removed. 1 match remaining.");
    await choices.nth(1).selectOption("");
    await choices.nth(0).selectOption(prefix + "1");
    await choices.nth(1).selectOption(prefix + "2");
    await context.setOffline(false);
    await page.reload();
    await expect(choices.nth(0)).toHaveValue(prefix + "1");
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the contexts" })).toBeFocused();
    await capture("accepted");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: "Continued" })).toBeVisible();
  });
}
