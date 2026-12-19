import { openArchiveLesson } from "./archive-helpers";
import { selectResponse, stepsFor } from "./current-pack";
import { createHash } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4188" });
const forbidden = /agent-review-pending|agent-reviewed|release-eligible|not-reviewed|["'](?:draft|released)["']|reviewerQualification|editorialReviewIds|answerVariants|responseRoutes|actorId|reviewReport|\/root\//i;
const digest = (s: string) => createHash("sha256").update(s).digest("hex");

async function inspect(page: Page, state: string, observations: { state: string; text: string; accessibility: string }[]) {
  const body = page.locator("body");
  const html = await body.evaluate(el => el.outerHTML);
  const accessible = await body.ariaSnapshot();
  const text = await body.innerText();
  expect(html, state + " DOM").not.toMatch(forbidden);
  expect(accessible, state + " accessibility tree").not.toMatch(forbidden);
  expect(text, state + " visible text").not.toMatch(forbidden);
  observations.push({ state, text: digest(text), accessibility: digest(accessible) });
}

test("four current templates support hints, rejection, archive resume, offline and completion", async ({ page, context }) => {
  test.setTimeout(180_000);
  page.setDefaultTimeout(12_000);
  const observations: { state: string; text: string; accessibility: string }[] = [];
  await page.clock.setFixedTime(new Date("2027-02-09T16:00:00.000Z"));
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
  await inspect(page, "today", observations);
  for (const day of [1, 3, 4, 5]) {
    const label = "Lesson " + String(day).padStart(2, "0");
    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await openArchiveLesson(page, "Open " + label);
    const steps = stepsFor(day);
    await expect(page.getByText("Step 1 of " + steps.length)).toBeVisible();
    await inspect(page, label + " start", observations);
    await page.getByRole("button", { name: "Show hint" }).click();
    await page.getByRole("button", { name: day === 3 ? "Show hint" : "Reveal a little more" }).click();
    await expect(page.getByText("Hint 2 of 2", { exact: true })).toBeVisible();
    await inspect(page, label + " hints", observations);
    await selectResponse(page, steps[0], "reject");
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
    await inspect(page, label + " rejected", observations);
    await page.reload();
    await expect(page.getByRole("heading", { name: "Try again" })).toBeVisible();
    await page.getByRole("button", { name: "Retry", exact: true }).click();
    await selectResponse(page, steps[0]);
    await page.getByRole("button", { name: "Back to learning path" }).click();
    await page.getByRole("button", { name: "Archive", exact: true }).click();
    await openArchiveLesson(page, "Resume " + label);
    await expect(page.getByText("Hint 2 of 2", { exact: true })).toBeVisible();
    await context.setOffline(true);
    for (let index = 0; index < steps.length; index++) {
      if (index > 0) await selectResponse(page, steps[index]);
      await page.getByRole("button", { name: "Check answer" }).click();
      await expect(page.getByRole("button", { name: "Continue", exact: true })).toBeVisible();
      if (index === 0) await inspect(page, label + " accepted", observations);
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    }
    await page.getByRole("button", { name: "Finish edition" }).click();
    await context.setOffline(false);
    await inspect(page, label + " finished", observations);
  }
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await openArchiveLesson(page, "Read story Lesson 01");
  await expect(page.getByRole("button", { name: "Finish edition" })).toBeEnabled();
  await inspect(page, "archive story", observations);
  expect(observations).toHaveLength(22);
});

test("personal lessons remain available across calendar changes", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-31T15:59:59.999Z"));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-03-02T16:00:00.000Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
  await page.getByRole("button", { name: "Archive" }).click();
  await expect(page.getByRole("listitem", { includeHidden: true })).toHaveCount(60);
});
