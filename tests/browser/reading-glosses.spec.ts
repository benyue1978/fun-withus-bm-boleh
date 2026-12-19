import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const pack = JSON.parse(readFileSync("artifacts/PACK-04/candidate/pack.json", "utf8")) as {
  puzzleInstances: { editionId: string; steps: { answerVariants: { decision: string; response: { optionId: string } }[] }[] }[];
};
test.use({ baseURL: "http://127.0.0.1:4189" });
for (const width of [320, 1280]) {
  test(`accepted contextual gloss saves and revisits offline at ${width}px`, async ({ page, context }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/learn");
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    await page.getByRole("button", { name: "Start lesson" }).click();
    const steps = pack.puzzleInstances.find(p => p.editionId === "l01")!.steps;
    for (const step of steps) {
      const id = step.answerVariants.find(v => v.decision === "accept")!.response.optionId;
      await page.locator(`input[value="${id}"]`).check();
      await page.getByRole("button", { name: "Check answer" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    }
    await expect(page.getByRole("region", { name: "Spark reading" }).getByRole("heading", { level: 1 })).toBeFocused();
    const highlight = page.getByRole("button", { name: "Selamat malam", exact: true }).first();
    await expect(highlight).toBeEnabled();
    await highlight.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("evening greeting", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Save to Pocket" }).click();
    await expect(page.getByText("Saved to Pocket.", { exact: true })).toBeVisible();
    await context.setOffline(true);
    await page.getByRole("button", { name: "Back to today" }).click();
    await page.getByRole("button", { name: "Pocket", exact: true }).click();
    await page.getByRole("button", { name: "Revisit story" }).click();
    await page.getByRole("button", { name: "Selamat malam", exact: true }).first().click();
    await expect(page.getByText("evening greeting", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Undo save" })).toBeVisible();
  });
}
