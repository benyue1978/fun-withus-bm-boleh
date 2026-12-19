import { expect, it } from "vitest";
import { TIME_ZONE_RULES_VERSION } from "../src/domain/calendar";
import { reviewDueSnapshot, type ReviewClockV1, type ReviewScheduleV1 } from "../src/domain/review-scheduling";

const clock = (nowUtc: string, lastObservedNowUtc = nowUtc): ReviewClockV1 => ({
  version: "1.0.0", algorithm: "review-v1", nowUtc, lastObservedNowUtc,
  profileTimezone: "Asia/Kuala_Lumpur", timezoneRulesVersion: TIME_ZONE_RULES_VERSION,
});
const schedule = (id: string, dueAtUtc: string, deferUntilUtc: string | null = null): ReviewScheduleV1 => ({
  version: "1.0.0", algorithm: "review-v1", scheduleId: "schedule-" + id, profileId: "profile-1",
  targetId: "target-" + id, reviewPromptId: "prompt-" + id, promptContentVersionId: "version-1",
  editionOrdinal: 1, scheduledAtUtc: "2026-12-01T00:00:00Z", stage: 1, dueAtUtc, deferUntilUtc,
});

it("uses the effective deadline for deferred reviews and exact boundaries", () => {
  const items = [schedule("a", "2026-12-19T12:00:01Z"),
    schedule("b", "2026-12-19T11:00:00Z", "2026-12-19T12:00:02Z")];
  const before = reviewDueSnapshot(items, clock("2026-12-19T12:00:00Z"), "profile-1");
  expect(before.due).toHaveLength(0);
  expect(before.nextDueAtUtc).toBe("2026-12-19T12:00:01.000Z");
  const first = reviewDueSnapshot(items, clock("2026-12-19T12:00:01Z"), "profile-1");
  expect(first.due.map(item => item.targetId)).toEqual(["target-a"]);
  expect(first.nextDueAtUtc).toBe("2026-12-19T12:00:02.000Z");
  const last = reviewDueSnapshot(items, clock("2026-12-19T12:00:02Z"), "profile-1");
  expect(last.due).toHaveLength(2);
  expect(last.nextDueAtUtc).toBeNull();
});

it("does not schedule an already observed deadline after clock rollback", () => {
  const items = [schedule("a", "2026-12-19T12:00:01Z")];
  const result = reviewDueSnapshot(items, clock("2026-12-19T11:00:00Z", "2026-12-19T12:00:02Z"), "profile-1");
  expect(result.due).toHaveLength(1);
  expect(result.nextDueAtUtc).toBeNull();
  expect(() => reviewDueSnapshot(items, clock("2026-12-19T12:00:00Z"), "other-profile")).toThrow();
});
