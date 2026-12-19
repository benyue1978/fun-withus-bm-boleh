import { expect, test } from "@playwright/test";
import { openArchiveLesson } from "./archive-helpers";
import { selectResponse, stepsFor } from "./current-pack";
import { matchesWordChallenge, type WordChallengeDescriptor } from "../../src/learner/word-challenge-binding";
import { readFileSync } from "node:fs";

test.use({ baseURL: "http://127.0.0.1:4188" });
const read = (name: string) => JSON.parse(readFileSync("artifacts/LANG-FIX-04-BUILD/candidate/" + name, "utf8"));
test("reduplication lesson persists hints, rejection and retry across reload and offline", async ({ page, context }) => {
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await openArchiveLesson(page, "Open Lesson 06");
  const practice = page.getByText("Extra practice with repeated words", { exact: true });
  await expect(practice).toBeVisible();
  await expect(page.getByText("ini", { exact: true }).first()).toBeVisible();
  const radios = page.getByRole("radio");
  await expect(radios).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Check answer" })).toBeDisabled();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await practice.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Example 1 of 2")).toBeVisible();
  await practice.focus();
  await page.keyboard.press("Enter");
  await radios.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(radios.nth(1)).toBeChecked();
  await page.getByRole("button", { name: "Show hint" }).click();
  await page.getByRole("button", { name: "Reveal a little more" }).click();
  await selectResponse(page, stepsFor(6)[0], "reject");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeVisible();
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(radios.first()).toBeFocused();
  await selectResponse(page, stepsFor(6)[0]);
  await page.getByRole("button", { name: "Back to learning path" }).click();
  await page.getByRole("button", { name: "Archive", exact: true }).click();
  await openArchiveLesson(page, "Resume Lesson 06");
  await expect(radios.first()).toBeChecked();
  await context.setOffline(true);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That meaning fits" })).toBeFocused();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Step 2 of 8")).toBeVisible();
});

test("reduplication rejects an unbound current descriptor", () => {
  const bundle = { projection: read("reviewed-projection.json"), manifest: read("evaluator.json") };
  const descriptors = read("word-challenges.json") as WordChallengeDescriptor[];
  const descriptor = descriptors.find(d => d.editionId === "l06")!;
  expect(matchesWordChallenge("reduplication", descriptor.editionId, descriptor, bundle)).toBe(true);
  expect(matchesWordChallenge("reduplication", descriptor.editionId, { ...descriptor,
    targets: [...descriptor.targets].reverse() }, bundle)).toBe(false);
  expect(matchesWordChallenge("reduplication", descriptor.editionId, { ...descriptor,
    pack: { ...descriptor.pack, checksum: "0".repeat(64) } }, bundle)).toBe(false);
});
