// @vitest-environment node
import { describe, expect, it } from "vitest";
import Ajv2020 from "ajv/dist/2020";
import schema from "../src/domain/progress-export.v1.1.schema.json";
import { replayReviewRecords, validateReviewRecord } from "../src/domain/review-progress";
import { ProgressFileError, validateProgressFile } from "../src/domain/progress-transfer";
import { reviewFixture, reviewProfile } from "./review-progress-fixtures";

describe("portable review history", () => {
  it("replays the engine independent of input order and validates its JSON schema", () => {
    const records = reviewFixture();
    const heads = replayReviewRecords([...records].reverse(), reviewProfile.id);
    expect(heads).toHaveLength(1);
    expect(heads[0]).toMatchObject({ lastEventId: "review-event-3", schedule: { stage: 2, deferUntilUtc: null } });
    const file = { format: "bm-boleh-progress-export", formatVersion: "1.1.0", exportedAt: "2026-01-05T00:00:00Z",
      profile: { ...reviewProfile, lastObservedNowUtc: records[2].event.effectiveNowUtc }, attempts: [], savedTargets: [], reviewRecords: records };
    expect(new Ajv2020({ validateFormats: false }).compile(schema)(file)).toBe(true);
    expect(validateProgressFile(file)).toEqual(file);
  });

  it("rejects tampering, unknown fields, forks, missing parents, and profile mismatches", () => {
    const records = reviewFixture();
    const head = validateReviewRecord(records[0], null);
    const tampered = structuredClone(records[1]);
    tampered.schedule.stage = 3;
    expect(() => validateReviewRecord(tampered, head)).toThrow("invalid-review-record");
    for (const invalid of [
      [records[1]], [records[0], records[0]], [records[0], records[2]],
      [records[0], records[1], { ...records[1], id: "fork" }],
      [{ ...records[0], privateNotes: "unexpected" }],
      [{ ...records[0], clock: { ...records[0].clock, extra: true } }],
    ]) expect(() => replayReviewRecords(invalid, reviewProfile.id)).toThrow();
    expect(() => replayReviewRecords(records, "other-profile")).toThrow();
    expect(() => validateProgressFile({ format: "bm-boleh-progress-export", formatVersion: "1.1.0",
      exportedAt: "2026-01-05T00:00:00Z", profile: reviewProfile, attempts: [], savedTargets: [],
      reviewRecords: [tampered] })).toThrow(ProgressFileError);
  });
});
