import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { nextReviewPrompt, primaryReviewPrompt, type ReviewSourceProjection } from "../src/learner/review-session";
import type { ReviewScheduleV1 } from "../src/domain/review-scheduling";

const projection = JSON.parse(readFileSync("artifacts/LANG-FIX-03-BUILD/candidate/projection.json", "utf8")) as ReviewSourceProjection;
const normalize = (s: string) => s.trim().replace(/\s+/g, " ").toLowerCase();
const scheduleFor = (targetId: string, reviewPromptId: string, editionOrdinal: number): ReviewScheduleV1 => ({
  version: "1.0.0", algorithm: "review-v1", scheduleId: "schedule", profileId: "profile",
  targetId, reviewPromptId, editionOrdinal, promptContentVersionId: projection.contentVersionRef.id,
  scheduledAtUtc: "2027-02-01T00:00:00.000Z", stage: 1, dueAtUtc: "2027-02-01T21:00:00.000Z", deferUntilUtc: null,
});

describe("candidate delayed transfer coverage", () => {
  it("has a different same-target context after the first retrieval for every step", () => {
    let count = 0;
    for (const puzzle of projection.puzzles) for (const step of puzzle.steps) {
      const { primary, ordinal } = primaryReviewPrompt(projection, puzzle.id, step.id);
      const schedule = scheduleFor(step.targetId, primary.id, ordinal);
      const nextId = nextReviewPrompt(projection, schedule);
      const next = projection.reviewPrompts.find(p => p.id === nextId);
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
    const schedule = scheduleFor(step.targetId, primary.id, ordinal);
    expect(nextReviewPrompt(projection, { ...schedule, promptContentVersionId: "other" })).toBeUndefined();
    expect(nextReviewPrompt({ ...projection, reviewPrompts: [...projection.reviewPrompts, primary] }, schedule)).toBeUndefined();
  });
});
