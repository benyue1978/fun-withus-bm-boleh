import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { planReviewPromptChange } from "../src/domain/review-prompt-policy";
import type { ReviewScheduleV1 } from "../src/domain/review-scheduling";

const schedule: ReviewScheduleV1 = {
  version: "1.0.0", algorithm: "review-v1", scheduleId: "s", profileId: "p", targetId: "target-1",
  reviewPromptId: "prompt-1", promptContentVersionId: "v1", editionOrdinal: 30, stage: 2,
  scheduledAtUtc: "2026-01-01T00:00:00Z", dueAtUtc: "2026-01-04T21:00:00Z", deferUntilUtc: null,
};

describe("review prompt change plans", () => {
  it("preserves an exact available snapshot and rejects a different target", () => {
    const available = { kind: "available" as const, targetId: "target-1", promptId: "prompt-1", contentVersionId: "v1" };
    expect(planReviewPromptChange(schedule, available, "event").kind).toBe("pinned");
    expect(planReviewPromptChange(schedule, { ...available, targetId: "target-2" }, "event").kind).toBe("unavailable");
  });
  it("keeps the old schedule immutable when proposing a migration or withdrawal", () => {
    const before = structuredClone(schedule);
    const migrated = planReviewPromptChange(schedule, { kind: "revised", targetId: "target-1", promptId: "prompt-2",
      contentVersionId: "v2", migration: { fromPromptId: "prompt-1", fromVersionId: "v1", reviewed: true, meaningPreserved: true } }, "event");
    expect(migrated).toMatchObject({ kind: "migrated", schedule: { stage: 2, dueAtUtc: schedule.dueAtUtc,
      reviewPromptId: "prompt-2", promptContentVersionId: "v2" }, event: { kind: "prompt-migrated" } });
    expect(planReviewPromptChange(schedule, { kind: "withdrawn" }, "withdrawal")).toMatchObject({
      kind: "withdrawn", schedule, redactVisibleSnapshot: true, event: { kind: "prompt-withdrawn" },
    });
    expect(schedule).toEqual(before);
    expect(() => planReviewPromptChange(schedule, { kind: "withdrawn" }, "")).toThrow("invalid-review-id");
  });
  it("reproduces the checked-in expected/actual report", () => {
    expect(() => execFileSync(process.execPath, ["scripts/rev01-vectors.mjs", "--check"], { stdio: "pipe" })).not.toThrow();
  }, 30_000);
});
