import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import type { PortableProgressFile } from "../../src/domain/progress-transfer";
import type {} from "./progress-harness";

const names = ["exp-01-original", "historical-pack-v1.1-progress-v1.0",
  "historical-pack-v1.1-progress-v1.1", "current-pack-v1.2-progress-v1.2", "current-pack-v1.2-progress-v1.3"];
const cases = names.map(name => ({ name, file: JSON.parse(readFileSync(`artifacts/FIX-02/fixtures/${name}.json`, "utf8")) as PortableProgressFile }));
const exportTime = "2027-02-08T06:05:00.000Z";
const base = process.env.FIX02_BASE_URL ?? "http://127.0.0.1:4174";
const bytes = (value: unknown) => JSON.stringify(value, null, 2) + "\n";
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const evidence: { name: string; inputVersion: string; outputVersion: string; inputSha256: string;
  outputSha256: string; records: Record<string, number>; first: string[]; repeated: string[]; conflict: string }[] = [];

for (const { name, file } of cases) {
  test(`clean profile imports and re-exports ${name}`, async ({ page }) => {
    await page.goto(base + "/tests/browser/progress-harness.html");
    await page.waitForFunction(() => !!window.progressHarness);
    const result = await page.evaluate(async ({ file, exportedAt, name }) => {
      const h = window.progressHarness;
      await h.open("fix02-clean-" + name);
      const preview = await h.repo.previewImport(JSON.stringify(file));
      const first = await h.repo.applyImport(preview);
      const exported = await h.repo.exportProgress(file.profile.id, exportedAt);
      const repeated = await h.repo.applyImport(await h.repo.previewImport(exported.file));
      await h.open("fix02-roundtrip-" + name);
      await h.repo.applyImport(await h.repo.previewImport(JSON.stringify(exported.file)));
      const roundTrip = await h.repo.exportProgress(file.profile.id, exportedAt);
      const changed = structuredClone(exported.file);
      const historical = changed.attempts.find(a => a.id === "synthetic-attempt-1");
      if (!historical) throw new Error("Historical attempt missing");
      historical.snapshot.feedback += " conflicting synthetic feedback";
      const conflict = await h.repo.previewImport(changed);
      const conflictApplied = await h.repo.applyImport(conflict);
      const beforeUnknown = await h.repo.exportProgress(file.profile.id, exportedAt);
      let invalid = "";
      try { await h.repo.previewImport({ ...file, formatVersion: "9.0.0" }); }
      catch (error) { invalid = (error as Error).name; }
      const afterUnknown = await h.repo.exportProgress(file.profile.id, exportedAt);
      return { first: first.entries.map(e => e.disposition), repeated: repeated.entries.map(e => e.disposition),
        exported, roundTrip, conflictApplied: conflictApplied.entries.find(e => e.collection === "attempts" && e.id === "synthetic-attempt-1")?.disposition,
        conflict: conflict.entries.find(e => e.collection === "attempts" && e.id === "synthetic-attempt-1")?.disposition,
        invalid, beforeUnknown: beforeUnknown.file, afterUnknown: afterUnknown.file };
    }, { file, exportedAt: exportTime, name });
    expect(result.first.every(x => x === "addition")).toBe(true);
    expect(result.repeated.every(x => x === "duplicate")).toBe(true);
    expect(result.exported.pending).toEqual({ journaled: 0, memoryOnly: 0 });
    expect(result.invalid).toBe("ProgressFileError");
    expect(result.afterUnknown).toEqual(result.beforeUnknown);
    expect(result.exported.file.profile).toEqual(file.profile);
    expect(result.exported.file.attempts).toEqual([...file.attempts].sort((a, b) => a.id.localeCompare(b.id)));
    expect(result.exported.file.savedTargets).toEqual(file.savedTargets);
    expect(result.exported.file.reviewRecords ?? []).toEqual(file.reviewRecords ?? []);
    expect(result.exported.file.puzzleSessions ?? []).toEqual(file.puzzleSessions ?? []);
    expect(result.exported.file.editionOpens ?? []).toEqual(file.editionOpens ?? []);
    expect(result.roundTrip.file).toEqual(result.exported.file);
    expect(result.conflict).toBe("conflict");
    expect(result.conflictApplied).toBe("conflict");
    expect(result.beforeUnknown).toEqual(result.roundTrip.file);
    const output = result.exported.file;
    const record = { name, inputVersion: file.formatVersion, outputVersion: output.formatVersion,
      inputSha256: hash(bytes(file)), outputSha256: hash(bytes(output)),
      records: { attempts: output.attempts.length, savedTargets: output.savedTargets.length,
        reviewRecords: output.reviewRecords?.length ?? 0, puzzleSessions: output.puzzleSessions?.length ?? 0,
        editionOpens: output.editionOpens?.length ?? 0 },
      first: [...new Set(result.first)], repeated: [...new Set(result.repeated)], conflict: result.conflict ?? "none" };
    evidence.push(record);
    if (process.env.FIX02_WRITE_EVIDENCE === "1") {
      mkdirSync("artifacts/FIX-02/fixtures", { recursive: true }); mkdirSync("artifacts/FIX-02/outputs", { recursive: true });
      writeFileSync(`artifacts/FIX-02/fixtures/${name}.json`, bytes(file));
      writeFileSync(`artifacts/FIX-02/outputs/${name}.json`, bytes(output));
      writeFileSync(`artifacts/FIX-02/outputs/${name}.result.json`, bytes(record));
    }
  });
}

test("interrupted edition open is excluded until recovered, then portable to a clean profile", async ({ page }) => {
  await page.goto(base + "/tests/browser/progress-harness.html");
  await page.waitForFunction(() => !!window.progressHarness);
  const file = cases[4].file;
  const result = await page.evaluate(async ({ file, exportedAt }) => {
    const h = window.progressHarness;
    const opened = file.editionOpens![0];
    const action = { id: "fix02-open-action", profileId: file.profile.id, occurredAt: opened.openedAtUtc,
      kind: "record-edition-open" as const, editionOpen: opened };
    await h.open("fix02-interrupted", ["during-commit"]);
    await h.repo.initializeProfile(file.profile);
    const interrupted = await h.repo.recordEditionOpen(action);
    const before = await h.repo.exportProgress(file.profile.id, exportedAt);
    await h.open("fix02-interrupted");
    const pending = await h.repo.recoverPendingActions();
    const retry = await h.repo.retryAction(action.id);
    const after = await h.repo.exportProgress(file.profile.id, exportedAt);
    await h.open("fix02-recovered-destination");
    await h.repo.applyImport(await h.repo.previewImport(after.file));
    const imported = await h.repo.exportProgress(file.profile.id, exportedAt);
    return { interrupted: interrupted.kind, before, pending: pending.map(a => a.id), retry: retry.kind, after, imported };
  }, { file, exportedAt: exportTime });
  expect(result.interrupted).toBe("journaled-pending");
  expect(result.before.pending).toEqual({ journaled: 1, memoryOnly: 0 });
  expect(result.before.file.editionOpens ?? []).toEqual([]);
  expect(result.pending).toEqual(["fix02-open-action"]);
  expect(result.retry).toBe("persisted");
  expect(result.after.file.editionOpens).toEqual(file.editionOpens);
  expect(result.imported.file).toEqual(result.after.file);
});
