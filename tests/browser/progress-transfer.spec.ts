import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import type {} from "./progress-harness";
import type { PortableProgressFile } from "../../src/domain/progress-transfer";

const url = "http://127.0.0.1:4174/tests/browser/progress-harness.html";
const fixture = JSON.parse(readFileSync("artifacts/EXP-01/synthetic-progress.v1.json", "utf8")) as PortableProgressFile;

test("portable import round trips and repeats without duplicate effects", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async file => {
    const h = window.progressHarness;
    await h.open("transfer-source");
    const initial = await h.repo.previewImport(file);
    await h.repo.applyImport(initial);
    const { file: exported } = await h.repo.exportProgress(file.profile.id, file.exportedAt);
    await h.open("transfer-destination");
    const preview = await h.repo.previewImport(JSON.stringify(exported));
    const first = await h.repo.applyImport(preview);
    const repeated = await h.repo.applyImport(await h.repo.previewImport(exported));
    return { exported: (await h.repo.exportProgress(file.profile.id, file.exportedAt)).file,
      first: first.entries.map(x => x.disposition), repeated: repeated.entries.map(x => x.disposition) };
  }, fixture);
  expect(result.exported).toEqual(fixture);
  expect(result.first).toEqual(["addition", "addition", "addition"]);
  expect(result.repeated).toEqual(["duplicate", "duplicate", "duplicate"]);
});

test("conflicts, changed previews and invalid files preserve stored records", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async file => {
    const h = window.progressHarness;
    await h.open("transfer-conflict");
    await h.repo.applyImport(await h.repo.previewImport(file));
    const changed = structuredClone(file);
    changed.attempts[0].outcome = "incorrect";
    changed.savedTargets.push({ ...changed.savedTargets[0], id: "another-save", targetId: "another-target" });
    const preview = await h.repo.previewImport(changed);
    const report = await h.repo.applyImport(preview);
    const stale = await h.repo.previewImport(file);
    stale.file.attempts[0].outcome = "incorrect";
    let mutated = "";
    try { await h.repo.applyImport(stale); } catch (error) { mutated = (error as Error).message; }
    let invalid = "";
    try { await h.repo.previewImport({ ...file, formatVersion: "99" }); } catch (error) { invalid = (error as Error).name; }
    return { dispositions: report.entries.map(x => x.disposition), mutated, invalid,
      exported: (await h.repo.exportProgress(file.profile.id, file.exportedAt)).file };
  }, fixture);
  expect(result.dispositions).toEqual(["duplicate", "conflict", "duplicate", "addition"]);
  expect(result.mutated).toBe("Import preview file changed");
  expect(result.invalid).toBe("ProgressFileError");
  expect(result.exported.attempts).toEqual(fixture.attempts);
  expect(result.exported.savedTargets).toHaveLength(2);
});

test("a stale preview is rejected atomically", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async file => {
    const h = window.progressHarness;
    await h.open("transfer-stale");
    const preview = await h.repo.previewImport(file);
    await h.repo.applyImport(await h.repo.previewImport(file));
    let error = "";
    try { await h.repo.applyImport(preview); } catch (e) { error = (e as Error).message; }
    return { error, exported: (await h.repo.exportProgress(file.profile.id, file.exportedAt)).file };
  }, fixture);
  expect(result.error).toBe("Import preview is stale");
  expect(result.exported).toEqual(fixture);
});

test("version 1 database upgrades without losing existing attempts", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async file => {
    await new Promise<void>((resolve, reject) => {
      const req = indexedDB.open("transfer-upgrade", 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        db.createObjectStore("pendingActions", { keyPath: "id" }).createIndex("recordKey", "recordKey", { unique: true });
        db.createObjectStore("receipts", { keyPath: "id" });
        db.createObjectStore("attemptEvents", { keyPath: "id" }).add(file.attempts[0]);
        db.createObjectStore("savedTargets", { keyPath: "id" }).createIndex("profileTarget", ["profileId", "targetId"], { unique: true });
      };
      req.onerror = () => reject(req.error);
      req.onsuccess = () => { req.result.close(); resolve(); };
    });
    const h = window.progressHarness;
    await h.open("transfer-upgrade");
    await h.repo.initializeProfile(file.profile);
    const { file: exported } = await h.repo.exportProgress(file.profile.id, file.exportedAt);
    return { attempts: exported.attempts, saved: exported.savedTargets };
  }, fixture);
  expect(result).toEqual({ attempts: fixture.attempts, saved: [] });
});

test("pending local records block conflicting imports until recovered", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async file => {
    const h = window.progressHarness;
    await h.open("transfer-pending");
    const action = h.attemptAction("pending");
    action.attempt.id = file.attempts[0].id;
    await h.repo.stageAction(action);
    const preview = await h.repo.previewImport(file);
    return preview.entries.map(x => [x.collection, x.disposition]);
  }, fixture);
  expect(result).toEqual([["profile", "addition"], ["attempts", "conflict"], ["savedTargets", "addition"]]);
});

test("export reports excluded journaled and memory-only work", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async file => {
    const h = window.progressHarness;
    await h.open("transfer-pending-export", ["before-journal"]);
    await h.repo.initializeProfile({ ...file.profile, id: "profile-1" });
    await h.repo.stageAction(h.attemptAction("memory"));
    await h.repo.stageAction(h.saveAction("journal"));
    const exported = await h.repo.exportProgress("profile-1", file.exportedAt);
    return { pending: exported.pending, attempts: exported.file.attempts.length, saved: exported.file.savedTargets.length };
  }, fixture);
  expect(result).toEqual({ pending: { journaled: 1, memoryOnly: 1 }, attempts: 0, saved: 0 });
});

test("profile clock high water advances and never moves backwards on import", async ({ page }) => {
  await page.goto(url);
  await page.waitForFunction(() => !!window.progressHarness);
  const result = await page.evaluate(async file => {
    const h = window.progressHarness;
    await h.open("transfer-clock");
    await h.repo.applyImport(await h.repo.previewImport(file));
    const newer = structuredClone(file);
    newer.profile.lastObservedNowUtc = "2027-02-09T06:05:00Z";
    const preview = await h.repo.previewImport(newer);
    await h.repo.applyImport(preview);
    const older = await h.repo.previewImport(file);
    const exported = await h.repo.exportProgress(file.profile.id, file.exportedAt);
    return { newer: preview.entries[0].disposition, older: older.entries[0].disposition, clock: exported.file.profile.lastObservedNowUtc };
  }, fixture);
  expect(result).toEqual({ newer: "update", older: "duplicate", clock: "2027-02-09T06:05:00Z" });
});
