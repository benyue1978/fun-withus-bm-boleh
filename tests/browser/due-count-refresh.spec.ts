import { expect, test } from "@playwright/test";
import { deferReview, firstReviewSchedule } from "../../src/domain/review-scheduling";
import { reviewRecord } from "../../src/domain/review-progress";
import { reviewClock } from "../review-progress-fixtures";
import type {} from "./progress-harness";

test("idle Today refreshes persisted deferred and scheduled reviews at their deadlines", async ({ page }) => {
  const profileId = "local-profile";
  const firstClock = reviewClock("2026-01-03T00:00:00Z");
  const first = firstReviewSchedule({ clock: firstClock, eventId: "first", scheduleId: "schedule-a",
    profileId, targetId: "target-a", reviewPromptId: "prompt-a", promptContentVersionId: "version-1", editionOrdinal: 1 });
  const secondClock = reviewClock("2026-01-04T00:00:00Z");
  const second = firstReviewSchedule({ clock: secondClock, eventId: "second", scheduleId: "schedule-b",
    profileId, targetId: "target-b", reviewPromptId: "prompt-b", promptContentVersionId: "version-1", editionOrdinal: 2 });
  const deferClock = reviewClock("2026-01-04T11:00:00Z");
  const deferred = deferReview({ clock: deferClock, eventId: "defer", schedule: first.schedule });
  const records = [reviewRecord(firstClock, first, null), reviewRecord(secondClock, second, null),
    reviewRecord(deferClock, deferred, first.event.eventId)];
  await page.clock.install({ time: new Date("2026-01-04T11:59:58Z") });
  await page.clock.pauseAt(new Date("2026-01-04T11:59:59Z"));
  await page.goto("http://127.0.0.1:4174/tests/browser/progress-harness.html");
  await page.waitForFunction(() => !!window.progressHarness);
  const outcomes = await page.evaluate(async ({ records, profileId }) => {
    const h = window.progressHarness;
    await h.open("bm-boleh-progress-current");
    await h.repo.initializeProfile({ id: profileId, reviewTimezone: "Asia/Kuala_Lumpur",
      createdAt: "2026-01-03T00:00:00Z", lastObservedNowUtc: "2026-01-03T00:00:00Z" });
    const results = [];
    for (const record of records) results.push((await h.repo.recordReview({ id: record.id, profileId,
      occurredAt: record.clock.nowUtc, kind: "record-review", review: record })).kind);
    return results;
  }, { records, profileId });
  expect(outcomes).toEqual(["persisted", "persisted", "persisted"]);
  await page.goto("http://127.0.0.1:4174/learn");
  const review = page.locator(".entry-review p[role=status]");
  await expect(review).toHaveText("0 due");
  await page.clock.runFor(1000);
  await expect(review).toHaveText("1 due");
  await page.clock.fastForward(9 * 60 * 60 * 1000);
  await expect(review).toHaveText("2 due");
});
