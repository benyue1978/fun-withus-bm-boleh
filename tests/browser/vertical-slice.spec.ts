import { expect, test } from "@playwright/test";
import { lessonId, pack, selectResponse, stepsFor } from "./current-pack";

async function observedClock(page: import("@playwright/test").Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("bm-boleh-progress-current", 1);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      return await new Promise<string | undefined>((resolve, reject) => {
        const request = db.transaction("profiles").objectStore("profiles").get("local-profile");
        request.onsuccess = () => resolve(request.result?.lastObservedNowUtc as string | undefined);
        request.onerror = () => reject(request.error);
      });
    } finally { db.close(); }
  });
}

test("vertical slice preserves accepted work, save and review across reload and clock rollback", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-31T15:59:59.999Z"));
  await page.goto("http://127.0.0.1:4189/learn");
  await expect(page.getByRole("heading", { name: "Your learning path" })).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-01-31T16:00:00.000Z"));
  await page.reload();
  await page.getByRole("button", { name: "Start lesson" }).click();
  await page.getByRole("button", { name: "Show hint" }).click();
  await selectResponse(page, stepsFor(1)[0], "reject");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("button", { name: "Retry", exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Retry", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  const steps = stepsFor(1);
  for (const [index, step] of steps.entries()) {
    await selectResponse(page, step);
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("button", { name: "Continue", exact: true })).toBeVisible();
    if (index === steps.length - 1) {
      await page.reload();
      await expect(page.getByRole("button", { name: "Continue", exact: true })).toBeVisible();
    }
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  const edition = pack.editions.find(e => e.id === lessonId(1))!;
  await expect(page.getByRole("heading", { name: pack.sparks.find(s => s.id === edition.sparkId)!.title })).toBeVisible();
  await page.getByRole("button", { name: "Save to Pocket" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved to Pocket." })).toHaveText("Saved to Pocket.");
  await page.getByRole("button", { name: "Undo save" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Not saved to Pocket." })).toHaveText("Not saved to Pocket.");
  await page.getByRole("button", { name: "Finish edition" }).click();
  await page.clock.setFixedTime(new Date("2027-02-01T21:00:00.000Z"));
  await page.getByRole("button", { name: "Review due words" }).click();
  await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeVisible();
  await page.getByRole("button", { name: "Defer today" }).click();
  await expect(page.getByRole("heading", { name: "Review deferred" })).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  for (let remaining = 7; remaining > 0; remaining--) {
    await expect(page.getByText(new RegExp(remaining + " due"))).toBeVisible();
    await page.getByRole("button", { name: "Defer today" }).click();
    await expect(page.getByRole("heading", { name: "Review deferred" })).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
  }
  await page.reload();
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-02-02T12:00:00.000Z"));
  await page.reload();
  await expect(page.getByText("Position 1 of 8 · 8 due")).toBeVisible();
  await expect.poll(() => observedClock(page)).toBe("2027-02-02T12:00:00.000Z");

  // Move the device clock before the original due instant after persisting
  // the later observation. Due work must remain available after reload.
  await page.clock.setFixedTime(new Date("2027-02-01T16:00:00.000Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeVisible();
  await expect(page.getByText("Position 1 of 8 · 8 due")).toBeVisible();
  await expect.poll(() => observedClock(page)).toBe("2027-02-02T12:00:00.000Z");
  await page.getByLabel("Your reply").fill("Synthetic alternative");
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "It fits" }).click();
  await expect(page.getByRole("status").filter({ hasText: "You marked your reply as fitting the model" })).toBeVisible();
});
