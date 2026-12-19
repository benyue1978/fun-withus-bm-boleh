import { selectResponse, stepsFor } from "./current-pack";
import { expect, test, type Page } from "@playwright/test";

const base = process.env.PUZZLE_TEST_BASE_URL ?? "http://127.0.0.1:4174";
const boundary = new Date("2027-01-31T16:00:00.000Z");

// Fail native IndexedDB transactions after the app has loaded its profile.
// The original method is restored before retrying.
async function failTransactions(page: Page) {
  await page.evaluate(() => {
    Reflect.set(window, "__originalIdbTransaction", IDBDatabase.prototype.transaction);
    IDBDatabase.prototype.transaction = function () {
      throw new DOMException("Synthetic quota failure", "QuotaExceededError");
    };
  });
}

async function restoreTransactions(page: Page) {
  await page.evaluate(() => {
    IDBDatabase.prototype.transaction = Reflect.get(window, "__originalIdbTransaction") as typeof IDBDatabase.prototype.transaction;
    Reflect.deleteProperty(window, "__originalIdbTransaction");
  });
}

async function openPuzzle(page: Page, fromToday = false) {
  await page.clock.setFixedTime(boundary);
  await page.goto(base + "/learn");
  await page.getByRole("button", { name: "Start lesson" }).click();
  await expect(page.getByRole("radio").first()).toBeVisible();
}

async function chooseFirst(page: Page) {
  await selectResponse(page, stepsFor(1)[0]);
  await expect(page.locator('input[value="' + stepsFor(1)[0].answerVariants.find(a => a.decision === "accept")!.response.optionId + '"]')).toBeChecked();
  await expect(page.getByRole("button", { name: "Check answer" })).toBeEnabled();
}

async function attemptCount(page: Page) {
  return page.evaluate(async () => {
    const modulePath = "/src/adapters/indexeddb-progress.ts";
    const { IndexedDBProgressRepository } = await import(modulePath);
    const repo = new IndexedDBProgressRepository();
    try { return (await repo.readAttempts("local-profile")).length as number; }
    finally { await repo.close(); }
  });
}

test("a stale submission offers a reload after another tab commits", async ({ page, context }) => {
  const second = await context.newPage();
  await openPuzzle(page);
  await openPuzzle(second);
  await chooseFirst(page);
  await selectResponse(second, stepsFor(1)[0]);
  await second.getByRole("button", { name: "Reload saved progress" }).click();
  await expect(second.locator('input[value="' + stepsFor(1)[0].answerVariants.find(a => a.decision === "accept")!.response.optionId + '"]')).toBeChecked();

  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
  await second.getByRole("button", { name: "Check answer" }).click();
  await expect(second.getByRole("button", { name: "Reload saved progress" })).toBeVisible();
  await second.getByRole("button", { name: "Reload saved progress" }).click();
  await expect(second.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
  expect(await attemptCount(second)).toBe(1);
  await second.close();
});

test("quota failure keeps the puzzle open and retries the same checkpoint", async ({ page }) => {
  await openPuzzle(page, true);
  await failTransactions(page);
  await selectResponse(page, stepsFor(1)[0]);
  const retry = page.getByRole("button", { name: "Retry saving progress" });
  await expect(retry).toBeVisible();
  await expect(page.getByRole("button", { name: "Today" })).toBeDisabled();
  await page.getByRole("link", { name: "BM Boleh" }).dispatchEvent("click");
  await expect(page).toHaveURL(/\/learn\/puzzle(?:\?|$)/);
  await page.goBack();
  await expect(page).toHaveURL(/\/learn\/puzzle(?:\?|$)/);
  await expect(retry).toBeVisible();

  await restoreTransactions(page);
  await retry.click();
  await expect(page.locator('input[value="' + stepsFor(1)[0].answerVariants.find(a => a.decision === "accept")!.response.optionId + '"]')).toBeChecked();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
  expect(await attemptCount(page)).toBe(1);
});

test("a failed submission retries without creating a duplicate attempt", async ({ page }) => {
  await openPuzzle(page);
  await chooseFirst(page);
  await failTransactions(page);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByText(/could not be confirmed/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Today" })).toBeDisabled();
  expect(await page.getByRole("heading", { name: "That fits the situation" }).count()).toBe(0);
  await restoreTransactions(page);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
  expect(await attemptCount(page)).toBe(1);
  await page.reload();
  await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
  expect(await attemptCount(page)).toBe(1);
});

test("hinted wrong answer resumes and a correct retry records each submission once", async ({ page }) => {
  await openPuzzle(page);
  await page.getByRole("button", { name: "Show hint" }).click();
  await expect(page.getByText("Hint 1 of 2", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Reveal a little more" }).click();
  await expect(page.getByText("Hint 2 of 2", { exact: true })).toBeVisible();
  await selectResponse(page, stepsFor(1)[0], "reject");
  await expect(page.getByRole("button", { name: "Check answer" })).toBeEnabled();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeVisible();
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await chooseFirst(page);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
  expect(await attemptCount(page)).toBe(2);
});

test("Continue persists step two before it is shown, including an immediate reload", async ({ page }) => {
  await openPuzzle(page);
  await chooseFirst(page);
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Step 2 of 8")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Step 2 of 8")).toBeVisible();
  expect(await attemptCount(page)).toBe(1);
});

test("a failed Continue save can be retried without losing the accepted step", async ({ page }) => {
  await openPuzzle(page);
  await chooseFirst(page);
  await page.getByRole("button", { name: "Check answer" }).click();
  const next = page.getByRole("button", { name: "Continue" });
  await expect(next).toBeVisible();
  await failTransactions(page);
  await next.click();
  await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: /progress|confirmation/i })).toBeVisible();
  await expect(page.getByRole("button", { name: "Today" })).toBeDisabled();
  await restoreTransactions(page);
  await page.getByRole("button", { name: "Retry saving progress" }).click();
  await expect(page.getByText("Step 2 of 8")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Step 2 of 8")).toBeVisible();
  expect(await attemptCount(page)).toBe(1);
});

