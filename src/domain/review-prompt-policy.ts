import type { ReviewScheduleV1 } from "./review-scheduling";

/** A portable plan for a reviewed content change. The caller must persist the
 * event atomically before exposing a migrated prompt. No answer is recorded. */
export type PromptChange =
  | { kind: "available"; targetId: string; promptId: string; contentVersionId: string }
  | { kind: "revised"; targetId: string; promptId: string; contentVersionId: string;
      migration?: { fromVersionId: string; fromPromptId: string; meaningPreserved: boolean; reviewed: boolean } }
  | { kind: "withdrawn" };

export type PromptChangePlan =
  | { kind: "pinned" | "unavailable"; schedule: ReviewScheduleV1; event: null }
  | { kind: "migrated"; schedule: ReviewScheduleV1; event: {
      kind: "prompt-migrated"; eventId: string; scheduleId: string; targetId: string;
      migratedFrom: { promptId: string; contentVersionId: string };
      migratedTo: { promptId: string; contentVersionId: string };
    } }
  | { kind: "withdrawn"; schedule: ReviewScheduleV1; event: {
      kind: "prompt-withdrawn"; eventId: string; scheduleId: string; targetId: string;
      promptId: string; contentVersionId: string;
    }; redactVisibleSnapshot: true };

/** Evaluate an explicit change to the same target. A changed version alone
 * never authorizes substitution. Historical records are owned by the caller. */
export function planReviewPromptChange(schedule: ReviewScheduleV1, change: PromptChange, eventId: string): PromptChangePlan {
  const unchanged = () => ({ ...schedule });
  if (change.kind === "withdrawn") {
    if (!eventId.trim()) throw new RangeError("invalid-review-id");
    return { kind: "withdrawn", schedule: unchanged(), redactVisibleSnapshot: true,
      event: { kind: "prompt-withdrawn", eventId, scheduleId: schedule.scheduleId, targetId: schedule.targetId,
        promptId: schedule.reviewPromptId, contentVersionId: schedule.promptContentVersionId } };
  }
  if (change.targetId !== schedule.targetId) return { kind: "unavailable", schedule: unchanged(), event: null };
  if (change.promptId === schedule.reviewPromptId && change.contentVersionId === schedule.promptContentVersionId)
    return { kind: "pinned", schedule: unchanged(), event: null };
  const mapping = change.kind === "revised" ? change.migration : undefined;
  if (!mapping || mapping.reviewed !== true || mapping.meaningPreserved !== true
    || mapping.fromPromptId !== schedule.reviewPromptId || mapping.fromVersionId !== schedule.promptContentVersionId
    || !change.promptId.trim() || !change.contentVersionId.trim() || !eventId.trim())
    return { kind: "unavailable", schedule: unchanged(), event: null };
  const next = { ...schedule, reviewPromptId: change.promptId, promptContentVersionId: change.contentVersionId };
  return { kind: "migrated", schedule: next, event: { kind: "prompt-migrated", eventId,
    scheduleId: schedule.scheduleId, targetId: schedule.targetId,
    migratedFrom: { promptId: schedule.reviewPromptId, contentVersionId: schedule.promptContentVersionId },
    migratedTo: { promptId: next.reviewPromptId, contentVersionId: next.promptContentVersionId } } };
}
