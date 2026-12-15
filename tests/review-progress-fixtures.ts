import { TIME_ZONE_RULES_VERSION } from "../src/domain/calendar";
import { reviewRecord } from "../src/domain/review-progress";
import { answerReview, deferReview, firstReviewSchedule, type ReviewClockV1 } from "../src/domain/review-scheduling";

export const reviewClock = (nowUtc: string, lastObservedNowUtc = nowUtc): ReviewClockV1 => ({
  version: "1.0.0", algorithm: "review-v1", nowUtc, lastObservedNowUtc,
  profileTimezone: "Asia/Kuala_Lumpur", timezoneRulesVersion: TIME_ZONE_RULES_VERSION,
});

export function reviewFixture() {
  const firstClock = reviewClock("2026-01-03T02:17:00Z");
  const first = firstReviewSchedule({ clock: firstClock, eventId: "review-event-1", scheduleId: "schedule-1",
    profileId: "profile-1", targetId: "target-001", reviewPromptId: "prompt-1",
    promptContentVersionId: "prompt-version-1", editionOrdinal: 2 });
  const deferClock = reviewClock("2026-01-04T11:00:00Z");
  const deferred = deferReview({ clock: deferClock, eventId: "review-event-2", schedule: first.schedule });
  const answerClock = reviewClock("2026-01-04T21:00:00Z");
  const answered = answerReview({ clock: answerClock, eventId: "review-event-3", schedule: deferred.schedule,
    answer: "correct", hintUsed: false });
  return [reviewRecord(firstClock, first, null), reviewRecord(deferClock, deferred, first.event.eventId),
    reviewRecord(answerClock, answered, deferred.event.eventId)];
}

export const reviewProfile = { id: "profile-1", reviewTimezone: "Asia/Kuala_Lumpur",
  createdAt: "2026-01-03T02:17:00Z", lastObservedNowUtc: "2026-01-03T02:17:00Z" };
