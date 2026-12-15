import { expect, test } from "@playwright/test";

async function observedClock(page: import("@playwright/test").Page) {
  return page.evaluate(async () => {
    const modulePath = "/src/adapters/indexeddb-progress.ts";
    const { IndexedDBProgressRepository } = await import(modulePath);
    const repo = new IndexedDBProgressRepository();
    try { return (await repo.readProfile("local-profile"))?.lastObservedNowUtc as string | undefined; }
    finally { await repo.close(); }
  });
}

test("vertical slice preserves accepted work, save and review across reload and clock rollback", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-31T15:59:59.999Z"));
  await page.goto("http://127.0.0.1:4174/learn");
  await expect(page.getByRole("heading", { name: "The route opens 1 Feb 2027" })).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-01-31T16:00:00.000Z"));
  await page.reload();
  await page.getByRole("button", { name: "Start today’s route" }).click();
  await page.getByRole("button", { name: "Show hint" }).click();
  await page.getByRole("radio").nth(1).check();
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeFocused();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Try again" })).toBeVisible();
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  for (let step = 1; step <= 5; step++) {
    await page.getByRole("radio", { name: /Synthetic correct choice/ }).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    if (step === 5) {
      await page.reload();
      await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    }
    await page.getByRole("button", { name: "Continue" }).click();
  }
  await expect(page.getByRole("heading", { name: "Synthetic Spark 1" })).toBeVisible();
  await page.getByRole("button", { name: "Save to Pocket" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved to Pocket.");
  await page.getByRole("button", { name: "Undo save" }).click();
  await expect(page.getByRole("status")).toHaveText("Not saved to Pocket.");
  await page.getByRole("button", { name: "Finish edition" }).click();
  await page.clock.setFixedTime(new Date("2027-02-01T21:00:00.000Z"));
  await page.getByRole("button", { name: "Review due words" }).click();
  await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeFocused();
  await page.getByRole("button", { name: "Defer today" }).click();
  await expect(page.getByRole("heading", { name: "Review deferred" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  for (let remaining = 4; remaining > 0; remaining--) {
    await expect(page.getByText(new RegExp(remaining + " due"))).toBeVisible();
    await page.getByRole("button", { name: "Defer today" }).click();
    await expect(page.getByRole("heading", { name: "Review deferred" })).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
  }
  await page.reload();
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-02-02T12:00:00.000Z"));
  await page.reload();
  await expect(page.getByText("Position 1 of 5 · 5 due")).toBeVisible();
  await expect.poll(() => observedClock(page)).toBe("2027-02-02T12:00:00.000Z");

  // Move the device clock before the original due instant after persisting
  // the later observation. Due work must remain available after reload.
  await page.clock.setFixedTime(new Date("2027-02-01T16:00:00.000Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeFocused();
  await expect(page.getByText("Position 1 of 5 · 5 due")).toBeVisible();
  await expect.poll(() => observedClock(page)).toBe("2027-02-02T12:00:00.000Z");
  await page.getByLabel("Your reply").fill("Synthetic alternative");
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "It fits" }).click();
  await expect(page.getByRole("status")).toContainText("You marked your reply as fitting the model");
});
