import { mkdir, readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:4188" });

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
  puzzleInstances: { editionId: string; steps: Step[] }[];
  editions: { id: string; sparkId: string; reviewPromptIds: string[] }[];
  sparks: { id: string; title: string }[];
  reviewPrompts: { id: string; transferContext: string; answerModel: string }[];
};

// Editorial data stays in the Node test process. No answer key is sent to the page.
const pack = JSON.parse(await readFile("content/packs/bm-boleh-internal-v1.json", "utf8")) as Pack;
const forbidden = /agent-review-pending|agent-reviewed|release-eligible|not-reviewed|["'](?:draft|released)["']|reviewerQualification|editorialReviewIds|answerVariants|responseRoutes|actorId|reviewReport|\/root\//i;

async function inspect(page: Page) {
  const body = page.locator("body");
  expect(await body.evaluate(el => el.outerHTML)).not.toMatch(forbidden);
  expect(await body.innerText()).not.toMatch(forbidden);
  expect(await body.ariaSnapshot()).not.toMatch(forbidden);
}

async function capture(page: Page, name: string) {
  if (process.env.PACK02_CAPTURE !== "1") return;
  await mkdir("artifacts/PACK-02/captures", { recursive: true });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `artifacts/PACK-02/captures/${name}.png`, fullPage: true, animations: "disabled" });
}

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

