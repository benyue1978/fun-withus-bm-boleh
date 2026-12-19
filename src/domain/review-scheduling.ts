import { addLocalDays, localDateTimeAt, resolveWallTime } from "./calendar";
import type { ResolvedWallTime } from "./calendar";

export const REVIEW_ALGORITHM = "review-v1" as const;
export const REVIEW_TRANSITION_VERSION = "1.0.0" as const;
export type ReviewStage = 1 | 2 | 3;
export type ReviewAnswer = "correct" | "wrong";

/** All clock inputs are supplied by the caller. UTC strings must be ISO instants ending in Z. */
export interface ReviewClockV1 {
  version: typeof REVIEW_TRANSITION_VERSION;
  algorithm: typeof REVIEW_ALGORITHM;
  nowUtc: string;
  lastObservedNowUtc: string;
  profileTimezone: string;
  timezoneRulesVersion: string;
}

export interface EffectiveClockV1 {
  version: typeof REVIEW_TRANSITION_VERSION;
  effectiveNowUtc: string;
  lastObservedNowUtc: string;
  clockMovedBackward: boolean;
}

export interface ReviewScheduleV1 {
  version: typeof REVIEW_TRANSITION_VERSION;
  algorithm: typeof REVIEW_ALGORITHM;
  scheduleId: string;
  profileId: string;
  targetId: string;
  reviewPromptId: string;
  promptContentVersionId: string;
  editionOrdinal: number;
  /** Original creation instant, retained through answers and deferrals. */
  scheduledAtUtc: string;
  stage: ReviewStage;
  dueAtUtc: string;
  deferUntilUtc: string | null;
}

export interface FirstScheduleV1 {
  clock: ReviewClockV1;
  eventId: string;
  scheduleId: string;
  profileId: string;
  targetId: string;
  reviewPromptId: string;
  promptContentVersionId: string;
  editionOrdinal: number;
}

export interface ReviewActionV1 {
  clock: ReviewClockV1;
  eventId: string;
  schedule: ReviewScheduleV1;
}

export interface ReviewAnswerActionV1 extends ReviewActionV1 {
  answer: ReviewAnswer;
  hintUsed: boolean;
  nextReviewPromptId?: string;
}

/** A local domain fact for a future persistence adapter. No answer text is retained. */
export interface ReviewEventV1 {
  version: typeof REVIEW_TRANSITION_VERSION;
  algorithm: typeof REVIEW_ALGORITHM;
  eventId: string;
  kind: "scheduled" | "answered" | "deferred";
  scheduleId: string;
  profileId: string;
  targetId: string;
  reviewPromptId: string;
  nextReviewPromptId?: string;
  promptContentVersionId: string;
  occurredAtUtc: string;
  effectiveNowUtc: string;
  profileTimezone: string;
  localDate: string;
  timezoneRulesVersion: string;
  inputStage: ReviewStage | null;
  answer: ReviewAnswer | null;
  hintUsed: boolean | null;
  resultingStage: ReviewStage;
  dueAtUtc: string;
  deferUntilUtc: string | null;
  wallTime: ResolvedWallTime;
}

/** A topic-practice error resets an existing schedule without recording reply text. */
export interface PracticeErrorEventV2 extends Omit<ReviewEventV1, "version" | "kind"> {
  version: "2.0.0";
  kind: "practice-error";
  contentChecksum: string;
  practicePromptId: string;
}

export interface ReviewTransitionV2 {
  version: "2.0.0";
  clock: EffectiveClockV1;
  schedule: ReviewScheduleV1;
  event: PracticeErrorEventV2;
}

export interface ReviewTransitionV1 {
  version: typeof REVIEW_TRANSITION_VERSION;
  clock: EffectiveClockV1;
  schedule: ReviewScheduleV1;
  event: ReviewEventV1;
}

const nonempty = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;

function requireId(value: unknown): asserts value is string {
  if (!nonempty(value)) throw new RangeError("invalid-review-id");
}

function requireOrdinal(value: number) {
  if (!Number.isSafeInteger(value) || value < 1) throw new RangeError("invalid-edition-ordinal");
}

function canonicalUtc(value: string, clock: ReviewClockV1): string {
  // Calendar validates the UTC syntax, calendar date, zone, and pinned rules.
  localDateTimeAt(value, clock.profileTimezone, clock.timezoneRulesVersion);
  return new Date(value).toISOString();
}

export function effectiveReviewClock(clock: ReviewClockV1): EffectiveClockV1 {
  if (!clock || clock.version !== REVIEW_TRANSITION_VERSION || clock.algorithm !== REVIEW_ALGORITHM)
    throw new RangeError("unsupported-review-version");
  const now = canonicalUtc(clock.nowUtc, clock);
  const previous = canonicalUtc(clock.lastObservedNowUtc, clock);
  const effective = now < previous ? previous : now;
  return { version: REVIEW_TRANSITION_VERSION, effectiveNowUtc: effective,
    lastObservedNowUtc: effective, clockMovedBackward: now < previous };
}

