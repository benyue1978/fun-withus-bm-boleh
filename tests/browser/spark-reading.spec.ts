import { expect, test } from "@playwright/test";
import type {} from "./progress-harness";
import { lessonId, pack, selectResponse, stepsFor } from "./current-pack";

test("journaled undo survives reload and cannot remove a later save", async ({ page }) => {
  await page.goto("http://127.0.0.1:4174/tests/browser/progress-harness.html");
  await page.waitForFunction(() => !!window.progressHarness);
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("spark-undo");
    const result = await h.repo.saveTarget(h.saveAction("original"));
    return result.kind;
  })).toBe("persisted");
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("spark-undo", ["during-commit"]);
    const original = (await h.repo.readSavedTargets("profile-1"))[0];
    const action = { id: "undo-original", profileId: "profile-1", occurredAt: original.createdAt,
      kind: "unsave-target" as const, savedTarget: original };
    const outcome = await h.repo.unsaveTarget(action);
    return { outcome: outcome.kind, count: (await h.repo.readSavedTargets("profile-1")).length };
  })).toEqual({ outcome: "journaled-pending", count: 1 });
  await page.reload();
  await page.waitForFunction(() => !!window.progressHarness);
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("spark-undo");
    const pending = await h.repo.recoverPendingActions();
    const undo = pending[0];
    if (undo.kind !== "unsave-target") throw new Error("Missing undo");
    const result = await h.repo.retryAction(undo.id);
    const removed = (await h.repo.readSavedTargets("profile-1")).length;
    const later = await h.repo.saveTarget(h.saveAction("later"));
    const repeated = await h.repo.unsaveTarget(undo);
    const stale = await h.repo.unsaveTarget({ ...undo, id: "another-undo" });
    const saved = await h.repo.readSavedTargets("profile-1");
    return { result: result.kind, removed, later: later.kind, repeated: repeated.kind, stale: stale.kind,
      saved: saved.map(x => x.id) };
  })).toEqual({ result: "persisted", removed: 0, later: "persisted", repeated: "persisted",
    stale: "persisted", saved: ["target-record-later"] });
});

test("undo rejects a changed record and journals the matching removal", async ({ page }) => {
  await page.goto("http://127.0.0.1:4174/tests/browser/progress-harness.html");
  await page.waitForFunction(() => !!window.progressHarness);
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("spark-undo-conflict");
    const save = h.saveAction("original");
    await h.repo.saveTarget(save);
    let conflict = "";
    try { await h.repo.unsaveTarget({ ...save, id: "bad-undo", kind: "unsave-target",
      savedTarget: { ...save.savedTarget, targetId: "different" } }); }
    catch (error) { conflict = (error as Error).name; }
    await h.repo.stageAction({ ...save, id: "pending-undo", kind: "unsave-target" });
    return { conflict, count: (await h.repo.readSavedTargets("profile-1")).length,
      pending: (await h.repo.recoverPendingActions()).map(x => x.kind) };
  })).toEqual({ conflict: "ActionConflict", count: 1, pending: ["unsave-target"] });
});

test("opposing changes reserve a target across tabs and recover in order", async ({ page, context }) => {
  const second = await context.newPage();
  const url = "http://127.0.0.1:4174/tests/browser/progress-harness.html";
  await Promise.all([page.goto(url), second.goto(url)]);
  await Promise.all([page, second].map(tab => tab.waitForFunction(() => !!window.progressHarness)));
  await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("spark-target-reservation");
    const save = h.saveAction("original");
    await h.repo.saveTarget(save);
    const original = (await h.repo.readSavedTargets("profile-1"))[0];
    await h.repo.stageAction({ id: "pending-undo", profileId: "profile-1", occurredAt: original.createdAt,
      kind: "unsave-target", savedTarget: original });
  });
  expect(await second.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("spark-target-reservation");
    try { await h.repo.saveTarget(h.saveAction("racing-save")); return "unexpected"; }
    catch (error) { return (error as Error).name; }
  })).toBe("ActionConflict");
  await page.reload();
  await page.waitForFunction(() => !!window.progressHarness);
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("spark-target-reservation");
    const pending = await h.repo.recoverPendingActions();
    const undone = await h.repo.retryAction(pending[0].id);
    const saved = await h.repo.saveTarget(h.saveAction("after-undo"));
    return { undone: undone.kind, saved: saved.kind,
      ids: (await h.repo.readSavedTargets("profile-1")).map(x => x.id) };
  })).toEqual({ undone: "persisted", saved: "persisted", ids: ["target-record-after-undo"] });
  await second.close();
});

