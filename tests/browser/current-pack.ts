import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";

export type Response = { kind: string; optionId?: string; meaningId?: string; orderedItemIds?: string[];
  pairs?: { leftItemId: string; rightItemId: string }[] };
type Item = { id: string; text: string };
export type Step = { interaction: { items?: Item[]; leftItems?: Item[] };
  answerVariants: { decision: string; response: Response }[] };
export const pack = JSON.parse(readFileSync("artifacts/LANG-FIX-02-BUILD/candidate/pack.json", "utf8")) as {
  packId: string; packVersion: string;
  puzzleInstances: { editionId: string; steps: Step[] }[];
  editions: { id: string; sparkId: string; reviewPromptIds: string[] }[];
  sparks: { id: string; title: string }[];
  reviewPrompts: { id: string; transferContext: string; answerModel: string }[];
};
export const lessonId = (day: number) => "l" + String(day).padStart(2, "0");
export const stepsFor = (day: number) => pack.puzzleInstances.find(p => p.editionId === lessonId(day))!.steps;
export async function selectResponse(page: Page, step: Step, decision = "accept") {
  const response = step.answerVariants.find(a => a.decision === decision)!.response;
  if (response.kind === "situation-register-choice" || response.kind === "word-form-meaning") {
    await page.locator('input[value="' + (response.optionId ?? response.meaningId) + '"]').check();
  } else if (response.kind === "sentence-ordering") {
    const labels = response.orderedItemIds!.map(id => step.interaction.items!.find(item => item.id === id)!.text);
    const spans = page.locator("ol li > span[lang]");
    await expect(spans).toHaveCount(labels.length);
    for (let target = 0; target < labels.length; target++) {
      let current = (await spans.allTextContents()).indexOf(labels[target]);
      if (current < target) throw Error("Invalid segment order");
      while (current > target) {
        await page.locator("ol li").nth(current).getByRole("button", { name: /up/ }).click();
        current--;
        await expect(spans.nth(current)).toHaveText(labels[target]);
      }
    }
  } else {
    const choices = page.getByRole("combobox");
    for (let i = 0; i < step.interaction.leftItems!.length; i++) await choices.nth(i).selectOption("");
    for (const [i, left] of step.interaction.leftItems!.entries())
      await choices.nth(i).selectOption(response.pairs!.find(p => p.leftItemId === left.id)!.rightItemId);
  }
}
