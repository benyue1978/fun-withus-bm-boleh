import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { matchesWordChallenge, type WordChallengeDescriptor } from "../../src/learner/word-challenge-binding";
import { openArchiveLesson } from "./archive-helpers";
import { selectResponse, stepsFor } from "./current-pack";

const read = (name: string) => JSON.parse(readFileSync("artifacts/LANG-FIX-02-BUILD/candidate/" + name, "utf8"));
const bundle = { projection: read("reviewed-projection.json"), manifest: read("evaluator.json") };
const descriptors = read("word-challenges.json") as WordChallengeDescriptor[];
test.use({ baseURL: "http://127.0.0.1:4189" });

for (const [kind, day] of [["root-affix", 5], ["reduplication", 6]] as const) {
  test(kind + " opens through the learner route and binds the current descriptor", async ({ page }) => {
    const descriptor = descriptors.find(d => d.editionId === "l0" + day)!;
    expect(matchesWordChallenge(kind, descriptor.editionId, descriptor, bundle)).toBe(true);
    expect(matchesWordChallenge(kind, descriptor.editionId, { ...descriptor,
      pack: { ...descriptor.pack, checksum: "0".repeat(64) } }, bundle)).toBe(false);
    expect(matchesWordChallenge(kind, descriptor.editionId, { ...descriptor,
      targets: [...descriptor.targets].reverse() }, bundle)).toBe(false);
    await page.goto("/");
    await page.getByRole("button", { name: "Archive" }).click();
    await openArchiveLesson(page, "Open Lesson 0" + day);
    await expect(page.getByRole("region", { name: kind === "root-affix" ? "Root and affix practice" : "Reduplication practice" })).toBeVisible();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await selectResponse(page, stepsFor(day)[0]);
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That meaning fits" })).toBeVisible();
  });
}

test("synthesis opens a multi-step route bound to earlier targets", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Archive" }).click();
  await openArchiveLesson(page, "Open Lesson 57");
  await expect(page.getByText("Synthesis · Practise earlier targets")).toBeVisible();
  await expect(page.getByText("Step 1 of 8")).toBeVisible();
});
