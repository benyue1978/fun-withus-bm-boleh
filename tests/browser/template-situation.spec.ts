import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { createSituationTestData } from "./fixtures/situation-puzzle-data.mjs";
import { auditContentPack } from "../../tools/content-audit/audit.mjs";

const base = process.env.TPL_DEV_URL ?? "http://127.0.0.1:4174";

for (const scenario of ["kopitiam", "office"] as const) {
  test(`reusable situation contract: ${scenario}`, async ({ page, context }) => {
    const data = createSituationTestData(scenario);
    const report = auditContentPack({ pack: data.pack, learnerProjection: data.projection, evaluationManifest: data.manifest });
    expect(report.structuralStatus).toBe("pass");
    expect(report.candidateStatus).toBe("blocked");
    await page.route("**/vs02-test-data", route => route.fulfill({ json: data }));
    await page.goto(base + "/tests/browser/fixtures/situation-puzzle.html");
    const radios = page.getByRole("radio");
    await expect(radios).toHaveCount(3);
    const capture = async (name: string) => {
      if (!process.env.TPL_CAPTURE) return;
      await mkdir("artifacts/TPL-01/captures", { recursive: true });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/TPL-01/captures/${scenario}-${name}.png`, fullPage: true });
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
    await expect(page.getByRole("status")).toContainText("Hint 1 of 2 shown.");
    await page.getByRole("button", { name: "Reveal a little more" }).click();
    await expect(page.getByRole("status")).toContainText("Hint 2 of 2 shown.");
    await capture("hints");
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
    await capture("rejected");
    await page.getByRole("button", { name: "Retry" }).click();
    await expect(radios.first()).toBeFocused();
    await radios.first().check();
    await page.getByRole("button", { name: "Return to route" }).click();
    await expect(page.getByRole("button", { name: "Resume puzzle" })).toBeVisible();
    // The harness keeps the checkpoint locally. The integrated IndexedDB
    // interruption and offline tests exercise the durable adapter separately.
    await context.setOffline(true);
    await page.getByRole("button", { name: "Resume puzzle" }).click();
    await expect(radios.first()).toBeChecked();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeFocused();
    await capture("accepted");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: "Continued" })).toBeVisible();
    await context.setOffline(false);
  });
}

test("office fixture binds the separate meeting-room target", async ({ page }) => {
  const data = createSituationTestData("office");
  await page.route("**/vs02-test-data", route => route.fulfill({ json: data }));
  await page.goto(base + "/tests/browser/fixtures/situation-puzzle.html?step=2");
  await expect(page.getByRole("heading", { name: "How would you ask permission to enter the meeting room?" })).toBeVisible();
  await page.getByRole("radio", { name: /Boleh saya masuk/ }).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText("Soalan ini meminta izin untuk masuk.")).toBeVisible();
});

test("office fixture hints match their declared learning locale", () => {
  const { projection } = createSituationTestData("office");
  const steps = projection.puzzles.find(p => p.id === "edition-01-puzzle")!.steps;
  const expected = [
    ["Fikirkan cara meminta izin untuk meminjam sesuatu.", "Mulakan permintaan sopan dengan ungkapan boleh saya."],
    ["Anda perlu meminta izin sebelum masuk.", "Cari ungkapan yang meminta izin untuk masuk."],
  ];
  for (const [index, texts] of expected.entries()) {
    expect(steps[index].hints.map(h => h.locale)).toEqual(["ms-MY", "ms-MY"]);
    expect(steps[index].hints.map(h => h.text)).toEqual(texts);
  }
});