for (const width of [390, 1440]) {
  test(`Spark reading and confirmed undo at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    await page.goto("http://127.0.0.1:4174/artifacts/VS-03/preview.html");
    const capture = async (name: string) => {
      if (process.env.VS03_CAPTURE !== "1") return;
      const { mkdir } = await import("node:fs/promises");
      await mkdir("artifacts/VS-03/captures", { recursive: true });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/VS-03/captures/${width}-${name}.png`, fullPage: true });
    };
    await expect(page.getByRole("heading", { name: "At the morning stall" })).toBeFocused();
    await expect(page.getByRole("button", { name: "Save to Pocket" })).toBeEnabled();
    await capture("reading");
    const highlight = page.getByRole("button", { name: "dibungkus" });
    await highlight.focus();
    await page.keyboard.press("Enter");
    await expect(highlight).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("to be wrapped for takeaway")).toBeVisible();
    await capture("gloss");
    await page.getByRole("button", { name: "Save to Pocket" }).click();
    await expect(page.getByRole("status")).toHaveText("Saved to Pocket.");
    await capture("saved");
    await page.reload();
    await expect(page.getByRole("status")).toHaveText("Saved to Pocket.");
    await page.getByRole("button", { name: "Undo save" }).click();
    await expect(page.getByRole("status")).toHaveText("Not saved to Pocket.");
    await capture("undone");
  });
}

test("completed puzzle opens the linked Spark in the current journey", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-31T16:00:00Z"));
  await page.goto("http://127.0.0.1:4189/learn");
  await page.getByRole("button", { name: "Start lesson" }).click();
  for (const step of stepsFor(1)) {
    await selectResponse(page, step);
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  const edition = pack.editions.find(e => e.id === lessonId(1))!;
  await expect(page.getByRole("heading", { name: pack.sparks.find(s => s.id === edition.sparkId)!.title })).toBeVisible();
  await page.getByRole("button", { name: "Save to Pocket" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved to Pocket." })).toBeVisible();
  await page.getByRole("button", { name: "Undo save" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Not saved to Pocket." })).toBeVisible();
  await page.getByRole("button", { name: "Finish edition" }).click();
  await expect(page.getByRole("heading", { name: "Your learning path" })).toBeVisible();
});

test("a pending Spark change restores on an offline reload of the learner route", async ({ page, context }) => {
  await page.clock.setFixedTime(new Date("2027-01-31T16:00:00Z"));
  await page.goto("http://127.0.0.1:4189/learn");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await page.getByRole("button", { name: "Start lesson" }).click();
  for (const step of stepsFor(1)) {
    await selectResponse(page, step);
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  const edition = pack.editions.find(e => e.id === lessonId(1))!;
  await expect(page.getByRole("heading", { name: pack.sparks.find(s => s.id === edition.sparkId)!.title })).toBeVisible();
  // Abort the real commit after the journal has been written.
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.delete;
    IDBObjectStore.prototype.delete = function (key) {
      if (this.name === "pendingActions") {
        this.transaction.abort();
        throw new Error("Synthetic commit failure");
      }
      return original.call(this, key);
    };
    document.addEventListener("restore-commit", () => { IDBObjectStore.prototype.delete = original; }, { once: true });
  });
  await page.getByRole("button", { name: "Save to Pocket" }).click();
  await expect(page.getByText("Change pending in the local journal. Retry to confirm.")).toBeVisible();
  await page.evaluate(() => document.dispatchEvent(new Event("restore-commit")));
  await context.setOffline(true);
  await page.reload();
  await expect(page).toHaveURL(/\/learn/);
  await expect(page.getByText("Change pending in the local journal. Retry to confirm.")).toBeVisible();
  await page.getByRole("button", { name: "Retry save" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Saved to Pocket." })).toHaveText("Saved to Pocket.");
  await page.getByRole("button", { name: "Undo save" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Not saved to Pocket." })).toHaveText("Not saved to Pocket.");
});