test("real candidate: four templates complete, resume, recover offline and review", async ({ page, context }) => {
  test.setTimeout(240_000);
  await page.clock.setFixedTime(new Date("2026-12-07T16:00:00Z"));
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Day 08" })).toBeVisible();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const offline = await page.evaluate(async () => (await fetch("/offline-manifest.json")).json());
  expect(offline.packFormat).toBe("learner-projection");
  expect(offline.packId).toBe(pack.packId);
  expect(offline.packVersion).toBe(pack.packVersion);
  expect(offline.files.some((file: { path: string }) => file.path.includes("smoke-pack"))).toBe(false);
  await inspect(page);

  for (const [day, feedback] of [
    [1, "That fits the situation"], [2, "That meaning fits"],
    [3, "That fits the sentence"], [7, "That fits the contexts"],
  ] as const) {
    const dayLabel = `Day ${String(day).padStart(2, "0")}`;
    const editionId = `edition-${String(day).padStart(2, "0")}`;
    const puzzle = pack.puzzleInstances.find(p => p.editionId === editionId)!;
    const edition = pack.editions.find(e => e.id === editionId)!;
    const spark = pack.sparks.find(s => s.id === edition.sparkId)!;
    expect(puzzle.steps).toHaveLength(5);
    await page.getByRole("button", { name: "Archive" }).click();
    await page.getByRole("button", { name: `Open ${dayLabel}` }).click();
    for (const [index, step] of puzzle.steps.entries()) {
      await expect(page.getByText(`Step ${index + 1} of 5`)).toBeVisible();
      const accepted = step.answerVariants.find(v => v.decision === "accept")!;
      const rejected = step.answerVariants.find(v => v.decision === "reject")!;
      if (index === 0) {
        await inspect(page);
        await page.getByRole("button", { name: "Show hint" }).click();
        const secondHint = page.getByRole("button", { name: /Reveal a little more|Show hint/ });
        await secondHint.click();
        await expect(page.getByText("Hint 2 of 2", { exact: true })).toBeVisible();
        await selectResponse(page, step, rejected.response);
        await page.getByRole("button", { name: "Check answer" }).click();
        await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
        await inspect(page);
        await page.getByRole("button", { name: "Retry", exact: true }).click();
        await selectResponse(page, step, accepted.response);
        await page.getByRole("button", { name: "Return to route" }).click();
        await page.getByRole("button", { name: "Archive" }).click();
        await page.getByRole("button", { name: `Resume ${dayLabel}` }).click();
        await expect(page.getByText("Hint 2 of 2", { exact: true })).toBeVisible();
        await context.setOffline(true);
        expect(await page.evaluate(() => navigator.onLine)).toBe(false);
      }
      await selectResponse(page, step, accepted.response);
      await page.getByRole("button", { name: "Check answer" }).click();
      await expect(page.getByRole("heading", { name: feedback })).toBeFocused();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    }
    await expect(page.getByRole("heading", { name: spark.title })).toBeVisible();
    await expect(page.getByRole("button", { name: "Save to Pocket" })).toBeEnabled();
    await expect(page.getByRole("status").filter({ hasText: "Not saved to Pocket." })).toBeVisible();
    await inspect(page);
    if (day === 1) await capture(page, "spark");
    await page.getByRole("button", { name: "Save to Pocket" }).click();
    await expect(page.getByText("Saved to Pocket.", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Finish edition" }).click();
    await page.getByRole("button", { name: "Archive" }).click();
    await page.getByRole("button", { name: `Read story ${dayLabel}` }).click();
    await expect(page.getByRole("button", { name: "Undo save" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: spark.title })).toBeVisible();
    await expect(page.getByRole("button", { name: "Undo save" })).toBeVisible();
    await inspect(page);
    await page.getByRole("button", { name: "Back to today" }).click();
    await context.setOffline(false);
  }

  await page.clock.setFixedTime(new Date("2026-12-11T12:00:00Z"));
  await page.getByRole("button", { name: "Review due words" }).click();
  await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeVisible();
  await inspect(page);
  await capture(page, "review");
  const contextText = await page.locator(".due-review__card form > p").first().innerText();
  const prompt = pack.reviewPrompts.find(p => p.transferContext === contextText);
  if (!prompt) throw Error("The visible review is not bound to a candidate prompt");
  await page.getByLabel("Your reply").fill("Saya tidak pasti.");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Compare your reply" })).toBeVisible();
  await expect(page.getByText(prompt.answerModel, { exact: true }).last()).toBeVisible();
  await page.getByRole("button", { name: "Needs practice" }).click();
  await expect(page.getByRole("heading", { name: "Review feedback" })).toBeVisible();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  const nextContext = await page.locator(".due-review__card form > p").first().innerText();
  const nextPrompt = pack.reviewPrompts.find(p => p.transferContext === nextContext);
  if (!nextPrompt) throw Error("The next visible review is not bound to a candidate prompt");
  await page.getByLabel("Your reply").fill(nextPrompt.answerModel);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Review feedback" })).toBeVisible();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Defer today" }).click();
  await expect(page.getByRole("heading", { name: "Review deferred" })).toBeVisible();
  await inspect(page);
  const stored = await page.evaluate(async () => {
    const databases = await indexedDB.databases();
    const values = await Promise.all(databases.filter(db => db.name).map(db => new Promise<unknown>((resolve, reject) => {
      const request = indexedDB.open(db.name!);
      request.onerror = () => reject(request.error);
      request.onsuccess = async () => {
        const connection = request.result;
        try {
          const names = Array.from(connection.objectStoreNames);
          if (!names.length) { resolve([]); return; }
          const transaction = connection.transaction(names, "readonly");
          const rows = await Promise.all(names.map(name => new Promise<unknown>((done, fail) => {
            const read = transaction.objectStore(name).getAll();
            read.onsuccess = () => done(read.result);
            read.onerror = () => fail(read.error);
          })));
          resolve(rows);
        } catch (error) { reject(error); }
        finally { connection.close(); }
      };
    })));
    return JSON.stringify({ local: { ...localStorage }, session: { ...sessionStorage }, values });
  });
  // An attempt's editable draft is a legitimate runtime field. Check editorial
  // status values and metadata without treating that field name as a status.
  const storedForbidden = /agent-review-pending|agent-reviewed|release-eligible|not-reviewed|"(?:draft|released)"\s*:\s*"|:\s*"(?:draft|released)"|reviewerQualification|editorialReviewIds|answerVariants|responseRoutes|actorId|reviewReport|\/root\//i;
  expect(stored.match(storedForbidden)?.[0] ?? null).toBeNull();
});

for (const width of [320, 390, 768, 1440]) {
  test(`real candidate route and keyboard at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.clock.setFixedTime(new Date("2026-12-01T01:00:00Z"));
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Your daily route" })).toBeVisible();
    await expect(page.getByRole("navigation")).toBeVisible();
    await inspect(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await capture(page, `today-${width}`);
    const open = page.getByRole("button", { name: "Open current stop" });
    await open.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("Step 1 of 5")).toBeVisible();
    const radio = page.getByRole("radio").first();
    await radio.focus();
    await page.keyboard.press("Space");
    await expect(radio).toBeChecked();
    await expect(radio).toBeFocused();
    await expect(page.getByRole("button", { name: "Check answer" })).toBeEnabled();
    await expect(page.getByRole("status").filter({ hasText: /Saving progress|Checking answer/ })).toHaveCount(0);
    await inspect(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await capture(page, `puzzle-${width}`);
  });
}
