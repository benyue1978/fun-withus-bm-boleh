// @vitest-environment node
import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";
import schema from "../src/domain/progress-export.v1.schema.json";
import { planProgressImport, ProgressFileError, serializeProgressFile, validateProgressFile } from "../src/domain/progress-transfer";

const fixture = () => JSON.parse(readFileSync("artifacts/EXP-01/synthetic-progress.v1.json", "utf8"));
describe("portable progress validation", () => {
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
