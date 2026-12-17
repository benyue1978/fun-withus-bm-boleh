import process from "node:process";
import { expect, test } from "@playwright/test";
import { createRootAffixData } from "./fixtures/root-affix-data.mjs";
import { createReduplicationData } from "./fixtures/reduplication-data.mjs";

const origin = process.env.GAME03_ORIGIN ?? "http://127.0.0.1:4174";

for (const kind of ["root", "redup"] as const) {
  test(kind + " opens through the learner route and rejects mismatched descriptors", async ({ page }) => {
    const data = kind === "root" ? createRootAffixData() : createReduplicationData();
    await page.route("**/challenge-route-data", route => route.fulfill({ json: data }));
    const url = origin + "/tests/browser/fixtures/challenge-route.html?kind=" + kind;
    await page.goto(url);
    await expect(page.getByRole("radio")).toHaveCount(kind === "root" ? 2 : 3);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That meaning fits" })).toBeVisible();
    await page.goto(url + "&bad=1");
    await expect(page.getByRole("alert")).toContainText("cannot be opened");
    await expect(page.getByRole("radio")).toHaveCount(0);
  });
}

test("synthesis opens a multi-step route bound to earlier targets", async ({ page }) => {
  const data = createRootAffixData();
  await page.route("**/challenge-route-data", route => route.fulfill({ json: data }));
  await page.goto(origin + "/tests/browser/fixtures/challenge-route.html?synthesis=1");
  await expect(page.getByText("Synthesis · Practise earlier targets")).toBeVisible();
});
