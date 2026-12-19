import { openArchiveLesson } from "./archive-helpers";
import { mkdir, readFile } from "node:fs/promises";
import process from "node:process";
import { expect, test } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4189" });
const projection = JSON.parse(await readFile("artifacts/PACK-04/candidate/learnerProjection.json", "utf8")) as {
  editions: { id: string; puzzleInstanceId: string }[];
  puzzles: { id: string; steps: { targetId: string; prompt: string }[] }[];
  targets: { id: string; forms: string[] }[];
  reviewPrompts: { targetId: string; introducedByEditionId: string; transferContext: string }[];
};
function firstStep(id: string) {
  const edition = projection.editions.find(e => e.id === id)!;
  const step = projection.puzzles.find(p => p.id === edition.puzzleInstanceId)!.steps[0];
  return { step, target: projection.targets.find(t => t.id === step.targetId)! };
}

test("optional warm-up supports keyboard skip and offline resume at 320px", async ({ page, context }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/learn");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.getByRole("button", { name: "Start lesson" }).click();
  const summary = page.getByText(/^(See a similar situation|Review earlier words)$/);
  await expect(summary).toBeVisible();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Read the situation, choose or arrange/)).toBeVisible();
  const intro = firstStep("l01");
  const introPrompt = projection.reviewPrompts.find(p => p.targetId === intro.target.id
    && p.introducedByEditionId === "l01" && p.transferContext !== intro.step.prompt)!;
  await expect(page.getByText(introPrompt.transferContext, { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.keyboard.press("Space");
  await expect(summary.locator("..")).not.toHaveAttribute("open", "");
  await page.getByRole("button", { name: "Show hint" }).click();
  await page.getByRole("button", { name: "Back to learning path" }).click();
  await expect(page.getByRole("heading", { name: "Your learning path" })).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Resume lesson" }).click({ noWaitAfter: true });
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
  await expect(page.getByText(/^(See a similar situation|Review earlier words)$/)).toHaveCount(0);
});

test("later synthesis previews its bound prerequisite and offers a route back", async ({ page }) => {
  await page.goto("/learn");
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await openArchiveLesson(page, "Open Lesson 60");
  const summary = page.getByText(/^(See a similar situation|Review earlier words)$/);
  await expect(summary).toBeVisible();
  await summary.click();
  const { target } = firstStep("l50");
  await expect(page.getByText(target.forms[0], { exact: true }).first()).toBeVisible();
  const prompt = projection.reviewPrompts.find(p => p.targetId === target.id && p.introducedByEditionId === "l50")!;
  await expect(page.getByText(prompt.transferContext, { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Back to learning path" }).click();
  await expect(page.getByRole("heading", { name: "Your learning path" })).toBeVisible();
});

for (const width of [320, 390, 768, 1440]) {
  test(`daily prerequisite is readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/learn");
    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await openArchiveLesson(page, "Open Lesson 02");
    const summary = page.getByText(/^(See a similar situation|Review earlier words)$/);
    await summary.focus();
    await page.keyboard.press("Enter");
    const { target } = firstStep("l01");
    const prompt = projection.reviewPrompts.find(p => p.targetId === target.id && p.introducedByEditionId === "l01")!;
    await expect(page.getByText(prompt.transferContext, { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    if (process.env.WARM01_CAPTURE === "1") {
      await mkdir("artifacts/WARM-01/captures", { recursive: true });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/WARM-01/captures/prerequisite-${width}.png`, fullPage: true });
    }
  });
}
