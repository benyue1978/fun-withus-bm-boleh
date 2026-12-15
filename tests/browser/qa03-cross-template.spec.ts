import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

const base = process.env.QA03_BASE_URL ?? "http://127.0.0.1:4174";
const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
type Item = { id: string; text: string };
type Step = { interaction: { items?: Item[]; leftItems?: Item[] } };
type Response =
  | { kind: "situation-register-choice"; optionId: string }
  | { kind: "word-form-meaning"; meaningId: string }
  | { kind: "sentence-ordering"; orderedItemIds: string[] }
  | { kind: "context-expression-matching"; pairs: { leftItemId: string; rightItemId: string }[] };
type Route = { outcome: string; response: Response };
type Puzzle = { id: string; steps: Step[] };
const projection = read("public/content/offline-example-v1.json") as { puzzles: Puzzle[] };
const manifest = read("content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json") as {
  puzzles: { id: string; steps: { responseRoutes: Route[] }[] }[]
};
const forbidden = /agent-review-pending|agent-reviewed|release-eligible|not-reviewed|["'](?:draft|released)["']|reviewerQualification|editorialReviewIds|answerVariants|responseRoutes|actorId|reviewReport|\/root\/|Synthetic internal rejection rationale/i;
const digest = (s: string) => createHash("sha256").update(s).digest("hex");

async function selectResponse(page: Page, step: Step, response: Response) {
  if (response.kind === "situation-register-choice" || response.kind === "word-form-meaning") {
    const id = response.kind === "situation-register-choice" ? response.optionId : response.meaningId;
    const input = page.locator('input[value="' + id + '"]');
    await input.click();
    await expect(input).toBeChecked();
  } else if (response.kind === "sentence-ordering") {
    const items = step.interaction.items!;
    const labels = response.orderedItemIds.map((id: string) => items.find((item: Item) => item.id === id)!.text);
    const spans = page.locator("ol li > span");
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
    await expect(spans).toHaveText(labels);
  } else if (response.kind === "context-expression-matching") {
    const pairs = response.pairs;
    const left = step.interaction.leftItems!;
    const choices = page.getByRole("combobox");
    for (let i = 0; i < left.length; i++) await choices.nth(i).selectOption("");
    for (let i = 0; i < left.length; i++) {
      const pair = pairs.find((p) => p.leftItemId === left[i].id)!;
      await choices.nth(i).selectOption(pair.rightItemId);
    }
  } else throw Error("Unknown response kind");
}

test("four templates: catch-up, hints, rejection, archive resume, acceptance and story", async ({ page, context }) => {
  test.setTimeout(150_000);
  page.setDefaultTimeout(12_000);
  const observations: { state: string; domTextSha256: string; accessibilitySha256: string }[] = [];
  const inspect = async (state: string) => {
    const body = page.locator("body");
    const html = await body.evaluate(el => el.outerHTML);
    const accessible = await body.ariaSnapshot();
    const text = await body.innerText();
    expect(html, state + " DOM").not.toMatch(forbidden);
    expect(accessible, state + " accessibility tree").not.toMatch(forbidden);
    expect(text, state + " visible text").not.toMatch(forbidden);
    observations.push({ state, domTextSha256: digest(text), accessibilitySha256: digest(accessible) });
  };
  await page.clock.setFixedTime(new Date("2027-02-09T16:00:00.000Z"));
  await page.goto(base + "/learn");
  if (process.env.QA03_PRODUCTION === "1")
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await expect(page.getByRole("heading", { name: "Day 10" })).toBeVisible();
  await inspect("today-day10");
  for (let day = 1; day <= 4; day++) {
    const id = "edition-" + String(day).padStart(2, "0");
    const puzzle = projection.puzzles.find((p) => p.id === id + "-puzzle");
    const routes = manifest.puzzles.find((p) => p.id === puzzle?.id);
    if (!puzzle || !routes) throw Error("Missing bound puzzle");
    await expect(page.getByRole("heading", { name: "Catch up · Day " + String(day).padStart(2, "0") })).toBeVisible();
    await page.getByRole("button", { name: "Open catch-up stop" }).click();
    for (let index = 0; index < 5; index++) {
      const step = puzzle.steps[index], route = routes.steps[index].responseRoutes;
      const accepted = route.find((r) => r.outcome === "accepted");
      const rejected = route.find((r) => r.outcome === "rejected");
      if (!accepted || !rejected) throw Error("Missing answer route");
      await expect(page.getByText("Step " + (index + 1) + " of 5")).toBeVisible();
      if (index === 0) {
        await inspect(id + "-start");
        await page.getByRole("button", { name: "Show hint" }).click();
        await page.getByRole("button", { name: day === 3 ? "Show hint" : "Reveal a little more" }).click();
        await expect(page.getByText("Hint 2 of 2", { exact: true })).toBeVisible();
        await inspect(id + "-hints");
        await selectResponse(page, step, rejected.response);
        await page.getByRole("button", { name: "Check answer" }).click();
        await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
        await inspect(id + "-rejected");
        await page.getByRole("button", { name: "Retry", exact: true }).click();
        await selectResponse(page, step, accepted.response);
        await page.getByRole("button", { name: "Return to route" }).click();
        await page.getByRole("button", { name: "Archive" }).click();
        await expect(page.getByRole("heading", { name: "Archive" })).toBeVisible();
        await inspect(id + "-archive");
        await page.getByRole("button", { name: "Resume Day " + String(day).padStart(2, "0") }).click();
        await expect(page.getByText("Hint 2 of 2", { exact: true })).toBeVisible();
        await context.setOffline(true);
      }
      await selectResponse(page, step, accepted.response);
      await page.getByRole("button", { name: "Check answer" }).click();
      const heading = ["That fits the situation", "That meaning fits", "That fits the sentence", "That fits the contexts"][day - 1];
      await expect(page.getByRole("heading", { name: heading })).toBeFocused();
      if (index === 0) await inspect(id + "-accepted");
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      if (index === 0) await context.setOffline(false);
    }
    await page.getByRole("button", { name: "Finish edition" }).click();
    await expect(page.getByRole("heading", { name: "Catch up · Day " + String(day + 1).padStart(2, "0") })).toBeVisible();
    await inspect(id + "-finished");
  }
  await page.getByRole("button", { name: "Archive" }).click();
  await page.getByRole("button", { name: "Read story Day 01" }).click();
  const finishStory = page.getByRole("button", { name: "Finish edition" });
  await expect(finishStory).toBeEnabled();
  await expect(page.getByRole("status").filter({ hasText: "Not saved to Pocket." })).toBeVisible();
  await inspect("archive-story");
  if (process.env.QA03_WRITE_BROWSER_REPORT === "1") {
    mkdirSync("artifacts/QA-03", { recursive: true });
    const production = process.env.QA03_PRODUCTION === "1";
    writeFileSync("artifacts/QA-03/" + (production ? "production-browser-observations.json" : "browser-observations.json"), JSON.stringify({
      result: "pass", sourceRevision: process.env.QA03_SOURCE_REVISION ?? "6a1e07626cd7caae6c2bac6f71c784acd63fa3ed",
      mode: production ? "synthetic-production" : "synthetic-development",
      templates: 4, completedSteps: 20, observations,
      scope: "Chromium DOM and Playwright accessibility snapshots, synthetic journey; no real assistive technology session."
    }, null, 2) + "\n");
  }
});

test("release midnight, final day, backlog and clock rollback preserve the route", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-31T15:59:59.999Z"));
  await page.goto(base + "/learn");
  const production = process.env.QA03_PRODUCTION === "1";
  await expect(page.getByRole("heading", { name: production ? "The route has not opened yet" : "The route opens 1 Feb 2027" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Open current stop|Start today’s route/ })).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2027-01-31T16:00:00.000Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: production ? "Day 01" : "Day 01 is available" })).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-03-02T16:00:00.000Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "Day 30" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Catch up · Day 01" })).toBeVisible();
  await expect(page.getByText("Day 31", { exact: true })).toHaveCount(0);
  await page.clock.setFixedTime(new Date("2027-02-01T00:00:00.000Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "Day 30" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "last observed date" })).toBeVisible();
  await page.getByRole("button", { name: "Archive" }).click();
  await expect(page.getByRole("listitem")).toHaveCount(30);
});