test("an already loaded route opens the puzzle offline and restores its checkpoint", async ({ page, context }) => {
  await openPuzzle(page, true);
  await chooseFirst(page);
  await page.getByRole("button", { name: "Today" }).click();
  await expect(page.getByRole("button", { name: "Resume lesson" })).toBeVisible();
  await context.setOffline(true);
  try {
    await page.getByRole("button", { name: "Resume lesson" }).click();
    await expect(page.locator('input[value="' + stepsFor(1)[0].answerVariants.find(a => a.decision === "accept")!.response.optionId + '"]')).toBeChecked();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    expect(await attemptCount(page)).toBe(1);
  } finally {
    await context.setOffline(false);
  }
});

for (const scenario of [
  { name: "midnight", observed: null, due: "2027-02-01T21:00:00.000Z" },
  { name: "clock rollback", observed: "2027-02-01T16:10:00.000Z", due: "2027-02-02T21:00:00.000Z" },
]) {
  test(`a ${scenario.name} crash recovers the original review day`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(scenario.observed ?? "2027-02-01T15:59:00.000Z"));
    await page.goto(base + "/learn");
    await page.getByRole("button", { name: "Start lesson" }).click();
    await chooseFirst(page);
    if (scenario.observed) {
      await page.clock.setFixedTime(new Date("2027-02-01T15:59:00.000Z"));
    }
    // Interrupt the boundary after the accepted checkpoint but before scheduling.
    await page.evaluate(async () => {
      const modulePath = "/src/learner/review-session.ts";
      const { ReviewSessionStore } = await import(modulePath);
      ReviewSessionStore.prototype.schedulePrimary = async () => { throw new Error("Synthetic interruption"); };
    });
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByText(/could not be confirmed/i)).toBeVisible();
    await page.clock.setFixedTime(new Date("2027-02-03T01:00:00.000Z"));
    await page.reload();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    const heads = await page.evaluate(async () => {
      const modulePath = "/src/adapters/indexeddb-progress.ts";
      const { IndexedDBProgressRepository } = await import(modulePath);
      const repo = new IndexedDBProgressRepository();
      try { return await repo.readReviewHeads("local-profile") as { schedule: { dueAtUtc: string } }[]; }
      finally { await repo.close(); }
    });
    expect(heads).toHaveLength(1);
    expect(heads[0].schedule.dueAtUtc).toBe(scenario.due);
    expect(await attemptCount(page)).toBe(1);
  });
}
