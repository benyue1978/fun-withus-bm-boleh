import { openArchiveLesson } from "./archive-helpers";
import { mkdir, readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

const successor = process.env.BM_TEST_RELEASE_SUCCESSOR_01 === "1";
test.use({ baseURL: successor ? "http://127.0.0.1:4198" : "http://127.0.0.1:4189" });

type Item = { id: string; text: string };
type Response =
  | { kind: "situation-register-choice"; optionId: string }
  | { kind: "word-form-meaning"; formId: string; meaningId: string }
  | { kind: "sentence-ordering"; orderedItemIds: string[] }
  | { kind: "context-expression-matching"; pairs: { leftItemId: string; rightItemId: string }[] };
type Step = {
  interaction: { items?: Item[]; leftItems?: Item[] };
  answerVariants: { decision: "accept" | "reject"; response: Response }[];
};
type Pack = {
  packId: string; packVersion: string;
  puzzleInstances: { editionId: string; templateRef: { id: string }; steps: Step[] }[];
  editions: { id: string; sparkId: string }[];
  sparks: { id: string; title: string }[];
  reviewPrompts: { transferContext: string; answerModel: string }[];
};
// Answer keys remain in the test process.
const pack = JSON.parse(await readFile(successor ? "artifacts/RELEASE-REVIEWED-01/candidate/pack.json" : "artifacts/LANG-FIX-04-BUILD/candidate/pack.json", "utf8")) as Pack;
const forbidden = /agent-review-pending|agent-reviewed|release-eligible|not-reviewed|["'](?:draft|released)["']|reviewerQualification|editorialReviewIds|answerVariants|responseRoutes|actorId|reviewReport|\/root\//i;
async function inspect(page: Page) {
  const body = page.locator("body");
  expect(await body.evaluate(el => el.outerHTML)).not.toMatch(forbidden);
  expect(await body.innerText()).not.toMatch(forbidden);
  expect(await body.ariaSnapshot()).not.toMatch(forbidden);
}
async function capture(page: Page, name: string) {
  if (process.env.PACK06_CAPTURE !== "1") return;
  await mkdir("artifacts/PACK-06/captures", { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `artifacts/PACK-06/captures/${name}.png`, fullPage: true, animations: "disabled" });
}

async function selectResponse(page: Page, step: Step, response: Response) {
  if (response.kind === "situation-register-choice" || response.kind === "word-form-meaning") {
    const id = response.kind === "situation-register-choice" ? response.optionId : response.meaningId;
    const input = page.locator(`input[value="${id}"]`);
    await expect(input).toBeEnabled();
    await input.check();
    await expect(input).toBeChecked();
  } else if (response.kind === "sentence-ordering") {
    const items = step.interaction.items!;
    const labels = response.orderedItemIds.map(id => items.find(item => item.id === id)!.text);
    const spans = page.locator("ol li > span");
    await expect(spans).toHaveCount(labels.length);
    for (let target = 0; target < labels.length; target++) {
      let current = (await spans.allTextContents()).indexOf(labels[target]);
      if (current < target) throw Error("Invalid segment order");
      while (current > target) {
        const up = page.locator("ol li").nth(current).getByRole("button", { name: /up/ });
        await expect(up).toBeEnabled();
        await up.click();
        current--;
        await expect(spans.nth(current)).toHaveText(labels[target]);
      }
    }
    await expect(spans).toHaveText(labels);
  } else {
    const left = step.interaction.leftItems!;
    const choices = page.getByRole("combobox");
    for (let i = 0; i < left.length; i++) {
      await expect(choices.nth(i)).toBeEnabled();
      await choices.nth(i).selectOption("");
    }
    for (let i = 0; i < left.length; i++) {
      const pair = response.pairs.find(p => p.leftItemId === left[i].id)!;
      await choices.nth(i).selectOption(pair.rightItemId);
    }
  }
}

test("60-lesson candidate supports first use, four templates, later lessons, offline and review", async ({ page, context }) => {
  test.setTimeout(180_000);
  await page.clock.setFixedTime(new Date("2026-12-01T12:00:00Z"));
  await page.goto("/learn");
  await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const manifest = await page.evaluate(async () => (await fetch("/offline-manifest.json")).json());
  expect(manifest.packId).toBe(pack.packId);
  expect(manifest.packVersion).toBe(successor ? "1.3.6" : "1.3.4");
  expect(manifest.packFormat).toBe("learner-projection");
  await inspect(page);
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Open Lesson /, includeHidden: true })).toHaveCount(60);
  await expect(page.getByRole("button", { name: "Open Lesson 60", includeHidden: true })).toBeEnabled();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await page.getByRole("button", { name: "Start lesson" }).click();
  await page.getByRole("button", { name: "Show hint" }).click();
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Back to learning path" }).click();
  await expect(page.getByRole("heading", { name: "Your learning path" })).toBeFocused();
  await context.setOffline(true);
  await page.reload();
  await page.getByRole("button", { name: "Resume lesson" }).click();
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();

  for (const [ordinal, feedback] of [
    [1, "That fits the situation"], [5, "That meaning fits"], [3, "That fits the sentence"],
    [4, "That fits the contexts"], [60, "That fits the contexts"],
  ] as const) {
    const id = "l" + String(ordinal).padStart(2, "0");
    const label = "Lesson " + String(ordinal).padStart(2, "0");
    const puzzle = pack.puzzleInstances.find(p => p.editionId === id)!;
    const edition = pack.editions.find(e => e.id === id)!;
    const spark = pack.sparks.find(s => s.id === edition.sparkId)!;
    expect(puzzle.steps).toHaveLength(8);
    if (ordinal !== 1) {
      await page.getByRole("button", { name: "Archive" }).click();
      await openArchiveLesson(page, `Open ${label}`);
    }
    for (const [index, step] of puzzle.steps.entries()) {
      await expect(page.getByText(`Step ${index + 1} of 8`)).toBeVisible();
      if (ordinal === 1 && index === 0) {
        await selectResponse(page, step, step.answerVariants.find(a => a.decision === "reject")!.response);
        await page.getByRole("button", { name: "Check answer" }).click();
        await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
        await page.getByRole("button", { name: "Retry", exact: true }).click();
      }
      await selectResponse(page, step, step.answerVariants.find(a => a.decision === "accept")!.response);
      await page.getByRole("button", { name: "Check answer" }).click();
      await expect(page.getByRole("heading", { name: feedback })).toBeFocused();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    }
    await expect(page.getByRole("heading", { name: spark.title })).toBeVisible();
    await inspect(page);
    if (ordinal === 1) {
      await capture(page, "story");
      await page.getByRole("button", { name: "Save to Pocket" }).click();
      await expect(page.getByText("Saved to Pocket.", { exact: true })).toBeVisible();
    }
    await page.getByRole("button", { name: "Finish edition" }).click();
    if (ordinal === 1) {
      await expect(page.getByRole("heading", { name: "Lesson 02" })).toBeVisible();
      await context.setOffline(false);
    }
  }
  await page.getByRole("button", { name: "Pocket" }).click();
  await expect(page.getByRole("heading", { name: "Pocket" })).toBeVisible();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await page.clock.setFixedTime(new Date("2026-12-11T12:00:00Z"));
  await page.getByRole("button", { name: "Review due words" }).click();
  await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeVisible();
  await inspect(page);
  await capture(page, "review");
  const contextText = await page.locator(".due-review__card form > p").first().innerText();
  const prompt = pack.reviewPrompts.find(p => p.transferContext === contextText);
  if (!prompt) throw Error("Review context is not bound to the candidate");
  await page.getByLabel("Your reply").fill(prompt.answerModel);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Review feedback" })).toBeVisible();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
});

for (const width of [320, 390, 768, 1440]) {
  test(`real 60-lesson entry and keyboard at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.setFixedTime(new Date("2026-12-01T12:00:00Z"));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/learn");
    await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
    const nav = page.getByRole("navigation", { name: "Learning navigation" });
    const rows = await nav.getByRole("button").evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().top));
    expect(new Set(rows).size).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await inspect(page);
    await capture(page, `entry-${width}`);
    const start = page.getByRole("button", { name: "Start lesson" });
    for (let i = 0; i < 20 && !await start.evaluate(el => el === document.activeElement); i++)
      await page.keyboard.press("Tab");
    await expect(start).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Step 1 of 8")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await inspect(page);
    await capture(page, `puzzle-${width}`);
  });
}
