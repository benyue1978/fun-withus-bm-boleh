import { expect, test } from "@playwright/test";

test("review transitions use explicit profile zone and pinned rules in a different device zone", async ({ browser }) => {
  const context = await browser.newContext({ timezoneId: "Pacific/Honolulu" });
  const page = await context.newPage();
  try {
    await page.goto("http://127.0.0.1:4174/");
    const result = await page.evaluate(async () => {
      const path = "/src/domain/review-scheduling.ts";
      const calendarPath = "/src/domain/calendar.ts";
      const review = await import(/* @vite-ignore */ path);
      const calendar = await import(/* @vite-ignore */ calendarPath);
      const clock = {
        version: "1.0.0", algorithm: "review-v1", nowUtc: "2026-01-03T02:17:00Z",
        lastObservedNowUtc: "2026-01-03T02:17:00Z", profileTimezone: "Asia/Kuala_Lumpur",
        timezoneRulesVersion: calendar.TIME_ZONE_RULES_VERSION,
      };
      const first = review.firstReviewSchedule({ clock, eventId: "e1", scheduleId: "s1", profileId: "p1",
        targetId: "target-001", reviewPromptId: "prompt-1", promptContentVersionId: "v1", editionOrdinal: 1 });
      const answered = review.answerReview({ clock: { ...clock, nowUtc: "2026-01-03T21:10:00Z" },
        eventId: "e2", schedule: first.schedule, answer: "correct", hintUsed: false });
      const rollback = review.effectiveReviewClock({ ...clock, lastObservedNowUtc: "2026-01-03T21:00:00Z" });
      return { first: first.schedule.dueAtUtc, next: answered.schedule.dueAtUtc,
        stage: answered.schedule.stage, zone: answered.event.profileTimezone, rollback };
    });
    expect(result).toMatchObject({ first: "2026-01-03T21:00:00.000Z", next: "2026-01-06T21:00:00.000Z",
      stage: 2, zone: "Asia/Kuala_Lumpur", rollback: {
        effectiveNowUtc: "2026-01-03T21:00:00.000Z", clockMovedBackward: true,
      } });
  } finally {
    await context.close();
  }
});
