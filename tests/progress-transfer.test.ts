// @vitest-environment node
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";
import schema from "../src/domain/progress-export.v1.schema.json";
import schema14 from "../src/domain/progress-export.v1.4.schema.json";
import { planProgressImport, ProgressFileError, serializeProgressFile, validateProgressFile } from "../src/domain/progress-transfer";
import { compatibilityCases } from "./fixtures/fix02-compatibility";

const fixture = () => JSON.parse(readFileSync("artifacts/EXP-01/synthetic-progress.v1.json", "utf8"));
describe("portable progress validation", () => {
  it("round trips pinned and legacy saved records in v1.4 without accepting pins in older formats", () => {
    const file = fixture();
    file.formatVersion = "1.4.0";
    file.reviewRecords = []; file.puzzleSessions = []; file.editionOpens = [];
    file.savedTargets[0].packChecksum = "a".repeat(64);
    const legacy = { ...file.savedTargets[0], id: "legacy", targetId: "other" };
    delete legacy.packChecksum;
    file.savedTargets.push(legacy);
    const validate14 = new Ajv2020({ validateFormats: false }).compile(schema14);
    expect(validate14(file)).toBe(true);
    expect(validateProgressFile(serializeProgressFile(validateProgressFile(file)))).toEqual(file);
    const old = structuredClone(file); old.formatVersion = "1.3.0";
    expect(() => validateProgressFile(old)).toThrow(ProgressFileError);
    file.savedTargets[0].packChecksum = "wrong";
    expect(validate14(file)).toBe(false);
    expect(() => validateProgressFile(file)).toThrow(ProgressFileError);
    const missing = fixture(); missing.formatVersion = "1.4.0";
    expect(validate14(missing)).toBe(false);
    expect(() => validateProgressFile(missing)).toThrow(ProgressFileError);
    const extra = structuredClone(old); extra.formatVersion = "1.4.0";
    extra.savedTargets[0].unexpected = true;
    expect(validate14(extra)).toBe(false);
    expect(() => validateProgressFile(extra)).toThrow(ProgressFileError);
  });
  it("validates nonempty v1.4 review, puzzle and story collections against the published schema", () => {
    const file = { ...structuredClone(compatibilityCases().at(-1)!.file), formatVersion: "1.4.0" as const };
    file.savedTargets[0].packChecksum = "a".repeat(64);
    const validate14 = new Ajv2020({ validateFormats: false }).compile(schema14);
    expect(validate14(file)).toBe(true);
    expect(validateProgressFile(file)).toEqual(file);
    file.editionOpens![0].packChecksum = "bad";
    expect(validate14(file)).toBe(false);
    expect(() => validateProgressFile(file)).toThrow(ProgressFileError);
  });
  it("matches the published JSON schema and round trips through JSON", () => {
    const validate = new Ajv2020({ validateFormats: false }).compile(schema);
    const file = fixture();
    expect(validate(file)).toBe(true);
    expect(validateProgressFile(serializeProgressFile(validateProgressFile(file)))).toEqual(file);
  });
  it("reserves a saved target while its undo is pending", () => {
    const file = validateProgressFile(fixture());
    const savedTarget = file.savedTargets[0];
    const pending = { id: "undo", profileId: savedTarget.profileId, occurredAt: savedTarget.createdAt,
      kind: "unsave-target" as const, savedTarget };
    const entries = planProgressImport(file, file.profile, file.attempts, file.savedTargets, [pending]);
    expect(entries.find(entry => entry.collection === "savedTargets" && entry.id === savedTarget.id)?.disposition).toBe("conflict");
  });
  it("imports a same-identity backup into a fresh profile initialized at a different time", () => {
    const file = validateProgressFile(fixture());
    const fresh = { ...file.profile, createdAt: "2027-02-10T06:00:00Z",
      lastObservedNowUtc: "2027-02-10T06:00:00Z" };
    const entries = planProgressImport(file, fresh, [], [], []);
    expect(entries[0]).toMatchObject({ collection: "profile", disposition: "duplicate" });
    expect(entries.some(entry => entry.collection === "attempts" && entry.disposition === "addition")).toBe(true);
    expect(entries.some(entry => entry.disposition === "conflict")).toBe(false);
  });
  it("rejects versions, extra fields, duplicate IDs, invalid dates and zones", () => {
    for (const mutate of [
      (f: ReturnType<typeof fixture>) => { f.formatVersion = "9.0.0"; },
      (f: ReturnType<typeof fixture>) => { f.researchConsent = {}; },
      (f: ReturnType<typeof fixture>) => { f.attempts.push(f.attempts[0]); },
      (f: ReturnType<typeof fixture>) => { f.profile.createdAt = "2027-02-30T06:00:00Z"; },
      (f: ReturnType<typeof fixture>) => { f.profile.reviewTimezone = "Invalid/Zone"; },
      (f: ReturnType<typeof fixture>) => { f.attempts[0].profileId = "other"; },
    ]) {
      const file = fixture(); mutate(file);
      expect(() => validateProgressFile(file)).toThrow(ProgressFileError);
    }
    expect(() => validateProgressFile("{")).toThrow(ProgressFileError);
  });
});
