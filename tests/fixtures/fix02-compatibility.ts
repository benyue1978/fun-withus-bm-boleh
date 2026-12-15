import { readFileSync } from "node:fs";
import { editionOpenId } from "../../src/domain/edition-progress";
import { initialAttempt, openAttemptContext, transitionAttempt } from "../../src/domain/puzzle-attempt";
import { puzzleSessionId, attemptVariantId } from "../../src/domain/puzzle-progress";
import { reviewRecord } from "../../src/domain/review-progress";
import { firstReviewSchedule, type ReviewClockV1 } from "../../src/domain/review-scheduling";
import { TIME_ZONE_RULES_VERSION } from "../../src/domain/calendar";
import { validateProgressFile, type PortableProgressFile } from "../../src/domain/progress-transfer";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const time = "2027-02-08T06:05:00.000Z";
const answeredAt = "2027-02-08T06:01:00.000Z";
const profileId = "synthetic-profile-1";

/** Construct only synthetic records, using accepted pack and transition contracts. */
export function compatibilityCases(): { name: string; file: PortableProgressFile }[] {
  const legacy = validateProgressFile(read("artifacts/EXP-01/synthetic-progress.v1.json"));
  const old = read("content/schema/fixtures/v1.1.0/valid-complete-pack.json").pack;
  const oldPuzzle = old.puzzleInstances[1], oldStep = oldPuzzle.steps[0];
  const oldVersion = old.contentVersions.find((v: { entityType: string }) => v.entityType === "pack");
  const oldPrompt = old.reviewPrompts.find((p: { targetId: string }) => p.targetId === oldStep.targetId);
  if (!oldVersion || !oldPrompt) throw new Error("Missing historical fixture reference");
  const historic = structuredClone(legacy);
  historic.attempts[0] = { ...historic.attempts[0], stepId: oldStep.id, contentVersionId: oldVersion.id,
    answerVariantId: oldStep.answerVariants[0].id };
  historic.savedTargets[0] = { ...historic.savedTargets[0], targetId: oldStep.targetId,
    contextRef: old.puzzleInstances[1].id.replace("-puzzle", "-spark"), contentVersionId: oldVersion.id };
  const clock: ReviewClockV1 = { version: "1.0.0", algorithm: "review-v1", nowUtc: answeredAt,
    lastObservedNowUtc: answeredAt, profileTimezone: "Asia/Kuala_Lumpur", timezoneRulesVersion: TIME_ZONE_RULES_VERSION };
  const first = firstReviewSchedule({ clock, eventId: "historic-review-event", scheduleId: "historic-schedule",
    profileId, targetId: oldStep.targetId, reviewPromptId: oldPrompt.id, promptContentVersionId: oldVersion.id,
    editionOrdinal: 2 });
  const v11: PortableProgressFile = { ...structuredClone(historic), formatVersion: "1.1.0",
    reviewRecords: [reviewRecord(clock, first, null)] };

  const projection = read("public/content/offline-example-v1.json");
  const manifest = read("content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json");
  const context = openAttemptContext(manifest, projection, "edition-01-puzzle", "edition-01-step-1");
  if (!context) throw new Error("Current fixture binding failed");
  const edited = transitionAttempt(context, initialAttempt(context), { kind: "edit",
    draft: { kind: "situation-register-choice", optionId: "edition-01-step-1-option-a" } }).state;
  const state = transitionAttempt(context, edited, { kind: "submit", id: "current-attempt", submittedAtUtc: answeredAt }).state;
  if (state.phase !== "accepted" || !state.lastSubmission) throw new Error("Current fixture answer failed");
  const currentAttempt = { id: "current-attempt", profileId, stepId: context.ref.stepId,
    contentVersionId: context.ref.pack.contentVersionId, answerVariantId: attemptVariantId(state.lastSubmission.response)!,
    outcome: "correct" as const, answeredAt, snapshot: { prompt: "Synthetic current question", options: ["A", "B"],
      feedback: "Synthetic current feedback" } };
  const session = { id: puzzleSessionId(profileId, context.ref), profileId, revision: 1,
    scheduleAnchorUtc: answeredAt, state };
  const v12: PortableProgressFile = { ...structuredClone(v11), formatVersion: "1.2.0",
    attempts: [...v11.attempts, currentAttempt], puzzleSessions: [session] };
  const ref = { editionId: "edition-01", sparkId: "edition-01-spark", contentVersionId: context.ref.pack.contentVersionId,
    packChecksum: context.ref.pack.checksum };
  const v13: PortableProgressFile = { ...structuredClone(v12), formatVersion: "1.3.0",
    editionOpens: [{ ...ref, id: editionOpenId(profileId, ref.contentVersionId, ref.packChecksum, ref.editionId, ref.sparkId),
      profileId, openedAtUtc: answeredAt }] };
  return [
    { name: "exp-01-original", file: legacy },
    { name: "historical-pack-v1.1-progress-v1.0", file: validateProgressFile(historic) },
    { name: "historical-pack-v1.1-progress-v1.1", file: validateProgressFile(v11) },
    { name: "current-pack-v1.2-progress-v1.2", file: validateProgressFile(v12) },
    { name: "current-pack-v1.2-progress-v1.3", file: validateProgressFile(v13) },
  ];
}

export const exportTime = time;