function validateSchedule(schedule: ReviewScheduleV1, clock: ReviewClockV1) {
  if (!schedule || schedule.version !== REVIEW_TRANSITION_VERSION || schedule.algorithm !== REVIEW_ALGORITHM)
    throw new RangeError("unsupported-review-version");
  for (const value of [schedule.scheduleId, schedule.profileId, schedule.targetId, schedule.reviewPromptId,
    schedule.promptContentVersionId]) requireId(value);
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(schedule.targetId)) throw new RangeError("invalid-review-target-id");
  requireOrdinal(schedule.editionOrdinal);
  if (![1, 2, 3].includes(schedule.stage)) throw new RangeError("invalid-review-stage");
  canonicalUtc(schedule.scheduledAtUtc, clock);
  canonicalUtc(schedule.dueAtUtc, clock);
  if (schedule.deferUntilUtc !== null) canonicalUtc(schedule.deferUntilUtc, clock);
}

function deadline(schedule: ReviewScheduleV1, clock: ReviewClockV1): string {
  return canonicalUtc(schedule.deferUntilUtc ?? schedule.dueAtUtc, clock);
}

function eventFor(
  input: ReviewActionV1, clock: EffectiveClockV1, schedule: ReviewScheduleV1, kind: ReviewEventV1["kind"],
  wallTime: ResolvedWallTime, inputStage: ReviewStage | null, answer: ReviewAnswer | null, hintUsed: boolean | null,
): ReviewEventV1 {
  requireId(input.eventId);
  const occurredAtUtc = canonicalUtc(input.clock.nowUtc, input.clock);
  const localDate = localDateTimeAt(occurredAtUtc, input.clock.profileTimezone, input.clock.timezoneRulesVersion).localDate;
  return { version: REVIEW_TRANSITION_VERSION, algorithm: REVIEW_ALGORITHM, eventId: input.eventId, kind,
    scheduleId: schedule.scheduleId, profileId: schedule.profileId, targetId: schedule.targetId,
    reviewPromptId: schedule.reviewPromptId, promptContentVersionId: schedule.promptContentVersionId,
    occurredAtUtc, effectiveNowUtc: clock.effectiveNowUtc, profileTimezone: input.clock.profileTimezone,
    localDate, timezoneRulesVersion: input.clock.timezoneRulesVersion, inputStage, answer, hintUsed,
    resultingStage: schedule.stage, dueAtUtc: schedule.dueAtUtc, deferUntilUtc: schedule.deferUntilUtc, wallTime };
}

function slot(clock: ReviewClockV1, effective: EffectiveClockV1, days: number, time: string): ResolvedWallTime {
  const local = localDateTimeAt(effective.effectiveNowUtc, clock.profileTimezone, clock.timezoneRulesVersion);
  return resolveWallTime(addLocalDays(local.localDate, days), time, clock.profileTimezone, clock.timezoneRulesVersion);
}

/** Create the first schedule when a primary-target step is committed. */
export function firstReviewSchedule(input: FirstScheduleV1): ReviewTransitionV1 {
  const clock = effectiveReviewClock(input.clock);
  for (const value of [input.eventId, input.scheduleId, input.profileId, input.targetId,
    input.reviewPromptId, input.promptContentVersionId]) requireId(value);
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(input.targetId)) throw new RangeError("invalid-review-target-id");
  requireOrdinal(input.editionOrdinal);
  const wallTime = slot(input.clock, clock, 1, "05:00");
  const schedule: ReviewScheduleV1 = { version: REVIEW_TRANSITION_VERSION, algorithm: REVIEW_ALGORITHM,
    scheduleId: input.scheduleId, profileId: input.profileId, targetId: input.targetId,
    reviewPromptId: input.reviewPromptId, promptContentVersionId: input.promptContentVersionId,
    editionOrdinal: input.editionOrdinal, scheduledAtUtc: canonicalUtc(input.clock.nowUtc, input.clock),
    stage: 1, dueAtUtc: wallTime.instantUtc, deferUntilUtc: null };
  return { version: REVIEW_TRANSITION_VERSION, clock, schedule,
    event: eventFor({ ...input, schedule }, clock, schedule, "scheduled", wallTime, null, null, null) };
}

function prepareDue(input: ReviewActionV1): EffectiveClockV1 {
  const clock = effectiveReviewClock(input.clock);
  requireId(input.eventId);
  validateSchedule(input.schedule, input.clock);
  if (clock.effectiveNowUtc < deadline(input.schedule, input.clock)) throw new RangeError("review-not-due");
  return clock;
}

