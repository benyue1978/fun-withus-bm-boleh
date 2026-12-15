import { expect, test } from "@playwright/test";
import type {} from "./progress-harness";

const url = "http://127.0.0.1:4174/tests/browser/progress-harness.html";

test("journal survives reload and commits offline", async ({ page, context }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-reload");
    return (await h.repo.stageAction(h.attemptAction())).kind;
  })).toBe("journaled-pending");
  await page.reload();
  await page.waitForFunction(() => !!window.progressHarness);
  await page.evaluate(async () => window.progressHarness.open("browser-reload"));
  await context.setOffline(true);
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    const pending = await h.repo.recoverPendingActions();
    const outcomes = await Promise.all(pending.map(action => h.repo.retryAction(action.id)));
    const saved = await h.repo.saveTarget(h.saveAction());
    return { outcomes: outcomes.map(x => x.kind), saved: saved.kind,
      attempts: (await h.repo.readAttempts("profile-1")).length,
      targets: (await h.repo.readSavedTargets("profile-1")).length };
  })).toEqual({ outcomes: ["persisted"], saved: "persisted", attempts: 1, targets: 1 });
  await context.setOffline(false);
  await page.reload();
  await page.waitForFunction(() => !!window.progressHarness);
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-reload");
    return [(await h.repo.readAttempts("profile-1")).length, (await h.repo.readSavedTargets("profile-1")).length];
  })).toEqual([1, 1]);
});

test("failure, retry, lost acknowledgements and conflicting IDs", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-failure", ["before-journal", "during-commit", "after-commit"]);
    const memory = await h.repo.recordAttempt(h.attemptAction());
    const pending = await h.repo.retryAction("action-1");
    const countBefore = (await h.repo.readAttempts("profile-1")).length;
    const retry = await h.repo.retryAction("action-1");
    const conflicting = h.attemptAction();
    conflicting.attempt.outcome = "incorrect";
    let conflict = "";
    try { await h.repo.recordAttempt(conflicting); } catch (error) { conflict = (error as Error).name; }
    return { memory: memory.kind, warning: memory.kind === "memory-only-pending" && memory.lossWarning.includes("reload"),
      pending: pending.kind, countBefore, retry: retry.kind, conflict,
      count: (await h.repo.readAttempts("profile-1")).length };
  });
  expect(result).toEqual({ memory: "memory-only-pending", warning: true, pending: "journaled-pending",
    countBefore: 0, retry: "persisted", conflict: "ActionConflict", count: 1 });
});

test("two tabs serialize matching writes", async ({ page, context }) => {
  const second = await context.newPage();
  await Promise.all([page.goto(url), second.goto(url)]);
  await Promise.all([page.waitForFunction(() => !!window.progressHarness), second.waitForFunction(() => !!window.progressHarness)]);
  const writes = await Promise.all([page, second].map(tab => tab.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-concurrent");
    return (await h.repo.recordAttempt(h.attemptAction())).kind;
  })));
  expect(writes).toEqual(["persisted", "persisted"]);
  expect(await page.evaluate(async () => (await window.progressHarness.repo.readAttempts("profile-1")).length)).toBe(1);
  await second.close();
});

test("memory-only action is lost on reload while journaled action survives", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-loss", ["before-journal"]);
    return (await h.repo.stageAction(h.attemptAction())).kind;
  })).toBe("memory-only-pending");
  await page.reload();
  await page.waitForFunction(() => !!window.progressHarness);
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-loss", ["during-commit"]);
    const pending = await h.repo.recoverPendingActions();
    const saved = await h.repo.saveTarget(h.saveAction());
    return { pending: pending.length, saved: saved.kind };
  })).toEqual({ pending: 0, saved: "journaled-pending" });
  await page.reload();
  await page.waitForFunction(() => !!window.progressHarness);
  expect(await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-loss");
    const pending = await h.repo.recoverPendingActions();
    const outcomes = await Promise.all(pending.map(action => h.repo.retryAction(action.id)));
    return { outcomes: outcomes.map(x => x.kind), targets: (await h.repo.readSavedTargets("profile-1")).length };
  })).toEqual({ outcomes: ["persisted"], targets: 1 });
});

test("saving the same target twice retains one saved record", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-same-target");
    const results = await Promise.all([h.repo.saveTarget(h.saveAction("save-a")), h.repo.saveTarget(h.saveAction("save-b"))]);
    return { outcomes: results.map(x => x.kind), targets: (await h.repo.readSavedTargets("profile-1")).length };
  });
  expect(result).toEqual({ outcomes: ["persisted", "persisted"], targets: 1 });
});
