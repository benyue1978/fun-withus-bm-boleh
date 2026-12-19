import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4189" });
const pack = JSON.parse(readFileSync("artifacts/LANG-FIX-03-BUILD/candidate/pack.json", "utf8"));

async function tabTo(page: Page, target: Locator) {
  await expect(target).toBeAttached({ timeout: 5000 });
  for (let i = 0; i < 80; i++) {
    if (await target.evaluate(el => el === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
}
async function activate(page: Page, target: Locator) {
  await tabTo(page, target);
  await page.keyboard.press("Enter");
}

test("keyboard journey covers feedback, story saving, offline resume and matching", async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.clock.setFixedTime(new Date("2026-12-01T12:00:00Z"));
  await page.goto("/learn");
  await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await activate(page, page.getByRole("button", { name: "Start lesson" }));
  const first = pack.puzzleInstances.find((p: { editionId: string }) => p.editionId === "l01");
  for (let i = 0; i < first.steps.length; i++) {
    const step = first.steps[i];
    const answer = step.answerVariants.find((a: { decision: string }) => a.decision === "accept").response;
    const input = page.locator(`input[value="${answer.optionId}"]`);
    await tabTo(page, page.locator('input[type="radio"]:visible').first());
    for (let n = 0; n < await page.locator('input[type="radio"]:visible').count() && !await input.evaluate(el => el === document.activeElement); n++)
      await page.keyboard.press("ArrowRight");
    await expect(input).toBeFocused();
    await page.keyboard.press("Space");
    await expect(input).toBeChecked();
    await activate(page, page.getByRole("button", { name: "Check answer" }));
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeFocused();
    await expect(page.locator(".situation-puzzle__feedback")).toBeVisible();
    await expect(page.getByText("Pilihan ini sepadan dengan maksud yang diminta.")).toHaveCount(0);
    await activate(page, page.getByRole("button", { name: "Continue", exact: true }));
  }
  await activate(page, page.getByRole("button", { name: "Save to Pocket" }));
  await expect(page.getByText("Saved to Pocket.", { exact: true })).toBeVisible();
  await activate(page, page.getByRole("button", { name: "Finish edition" }));
  await expect(page.getByRole("heading", { name: "Lesson 02" })).toBeVisible();
  await activate(page, page.getByRole("button", { name: "Archive" }));
  const lesson = page.getByRole("button", { name: /^(Open|Resume) Lesson 04$/, includeHidden: true });
  const group = page.locator("details.archive-group").filter({ has: lesson });
  await expect(page.getByRole("heading", { name: "Archive" })).toBeVisible();
  await expect(lesson).toBeAttached();
  if (await group.count() && !await group.evaluate(el => (el as HTMLDetailsElement).open))
    await activate(page, group.locator("summary"));
  await activate(page, lesson);
  await activate(page, page.getByRole("button", { name: "Show hint" }));
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
  await activate(page, page.getByRole("button", { name: "Back to learning path" }));
  await context.setOffline(true);
  await page.reload();
  await activate(page, page.getByRole("button", { name: "Archive" }));
  await expect(page.getByRole("heading", { name: "Archive" })).toBeVisible();
  await expect(lesson).toBeAttached();
  if (await group.count() && !await group.evaluate(el => (el as HTMLDetailsElement).open))
    await activate(page, group.locator("summary"));
  await activate(page, lesson);
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
  await context.setOffline(false);
  const matching = pack.puzzleInstances.find((p: { editionId: string }) => p.editionId === "l04").steps[0];
  const pairs = matching.answerVariants.find((a: { decision: string }) => a.decision === "accept").response.pairs;
  const choices = page.getByRole("combobox");
  const cdp = await page.context().newCDPSession(page);
  const tree = await cdp.send("Accessibility.getFullAXTree");
  expect(tree.nodes.some((n: { role?: { value?: string }; name?: { value?: string } }) =>
    n.role?.value === "heading" && !!n.name?.value)).toBe(true);
  expect(tree.nodes.filter((n: { role?: { value?: string }; name?: { value?: string } }) =>
    n.role?.value === "combobox" && !!n.name?.value).length).toBeGreaterThanOrEqual(matching.interaction.leftItems.length);
  await cdp.detach();
  for (let i = 0; i < matching.interaction.leftItems.length; i++) {
    const left = matching.interaction.leftItems[i];
    const pair = pairs.find((p: { leftItemId: string }) => p.leftItemId === left.id);
    const choice = choices.nth(i);
    await tabTo(page, choice);
    const index = await choice.locator("option").evaluateAll((options, id) =>
      options.findIndex(o => (o as HTMLOptionElement).value === id), pair.rightItemId);
    expect(index).toBeGreaterThan(0);
    const label = await choice.locator("option").nth(index).innerText();
    await page.keyboard.type(label);
    await expect(choice).toBeEnabled();
    await expect(choice).toHaveValue(pair.rightItemId);
  }
  await activate(page, page.getByRole("button", { name: "Check answer" }));
  await expect(page.getByRole("heading", { name: "That fits the contexts" })).toBeFocused();
  await expect(page.locator(".context-puzzle__panel").filter({ hasText: "That fits the contexts" })).toBeVisible();
});
