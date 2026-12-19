import type { LocalAction } from "../src/domain/progress";

export function attemptAction(id = "action-1"): Extract<LocalAction, { kind: "record-attempt" }> {
  return {
    id, profileId: "profile-1", occurredAt: "2027-02-08T06:00:00Z", kind: "record-attempt",
    attempt: {
      id: `attempt-${id}`, profileId: "profile-1", stepId: "step-1",
      contentVersionId: "version-1", answerVariantId: "variant-1", outcome: "correct",
      answeredAt: "2027-02-08T06:00:00Z",
      snapshot: { prompt: "Synthetic prompt", options: ["A", "B"], feedback: "Synthetic feedback" },
    },
  };
}
export function saveAction(id = "save-1"): Extract<LocalAction, { kind: "save-target" }> {
  return {
    id, profileId: "profile-1", occurredAt: "2027-02-08T06:00:00Z", kind: "save-target",
    savedTarget: {
      id: `target-record-${id}`, profileId: "profile-1", targetId: "target-1",
      contextRef: "spark-1", contentVersionId: "version-1", packChecksum: "a".repeat(64), createdAt: "2027-02-08T06:00:00Z",
    },
  };
}
