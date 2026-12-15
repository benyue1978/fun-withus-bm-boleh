import { expect, test } from "@playwright/test";
import type {} from "./progress-harness";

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

test("completed puzzle opens the linked Spark in the development journey", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-31T16:00:00Z"));
  await page.goto("http://127.0.0.1:4174/learn");
  await page.getByRole("button", { name: "Start today’s route" }).click();
  for (let step = 1; step <= 5; step++) {
    await page.getByRole("radio", { name: /Synthetic correct choice/ }).check();
    await page.getByRole("button", { name: "Check answer" }).click();
    await expect(page.getByRole("heading", { name: "That fits the situation" })).toBeVisible();
    await page.getByRole("button", { name: "Continue" }).click();
  }
  await expect(page).toHaveURL(/\/learn\/spark$/);
  await expect(page.getByRole("heading", { name: "Synthetic Spark 1" })).toBeVisible();
  await page.getByRole("button", { name: "Save to Pocket" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved to Pocket.");
  await page.getByRole("button", { name: "Undo save" }).click();
  await expect(page.getByRole("status")).toHaveText("Not saved to Pocket.");
  await page.getByRole("button", { name: "Finish edition" }).click();
  await expect(page.getByRole("heading", { name: "Your first stop" })).toBeVisible();
});
