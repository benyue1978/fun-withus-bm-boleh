import { expect, test } from "@playwright/test";
import { selectResponse, stepsFor } from "./current-pack";

const dev = process.env.VS08_DEV_URL ?? "http://127.0.0.1:4187";

test("opens the first review offline after a verified puzzle step", async ({ page, context }) => {
  await page.clock.setFixedTime(new Date("2027-02-01T00:00:00.000Z"));
  await page.goto(dev + "/learn");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.getByRole("button", { name: "Start lesson" }).click();
  await selectResponse(page, stepsFor(1)[0]);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
  await context.setOffline(true);
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await page.clock.setFixedTime(new Date("2027-02-01T21:00:00.000Z"));
  await page.getByRole("button", { name: "Review due words" }).click();
  await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeFocused();
  await page.getByRole("button", { name: "Defer today" }).click();
  await expect(page.getByRole("heading", { name: "Review deferred" })).toBeVisible();
  await context.setOffline(false);
});

test("accepted primary target reaches persisted review through defer, reload, rollback and offline answer", async ({ page, context }) => {
  await page.clock.setFixedTime(new Date("2027-02-01T00:00:00.000Z"));
  await page.goto(dev + "/learn");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.getByRole("button", { name: "Start lesson" }).click();
  await selectResponse(page, stepsFor(1)[0]);
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await page.getByRole("button", { name: "Review due words" }).click();
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();

  // Day 02 at 04:59:59 and 05:00 in the profile's Kuala Lumpur zone.
  await page.clock.setFixedTime(new Date("2027-02-01T20:59:59.000Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-02-01T21:00:00.000Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeVisible();
  await expect(page.getByText("Position 1 of 1 · 1 due")).toBeVisible();
  await expect(page.getByText(/first practiced this word in Day 01/)).toBeVisible();
  await page.getByLabel("Your reply").focus();
  await expect(page.getByLabel("Your reply")).toBeFocused();

  await context.setOffline(true);
  await page.getByRole("button", { name: "Defer today" }).click();
  await expect(page.getByRole("heading", { name: "Review deferred" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "20:00 MYT" })).toContainText("20:00 MYT");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();
  await context.setOffline(false);
  await page.reload();
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();

  // Moving the clock backwards must not erase the persisted high-water mark.
  await page.clock.setFixedTime(new Date("2027-02-01T01:00:00.000Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();
  await page.clock.setFixedTime(new Date("2027-02-02T12:00:00.000Z"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "A word in a new setting" })).toBeVisible();
  await context.setOffline(true);
  await page.getByLabel("Your reply").fill("A different synthetic reply");
  await page.getByRole("button", { name: "Check answer" }).click();
  await expect(page.getByRole("heading", { name: "Compare your reply" })).toBeFocused();
  await expect(page.getByText("Model reply", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Edit reply" }).click();
  await expect(page.getByLabel("Your reply")).toHaveValue("A different synthetic reply");
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "It fits" }).click();
  await expect(page.getByRole("heading", { name: "Review feedback" })).toBeVisible();
  await expect(page.getByRole("status").filter({ hasText: "You marked your reply as fitting the model" })).toContainText("You marked your reply as fitting the model");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();
  await context.setOffline(false);
  await page.reload();
  await expect(page.getByRole("heading", { name: "No reviews due" })).toBeVisible();

  const records = await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("bm-boleh-progress-current");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    return await new Promise<{ event: { kind: string; answer: string | null } }[]>((resolve, reject) => {
      const req = db.transaction("reviewEvents").objectStore("reviewEvents").getAll();
      req.onsuccess = () => { resolve(req.result); db.close(); };
      req.onerror = () => reject(req.error);
    });
  });
  expect(records.map(r => r.event.kind).sort()).toEqual(["answered", "deferred", "scheduled"]);
  expect(records.find(r => r.event.kind === "answered")?.event.answer).toBe("correct");
  await page.clock.setFixedTime(new Date("2027-02-04T21:00:00.000Z"));
  await page.reload();
  await page.getByLabel("Your reply").fill("Another synthetic reply");
  await page.getByRole("button", { name: "Check answer" }).click();
  await page.getByRole("button", { name: "Needs practice" }).click();
  await expect(page.getByRole("status").filter({ hasText: "You marked this for more practice" })).toContainText("You marked this for more practice");
});

test("review recovers unavailable pinned content without exposing workflow metadata", async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  try {
    await page.clock.setFixedTime(new Date("2027-02-01T00:00:00.000Z"));
    await page.goto(dev + "/learn");
    await page.getByRole("button", { name: "Start lesson" }).click();
    await selectResponse(page, stepsFor(1)[0]);
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    await page.clock.setFixedTime(new Date("2027-02-01T21:00:00.000Z"));
    await page.route("**/content/learner/projection-*.json", route => route.fulfill({ json: {} }));
    await page.goto(dev + "/learn/review");
    await expect(page.getByRole("heading", { name: "Route unavailable" })).toBeVisible();
    expect(await page.locator("body").innerText()).not.toMatch(/agent-review-pending|release-eligible|actorId/);
    await page.unroute("**/content/learner/projection-*.json");
    await page.goto(dev + "/learn");
    await expect(page.getByRole("heading", { name: "Your learning path" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Lesson 01" })).toBeVisible();
  } finally { await context.close(); }
});
