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

test("caller mutation during a write cannot redirect the commit", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-mutable-action");
    const action = h.attemptAction("original");
    const writing = h.repo.recordAttempt(action);
    action.id = "changed";
    action.attempt.id = "changed-attempt";
    const outcome = await writing;
    const attempts = await h.repo.readAttempts("profile-1");
    return { outcome, ids: attempts.map(x => x.id), pending: await h.repo.recoverPendingActions() };
  });
  expect(result).toEqual({ outcome: { kind: "persisted", actionId: "original" }, ids: ["attempt-original"], pending: [] });
});

test("concurrent failed journal stages cannot overwrite a different memory payload", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-memory-conflict", ["before-journal"]);
    const first = h.attemptAction();
    const second = h.attemptAction();
    second.attempt.outcome = "incorrect";
    const staged = await Promise.allSettled([h.repo.stageAction(first), h.repo.stageAction(second)]);
    const retry = await h.repo.retryAction("action-1");
    const attempts = await h.repo.readAttempts("profile-1");
    return { statuses: staged.map(x => x.status === "fulfilled" ? x.value.kind : (x.reason as Error).name),
      retry: retry.kind, outcome: attempts[0]?.outcome };
  });
  expect(result).toEqual({ statuses: ["memory-only-pending", "ActionConflict"], retry: "persisted", outcome: "correct" });
});

test("conflicting domain IDs are rejected before they enter the journal", async ({ page, context }) => {
  const second = await context.newPage();
  await Promise.all([page.goto(url), second.goto(url)]);
  await Promise.all([page.waitForFunction(() => !!window.progressHarness), second.waitForFunction(() => !!window.progressHarness)]);
  const results = await Promise.all([page, second].map((tab, index) => tab.evaluate(async i => {
    const h = window.progressHarness;
    await h.open("browser-record-conflict");
    const action = h.attemptAction(`action-${i}`);
    action.attempt.id = "shared-record";
    action.attempt.outcome = i === 0 ? "correct" : "incorrect";
    try { return (await h.repo.stageAction(action)).kind; }
    catch (error) { return (error as Error).name; }
  }, index)));
  expect(results.sort()).toEqual(["ActionConflict", "journaled-pending"]);
  const recovery = await page.evaluate(async () => {
    const h = window.progressHarness;
    const pending = await h.repo.recoverPendingActions();
    const outcome = await h.repo.retryAction(pending[0].id);
    const other = h.attemptAction("third");
    other.attempt.id = "shared-record";
    other.attempt.outcome = pending[0].kind === "record-attempt" && pending[0].attempt.outcome === "correct" ? "incorrect" : "correct";
    let conflict = "";
    try { await h.repo.stageAction(other); } catch (error) { conflict = (error as Error).name; }
    return { count: pending.length, outcome: outcome.kind, conflict, remaining: (await h.repo.recoverPendingActions()).length };
  });
  expect(recovery).toEqual({ count: 1, outcome: "persisted", conflict: "ActionConflict", remaining: 0 });
  await second.close();
});

test("overlapping failures retain previously acknowledged durability", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-ack-overlap", ["before-commit", "before-inspect"]);
    const action = h.attemptAction();
    await h.repo.stageAction(action);
    const commits = await Promise.all([h.repo.commitAction(action.id), h.repo.commitAction(action.id)]);
    await h.open("browser-ack-stage", ["before-journal", "before-inspect"]);
    await h.repo.stageAction(action); // The injected failure is consumed before the first acknowledgement.
    const stages = await Promise.all([h.repo.stageAction(action), h.repo.commitAction(action.id)]);
    return { commits: commits.map(x => x.kind), stages: stages.map(x => x.kind) };
  });
  expect(result.commits).toContain("persisted");
  expect(result.commits).not.toContain("memory-only-pending");
  expect(result.stages).toEqual(["journaled-pending", "persisted"]);
});

test("one recovery conflict preserves unrelated journal entries", async ({ page, context }) => {
  const second = await context.newPage();
  await Promise.all([page.goto(url), second.goto(url)]);
  await Promise.all([page.waitForFunction(() => !!window.progressHarness), second.waitForFunction(() => !!window.progressHarness)]);
  await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-recovery-conflict", ["before-journal"]);
    await h.repo.stageAction(h.attemptAction());
  });
  await second.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-recovery-conflict");
    const conflicting = h.attemptAction();
    conflicting.attempt.outcome = "incorrect";
    await h.repo.stageAction(conflicting);
    await h.repo.stageAction(h.saveAction());
  });
  const result = await page.evaluate(async () => {
    const h = window.progressHarness;
    const actions = await h.repo.recoverPendingActions();
    const conflicts = h.repo.recoveryConflicts();
    const outcomes = await Promise.all(actions.map(x => h.repo.retryAction(x.id)));
    let conflict = "";
    try { await h.repo.retryAction("action-1"); } catch (error) { conflict = (error as Error).name; }
    return { ids: actions.map(x => x.id), conflicts, outcomes: outcomes.map(x => x.kind), conflict };
  });
  expect(result).toEqual({ ids: ["save-1"], conflicts: ["action-1"], outcomes: ["persisted"], conflict: "ActionConflict" });
  await second.close();
});

test("acknowledged writes survive a subsequent fault and failed inspection", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async () => {
    const h = window.progressHarness;
    await h.open("browser-ack-fault", ["after-journal", "before-inspect", "after-commit"]);
    const action = h.attemptAction();
    const staged = await h.repo.stageAction(action);
    const committed = await h.repo.commitAction(action.id);
    return { staged: staged.kind, committed: committed.kind, attempts: (await h.repo.readAttempts("profile-1")).length };
  });
  expect(result).toEqual({ staged: "journaled-pending", committed: "persisted", attempts: 1 });
});
