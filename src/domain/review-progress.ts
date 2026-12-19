import { canonicalProgressValue } from "./progress";
import {
  answerReview, deferReview, firstReviewSchedule, requeuePracticeError, type ReviewClockV1,
  type ReviewEventV1, type PracticeErrorEventV2, type ReviewScheduleV1, type ReviewTransitionV1, type ReviewTransitionV2,
} from "./review-scheduling";

/** Immutable, portable record of one review transition. Schedules are replayable. */
export interface ReviewRecord {
  id: string;
  profileId: string;
  previousEventId: string | null;
  clock: ReviewClockV1;
  schedule: ReviewScheduleV1;
  event: ReviewEventV1 | PracticeErrorEventV2;
}

export interface ReviewHead {
  id: string;
  profileId: string;
  targetId: string;
  lastEventId: string;
  lastEffectiveNowUtc: string;
  schedule: ReviewScheduleV1;
}

export function reviewRecord(clock: ReviewClockV1, transition: ReviewTransitionV1 | ReviewTransitionV2, previousEventId: string | null): ReviewRecord {
  return { id: transition.event.eventId, profileId: transition.schedule.profileId,
    previousEventId, clock, schedule: transition.schedule, event: transition.event };
}

/** Recompute the full transition using the accepted engine. Reject extra fields too. */
export function validateReviewRecord(value: ReviewRecord, prior: ReviewHead | null): ReviewHead {
  try {
    if (!value || typeof value.id !== "string" || !value.id ||
      value.previousEventId !== (prior?.lastEventId ?? null)) throw new Error();
    const { clock, schedule, event } = value;
    if (prior && Date.parse(event.effectiveNowUtc) < Date.parse(prior.lastEffectiveNowUtc)) throw new Error();
    const input = { clock, eventId: value.id };
    let expected: ReviewTransitionV1 | ReviewTransitionV2;
    if (!prior) {
      expected = firstReviewSchedule({ ...input, scheduleId: schedule.scheduleId,
        profileId: schedule.profileId, targetId: schedule.targetId, reviewPromptId: schedule.reviewPromptId,
        promptContentVersionId: schedule.promptContentVersionId, editionOrdinal: schedule.editionOrdinal });
    } else if (event.kind === "answered") {
      expected = answerReview({ ...input, schedule: prior.schedule, answer: event.answer!, hintUsed: event.hintUsed!,
        nextReviewPromptId: event.nextReviewPromptId });
    } else if (event.kind === "practice-error") {
      expected = requeuePracticeError({ ...input, schedule: prior.schedule, contentChecksum: event.contentChecksum, practicePromptId: event.practicePromptId });
    } else if (event.kind === "deferred") {
      expected = deferReview({ ...input, schedule: prior.schedule });
    } else throw new Error();
    const canonical = reviewRecord(clock, expected, prior?.lastEventId ?? null);
    if (canonicalProgressValue(canonical) !== canonicalProgressValue(value) ||
      (prior && (prior.id !== schedule.scheduleId || prior.profileId !== value.profileId || prior.targetId !== schedule.targetId)))
      throw new Error();
    // Validate the clock object itself against its allowlist as well.
    if (Object.keys(clock).sort().join(",") !==
      ["algorithm", "lastObservedNowUtc", "nowUtc", "profileTimezone", "timezoneRulesVersion", "version"].sort().join(","))
      throw new Error();
    return { id: schedule.scheduleId, profileId: value.profileId, targetId: schedule.targetId,
      lastEventId: value.id, lastEffectiveNowUtc: event.effectiveNowUtc, schedule };
  } catch {
    throw new RangeError("invalid-review-record");
  }
}

/** Validate independent chains, rejecting duplicates, forks, missing parents and cycles. */
export function replayReviewRecords(records: ReviewRecord[], profileId: string): ReviewHead[] {
  if (!Array.isArray(records)) throw new RangeError("invalid-review-records");
  const byId = new Map<string, ReviewRecord>();
  for (const record of records) {
    if (!record || record.profileId !== profileId || typeof record.id !== "string" || byId.has(record.id))
      throw new RangeError("invalid-review-records");
    byId.set(record.id, record);
  }
  const heads = new Map<string, ReviewHead>();
  const processed = new Set<string>();
  let remaining = records.length;
  while (remaining) {
    let advanced = false;
    for (const record of records) {
      if (processed.has(record.id)) continue;
      const prior = heads.get(record.schedule?.scheduleId);
      if (record.previousEventId !== (prior?.lastEventId ?? null)) continue;
      const head = validateReviewRecord(record, prior ?? null);
      if (!prior && [...heads.values()].some(h => h.profileId === head.profileId && h.targetId === head.targetId))
        throw new RangeError("duplicate-review-target");
      heads.set(head.id, head);
      processed.add(record.id);
      remaining--;
      advanced = true;
    }
    if (!advanced) throw new RangeError("invalid-review-chain");
  }
  return [...heads.values()];
}
