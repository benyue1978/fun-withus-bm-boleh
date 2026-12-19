// @vitest-environment node
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";
import schema from "../src/domain/progress-export.v1.6.schema.json";
import { planProgressImport, ProgressFileError, serializeProgressFile, validateProgressFile } from "../src/domain/progress-transfer";
import { currentProgressFixture as fixture } from "./current-progress-fixture";

describe("portable progress validation", () => {
  it("matches the current schema and round trips all collections", () => {
    const validate = new Ajv2020({ validateFormats: false }).compile(schema);
    const file = fixture();
    expect(validate(file), JSON.stringify(validate.errors)).toBe(true);
    expect(validateProgressFile(serializeProgressFile(validateProgressFile(file)))).toEqual(file);
    const missing = structuredClone(file);
    delete (missing.savedTargets[0] as Partial<typeof missing.savedTargets[0]>).packChecksum;
    expect(validate(missing)).toBe(false);
    expect(() => validateProgressFile(missing)).toThrow(ProgressFileError);
    for (const version of ["1.0.0", "1.1.0", "1.2.0", "1.3.0", "1.4.0", "1.5.0", "9.0.0"])
      expect(() => validateProgressFile({ ...file, formatVersion: version })).toThrow(ProgressFileError);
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
