import { describe, expect, it, vi } from "vitest";
import Ajv2020 from "ajv/dist/2020";
import { readFileSync } from "node:fs";
import { editionOpenId, validateEditionOpen } from "../src/domain/edition-progress";
import { validateProgressFile } from "../src/domain/progress-transfer";
import { EditionOpenStore } from "../src/learner/edition-open";

const time = "2027-02-01T00:00:00.000Z";
const ref = { editionId: "edition-01", sparkId: "spark-01", contentVersionId: "version-1", packChecksum: "a".repeat(64) };
const open = { ...ref, id: editionOpenId("local-profile", ref.contentVersionId, ref.packChecksum, ref.editionId, ref.sparkId),
  profileId: "local-profile", openedAtUtc: time };
const base = { format: "bm-boleh-progress-export", formatVersion: "1.3.0", exportedAt: time,
  profile: { id: "local-profile", reviewTimezone: "Asia/Kuala_Lumpur", createdAt: time, lastObservedNowUtc: time },
  attempts: [], savedTargets: [], reviewRecords: [], puzzleSessions: [], editionOpens: [open] };

describe("verified edition opens", () => {
  it("validates identity, UTC dates, checksum and a closed field set", () => {
    expect(validateEditionOpen(open)).toEqual(open);
    for (const invalid of [{ ...open, id: "wrong" }, { ...open, packChecksum: "bad" },
      { ...open, openedAtUtc: "2027-02-30T00:00:00Z" }, { ...open, notes: "private" },
      { ...open, sparkId: "other" }]) expect(() => validateEditionOpen(invalid)).toThrow("invalid-edition-open");
    expect(editionOpenId("ab", "c", ref.packChecksum, "d", "e"))
      .not.toBe(editionOpenId("a", "bc", ref.packChecksum, "d", "e"));
  });

  it("separates the same edition and story across content versions and pack checksums", () => {
    const identity = (version: string, checksum: string) => editionOpenId("local-profile", version, checksum, "edition-01", "spark-01");
    expect(identity("version-1", ref.packChecksum)).toBe(open.id);
    expect(identity("version-2", ref.packChecksum)).not.toBe(open.id);
    expect(identity("version-1", "b".repeat(64))).not.toBe(open.id);
  });

  it("validates v1.3 schema and retains v1.0–1.2 readers", () => {
    const schema = JSON.parse(readFileSync("src/domain/progress-export.v1.3.schema.json", "utf8"));
    const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(schema);
    expect(validate(base), JSON.stringify(validate.errors)).toBe(true);
    expect(validateProgressFile(base)).toEqual(base);
    expect(() => validateProgressFile({ ...base, editionOpens: [open, open] })).toThrow();
    expect(() => validateProgressFile({ ...base, editionOpens: [{ ...open, profileId: "other" }] })).toThrow();
    const { editionOpens: _opens, ...v12 } = base;
    expect(validateProgressFile({ ...v12, formatVersion: "1.2.0" }).formatVersion).toBe("1.2.0");
    const { puzzleSessions: _sessions, ...v11 } = v12;
    expect(validateProgressFile({ ...v11, formatVersion: "1.1.0" }).formatVersion).toBe("1.1.0");
    const { reviewRecords: _reviews, ...v10 } = v11;
    expect(validateProgressFile({ ...v10, formatVersion: "1.0.0" }).formatVersion).toBe("1.0.0");
    expect(() => validateProgressFile({ ...base, formatVersion: "1.2.0" })).toThrow();
  });

  it("retries the same first-open action and avoids duplicate writes", async () => {
    let saved: typeof open[] = [];
    const actions: unknown[] = [];
    const repo = {
      readEditionOpens: async () => saved,
      readProfile: async () => base.profile,
      recordEditionOpen: vi.fn(async (action: { editionOpen: typeof open }) => {
        actions.push(action);
        if (actions.length === 1) return { kind: "journaled-pending" };
        saved = [action.editionOpen];
        return { kind: "persisted" };
      }),
    };
    const store = new EditionOpenStore(repo as never, () => time, () => "write-1");
    await expect(store.open(ref)).rejects.toThrow("awaiting confirmation");
    await store.open(ref);
    await store.open(ref);
    expect(actions).toHaveLength(2);
    expect(actions[0]).toEqual(actions[1]);
    expect(saved).toEqual([open]);
  });
});
