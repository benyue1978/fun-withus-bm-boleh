import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { openArchiveLesson } from "./archive-helpers";
const pack = JSON.parse(readFileSync("artifacts/PACK-04/candidate/pack.json", "utf8")) as {
  puzzleInstances: { id: string; steps: { id: string; interaction: { items: { id: string; text: string }[] };
    answerVariants: { decision: string; response: { orderedItemIds: string[] } }[] }[] }[];
};
test.use({ baseURL: "http://127.0.0.1:4189" });
test("ordering hints and duration question render in the local candidate", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/learn");
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await openArchiveLesson(page, "Open Lesson 38");
  const steps = pack.puzzleInstances.find(p => p.id === "l38-puzzle")!.steps;
  for (const [index, step] of steps.slice(0, 7).entries()) {
    await expect(page.getByText(`Step ${index + 1} of 8`)).toBeVisible();
    if (index === 0) {
      await expect(page.getByRole("heading", { name: /target expression for/ })).toBeVisible();
      await page.getByRole("button", { name: "Show hint" }).click();
      await expect(page.getByText(/Look at the first letter of the target expression/)).toBeVisible();
      await page.getByRole("button", { name: "Show hint" }).click();
      await expect(page.getByText(/Look for an expression with/)).toBeVisible();
    }
    const ids = step.answerVariants.find(a => a.decision === "accept")!.response.orderedItemIds;
    const labels = ids.map(id => id === "l38-step-7-part-3" ? "syif ini?" : step.interaction.items.find(i => i.id === id)!.text);
    const spans = page.locator("ol li > span");
    if (index === 6) await expect(spans.filter({ hasText: "syif ini?" })).toHaveCount(1);
    for (let target = 0; target < labels.length; target++) {
      let current = (await spans.allTextContents()).indexOf(labels[target]);
      expect(current).toBeGreaterThanOrEqual(target);
      while (current > target) {
        await page.locator("ol li").nth(current).getByRole("button", { name: /up/ }).click();
        current--;
        await expect(spans.nth(current)).toHaveText(labels[target]);
      }
    }
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the sentence" })).toBeVisible();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
});
