import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { nextReviewPrompt, primaryReviewPrompt, type ReviewSourceProjection } from "../src/learner/review-session";
import { firstReviewSchedule } from "../src/domain/review-scheduling";

const projection = JSON.parse(readFileSync("artifacts/LANG-FIX-03-BUILD/candidate/projection.json", "utf8")) as ReviewSourceProjection;
const normalize = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
const clock = { version: "1.0.0" as const, algorithm: "review-v1" as const,
  nowUtc: "2027-02-01T00:00:00.000Z", lastObservedNowUtc: "2027-02-01T00:00:00.000Z",
  profileTimezone: "Asia/Kuala_Lumpur", timezoneRulesVersion: "iana-2026f" };

describe("candidate delayed transfer coverage", () => {
  it("has a different same-target context after the first retrieval for every step", () => {
    let count = 0;
    for (const puzzle of projection.puzzles) for (const step of puzzle.steps) {
      const { primary, ordinal } = primaryReviewPrompt(projection, puzzle.id, step.id);
      const { schedule } = firstReviewSchedule({ clock, eventId: "event", scheduleId: "schedule",
        profileId: "profile", targetId: step.targetId, reviewPromptId: primary.id,
        promptContentVersionId: projection.contentVersionRef.id, editionOrdinal: ordinal });
      const next = projection.reviewPrompts.find(p => p.id === nextReviewPrompt(projection, schedule));
      expect(next, step.id).toBeDefined();
      expect(next!.targetId).toBe(step.targetId);
      expect(normalize(next!.transferContext), step.id).not.toBe(normalize(primary.transferContext));
      expect(normalize(next!.transferContext), step.id).not.toBe(normalize(step.prompt));
      count++;
    }
    expect(count).toBe(480);
  });

  it("rejects mismatched versions and ambiguous prompt identities", () => {
    const puzzle = projection.puzzles[0], step = puzzle.steps[0];
    const { primary, ordinal } = primaryReviewPrompt(projection, puzzle.id, step.id);
    const { schedule } = firstReviewSchedule({ clock, eventId: "event", scheduleId: "schedule",
      profileId: "profile", targetId: step.targetId, reviewPromptId: primary.id,
      promptContentVersionId: projection.contentVersionRef.id, editionOrdinal: ordinal });
    expect(nextReviewPrompt(projection, { ...schedule, promptContentVersionId: "other" })).toBeUndefined();
    expect(nextReviewPrompt({ ...projection, reviewPrompts: [...projection.reviewPrompts, primary] }, schedule)).toBeUndefined();
  });
});
