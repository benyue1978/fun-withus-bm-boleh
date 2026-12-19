import { pack, selectResponse, stepsFor } from "./current-pack";
import { expect, test } from "@playwright/test";
import { editionOpenId } from "../../src/domain/edition-progress";
import type {} from "./progress-harness";

const time = "2027-02-01T00:00:00.000Z";
const profile = { id: "local-profile", reviewTimezone: "Asia/Kuala_Lumpur", createdAt: time, lastObservedNowUtc: time };
const ref = { editionId: "edition-01", sparkId: "spark-01", contentVersionId: "version-1", packChecksum: "a".repeat(64) };
const opened = { ...ref, id: editionOpenId(profile.id, ref.contentVersionId, ref.packChecksum, ref.editionId, ref.sparkId),
  profileId: profile.id, openedAtUtc: time };
const action = { id: "edition-write-1", profileId: profile.id, occurredAt: time, kind: "record-edition-open" as const, editionOpen: opened };
const url = process.env.JOUR_TEST_BASE_URL ?? "http://127.0.0.1:4174";

test("edition open survives interrupted commit, export and idempotent import", async ({ page }) => {
  await page.goto(url + "/tests/browser/progress-harness.html");
  const result = await page.evaluate(async ({ profile, action }) => {
    const h = window.progressHarness;
    await h.open("edition-recovery");
    await h.repo.initializeProfile(profile);
    await h.open("edition-recovery", ["during-commit"]);
    const interrupted = await h.repo.recordEditionOpen(action);
    const before = await h.repo.exportProgress(profile.id, profile.createdAt);
    await h.open("edition-recovery");
    const pending = await h.repo.recoverPendingActions();
    const retry = await h.repo.retryAction(action.id);
    const exported = await h.repo.exportProgress(profile.id, profile.createdAt);
    await h.open("edition-import");
    await h.repo.applyImport(await h.repo.previewImport(exported.file));
    const repeated = await h.repo.applyImport(await h.repo.previewImport(exported.file));
    return { interrupted: interrupted.kind, before: before.file.editionOpens ?? [], journaled: before.pending.journaled,
      pending: pending.map(x => x.id), retry: retry.kind, exported: exported.file,
      imported: (await h.repo.exportProgress(profile.id, profile.createdAt)).file,
      repeated: repeated.entries.map(x => x.disposition) };
  }, { profile, action });
  expect(result.interrupted).toBe("journaled-pending");
  expect(result.before).toEqual([]);
  expect(result.journaled).toBe(1);
  expect(result.pending).toEqual([action.id]);
  expect(result.retry).toBe("persisted");
  expect(result.exported.formatVersion).toBe("1.6.0");
  expect(result.exported.editionOpens).toEqual([opened]);
  expect(result.imported).toEqual(result.exported);
  expect(result.repeated.every(x => x === "duplicate")).toBe(true);
});

test("invalid opens never enter the journal or portable export", async ({ page }) => {
  await page.goto(url + "/tests/browser/progress-harness.html");
  const result = await page.evaluate(async ({ profile, action }) => {
    const h = window.progressHarness;
    await h.open("edition-invalid");
    await h.repo.initializeProfile(profile);
    let rejected = false;
    try { await h.repo.recordEditionOpen({ ...action, editionOpen: { ...action.editionOpen, sparkId: "wrong" } }); }
    catch { rejected = true; }
    const file = await h.repo.exportProgress(profile.id, profile.createdAt);
    return { rejected, pending: file.pending.journaled, opens: await h.repo.readEditionOpens(profile.id) };
  }, { profile, action });
  expect(result).toEqual({ rejected: true, pending: 0, opens: [] });
});

test("opening the verified linked Spark records one edition open", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-31T16:00:00.000Z"));
  await page.goto(url + "/learn");
  await page.getByRole("button", { name: "Start lesson" }).click();
  for (let step = 1; step <= 8; step++) {
    await selectResponse(page, stepsFor(1)[step - 1]);
    await page.getByRole("button", { name: "Check answer" }).click();
    await page.getByRole("button", { name: "Continue" }).click();
  }
  await expect(page.getByRole("heading", { name: pack.sparks.find(s => s.id === pack.editions[0].sparkId)!.title })).toBeVisible();
  await expect(page.getByRole("button", { name: "Finish edition" })).toBeEnabled();
  const opens = await page.evaluate(async () => {
    const modulePath = "/src/adapters/indexeddb-progress.ts";
    const { IndexedDBProgressRepository } = await import(modulePath);
    const repo = new IndexedDBProgressRepository();
    try { return await repo.readEditionOpens("local-profile") as { editionId: string; sparkId: string; packChecksum: string }[]; }
    finally { await repo.close(); }
  });
  expect(opens).toHaveLength(1);
  expect(opens[0].editionId).toBe("l01");
  expect(opens[0].packChecksum).toMatch(/^[a-f0-9]{64}$/);
  await page.getByRole("button", { name: "Finish edition" }).click();
});
