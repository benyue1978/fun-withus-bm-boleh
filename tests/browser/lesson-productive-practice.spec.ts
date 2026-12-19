import { openArchiveLesson } from "./archive-helpers";
import { expect, test, type Page } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";

test.use({ baseURL: process.env.USE01_BASE_URL ?? "http://127.0.0.1:4189" });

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
const pack = JSON.parse(await readFile("artifacts/PACK-04/candidate/pack.json", "utf8")) as Pack;
async function selectResponse(page: Page, step: Step, response: Response) {
  if (response.kind === "situation-register-choice" || response.kind === "word-form-meaning") {
    const id = response.kind === "situation-register-choice" ? response.optionId : response.meaningId;
    const input = page.locator(`input[value="${id}"]`);
    await expect(input).toBeEnabled();
    await input.focus();
    await page.keyboard.press("Space");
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
        await up.focus();
        await page.keyboard.press("Enter");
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

test("optional lesson writing stays local and works by keyboard offline", async ({ page, context }) => {
  test.setTimeout(90_000);
  page.setDefaultTimeout(10_000);
  await page.clock.setFixedTime(new Date("2026-12-01T12:00:00Z"));
  await page.goto("/learn");
  await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  for (const ordinal of [1, 5, 57]) {
    const id = "l" + String(ordinal).padStart(2, "0");
    const label = "Lesson " + String(ordinal).padStart(2, "0");
    const puzzle = pack.puzzleInstances.find(p => p.editionId === id)!;
    if (ordinal === 1) await page.getByRole("button", { name: "Start lesson" }).click();
    else {
      await page.getByRole("button", { name: "Archive" }).click();
      await openArchiveLesson(page, `Open ${label}`);
    }
    for (const step of puzzle.steps) {
      await selectResponse(page, step, step.answerVariants.find(a => a.decision === "accept")!.response);
      await page.getByRole("button", { name: "Check answer" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    }
    const summary = page.getByText("Optional writing practice", { exact: true });
    await expect(summary).toBeVisible();
    await summary.focus();
    await page.keyboard.press("Enter");
    const reply = page.getByLabel("Your reply");
    await expect(reply).toBeVisible();
    if (ordinal === 1 && process.env.USE01_CAPTURE === "1") {
      await mkdir("artifacts/USE-01/captures", { recursive: true });
      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await reply.focus();
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: `artifacts/USE-01/captures/writing-${width}.png` });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
      await page.setViewportSize({ width: 1280, height: 900 });
    }
    await reply.focus();
    await page.keyboard.type("Jawapan ujian peribadi");
    await page.getByRole("button", { name: "Compare with model" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: "Compare replies" })).toBeFocused();
    await expect(page.getByText("Model reply", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "It fits" }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Self-assessment complete.")).toBeVisible();
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(summary).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("Enter");
    await expect(summary).toHaveAttribute("aria-expanded", "true");
    await expect(reply).toBeVisible();
    await expect(reply).toHaveValue("");
    expect(await page.evaluate(() => JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage } })))
      .not.toContain("Jawapan ujian peribadi");
    await reply.fill("Jawapan ujian peribadi");
    await page.getByRole("button", { name: "Save to Pocket" }).click();
    await expect(page.getByText("Saved to Pocket.", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Finish edition" }).click();
  }
  const stored = await page.evaluate(async () => {
    const values: unknown[] = [{ ...localStorage }, { ...sessionStorage }];
    for (const info of await indexedDB.databases()) {
      if (!info.name) continue;
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open(info.name!);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      try {
        for (const name of Array.from(db.objectStoreNames)) {
          const records = await new Promise<unknown[]>((resolve, reject) => {
            const request = db.transaction(name, "readonly").objectStore(name).getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
          });
          values.push(records);
        }
      } finally { db.close(); }
    }
    return JSON.stringify(values);
  });
  expect(stored).not.toContain("Jawapan ujian peribadi");
});