/** Future slots use the effective clock's local date, including after rollback. */
export function answerReview(input: ReviewAnswerActionV1): ReviewTransitionV1 {
  const clock = prepareDue(input);
  if ((input.answer !== "correct" && input.answer !== "wrong") || typeof input.hintUsed !== "boolean")
    throw new RangeError("invalid-review-answer");
  const advance = input.answer === "correct" && !input.hintUsed;
  if (input.nextReviewPromptId !== undefined) {
    requireId(input.nextReviewPromptId);
    if (!advance && input.schedule.stage === 1 && input.nextReviewPromptId !== input.schedule.reviewPromptId)
      throw new RangeError("review-prompt-reset-requires-later-stage");
  }
  const stage: ReviewStage = advance ? input.schedule.stage === 1 ? 2 : 3 : 1;
  const days = advance ? input.schedule.stage === 1 ? 3 : 7 : 1;
  const wallTime = slot(input.clock, clock, days, "05:00");
  const schedule = { ...input.schedule, reviewPromptId: input.nextReviewPromptId ?? input.schedule.reviewPromptId,
    stage, dueAtUtc: wallTime.instantUtc, deferUntilUtc: null };
  const event = eventFor(input, clock, schedule, "answered", wallTime, input.schedule.stage, input.answer, input.hintUsed);
  event.reviewPromptId = input.schedule.reviewPromptId;
  if (schedule.reviewPromptId !== input.schedule.reviewPromptId) event.nextReviewPromptId = schedule.reviewPromptId;
  return { version: REVIEW_TRANSITION_VERSION, clock, schedule,
    event };
}

/** Requeue an existing target after an error in an alternate practice context.
 * This may occur before the scheduled due time. */
export function requeuePracticeError(input: ReviewActionV1 & { contentChecksum: string; practicePromptId: string }): ReviewTransitionV2 {
  const clock = effectiveReviewClock(input.clock);
  requireId(input.eventId);
  validateSchedule(input.schedule, input.clock);
  requireId(input.practicePromptId);
  if (!/^[a-f0-9]{64}$/.test(input.contentChecksum)) throw new RangeError("invalid-practice-checksum");
  const wallTime = slot(input.clock, clock, 1, "05:00");
  const schedule: ReviewScheduleV1 = { ...input.schedule, stage: 1, dueAtUtc: wallTime.instantUtc, deferUntilUtc: null };
  const event: PracticeErrorEventV2 = { ...eventFor(input, clock, schedule, "answered", wallTime, input.schedule.stage, "wrong", false),
    version: "2.0.0", kind: "practice-error", contentChecksum: input.contentChecksum, practicePromptId: input.practicePromptId };
  return { version: "2.0.0", clock, schedule, event };
}

/** Deferral leaves the original due instant and stage unchanged. */
export function deferReview(input: ReviewActionV1): ReviewTransitionV1 {
  const clock = prepareDue(input);
  const local = localDateTimeAt(clock.effectiveNowUtc, input.clock.profileTimezone, input.clock.timezoneRulesVersion);
  const before20 = local.localTime < "20:00:00.000";
  const wallTime = slot(input.clock, clock, before20 ? 0 : 1, before20 ? "20:00" : "05:00");
  const schedule = { ...input.schedule, deferUntilUtc: wallTime.instantUtc };
  return { version: REVIEW_TRANSITION_VERSION, clock, schedule,
    event: eventFor(input, clock, schedule, "deferred", wallTime, input.schedule.stage, null, null) };
}

/** Inclusive due check, then stable ordering by effective deadline, edition and ASCII target ID. */
export function listDueReviews(schedules: readonly ReviewScheduleV1[], input: ReviewClockV1, profileId: string): ReviewScheduleV1[] {
  const clock = effectiveReviewClock(input);
  requireId(profileId);
  const targets = new Set<string>(), ids = new Set<string>();
  const due: { schedule: ReviewScheduleV1; deadline: string }[] = [];
  for (const schedule of schedules) {
    validateSchedule(schedule, input);
    if (schedule.profileId !== profileId) throw new RangeError("review-profile-mismatch");
    if (targets.has(schedule.targetId) || ids.has(schedule.scheduleId)) throw new RangeError("duplicate-active-review");
    targets.add(schedule.targetId);
    ids.add(schedule.scheduleId);
    const at = deadline(schedule, input);
    if (at <= clock.effectiveNowUtc) due.push({ schedule: { ...schedule }, deadline: at });
  }
  return due.sort((a, b) => a.deadline < b.deadline ? -1 : a.deadline > b.deadline ? 1
    : a.schedule.editionOrdinal - b.schedule.editionOrdinal
      || (a.schedule.targetId < b.schedule.targetId ? -1 : a.schedule.targetId > b.schedule.targetId ? 1 : 0))
    .map(({ schedule }) => schedule);
}


/** Return the due queue and the next instant at which its count can change. */
export function reviewDueSnapshot(schedules: readonly ReviewScheduleV1[], clock: ReviewClockV1, profileId: string) {
  const due = listDueReviews(schedules, clock, profileId);
  const now = Date.parse(effectiveReviewClock(clock).effectiveNowUtc);
  const future = schedules.map(schedule => Date.parse(schedule.deferUntilUtc ?? schedule.dueAtUtc))
    .filter(at => at > now);
  return { due, nextDueAtUtc: future.length ? new Date(Math.min(...future)).toISOString() : null };
}
