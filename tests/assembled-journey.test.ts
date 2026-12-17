import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { deriveDailyJourney, type JourneyProgress, type JourneyProjection } from "../src/domain/daily-journey";
import type { PuzzleSession } from "../src/domain/puzzle-progress";
import { bindEvaluationManifest, evaluateResponse, type ContentRef } from "../src/domain/response-evaluator-v13";

const root = "artifacts/PACK-04/candidate/";
const read = (name: string): unknown => JSON.parse(readFileSync(root + name + ".json", "utf8"));
const projection = read("learnerProjection") as JourneyProjection;
type Pack = { puzzleInstances: { id: string; templateRef: { id: string; version: number };
  steps: { id: string; answerVariants: { decision: string; response: unknown; feedbackRefId: string }[] }[] }[] };
const pack = read("pack") as Pack;
const manifest = read("evaluationManifest") as { contentRef: ContentRef };

it("binds every actual candidate answer and feedback through the runtime evaluator", () => {
  const bound = bindEvaluationManifest(manifest, projection);
  expect(bound).not.toBeNull();
  let count = 0;
  for (const puzzle of pack.puzzleInstances) for (const step of puzzle.steps) {
    for (const answer of step.answerVariants) {
      expect(evaluateResponse(bound, { contentRef: manifest.contentRef, puzzleId: puzzle.id, stepId: step.id,
        templateRef: puzzle.templateRef, response: answer.response })).toEqual({
        outcome: answer.decision === "accept" ? "accepted" : "rejected", feedbackRefId: answer.feedbackRefId,
      });
      count++;
    }
  }
  expect(count).toBe(960);
});

it("advances through all 60 lessons independently of dates and retains the completed route", () => {
  const version = projection.contentVersionRef;
  const instant = "2026-12-01T12:00:00Z";
  const progress: JourneyProgress = { profileId: "local-profile", attempts: [], sessions: [], opens: [], dueCount: 0 };
  const journey = () => deriveDailyJourney(projection, progress, instant, "2027-08-01T12:00:00Z", "personal");
  expect(journey().current?.ordinal).toBe(1);
  expect(journey().stops.every(stop => stop.status === "not-started")).toBe(true);
  for (const [index, edition] of projection.editions.entries()) {
    const puzzle = projection.puzzles.find(p => p.id === edition.puzzleInstanceId)!;
    progress.sessions = [...progress.sessions, { profileId: progress.profileId, state: { ref: {
      puzzle: { id: puzzle.id }, pack: { contentVersionId: version.id, checksum: version.checksum },
    } } } as unknown as PuzzleSession];
    progress.attempts = [...progress.attempts, ...puzzle.steps.map(step => ({
      id: "attempt-" + step.id, profileId: progress.profileId, stepId: step.id, contentVersionId: version.id,
      answerVariantId: "answer", outcome: "correct" as const, answeredAt: instant,
      snapshot: { prompt: "", options: [], feedback: "" },
    }))];
    progress.opens = [...progress.opens, { id: "open-" + index, profileId: progress.profileId, editionId: edition.id,
      sparkId: edition.sparkId, contentVersionId: version.id, packChecksum: version.checksum, openedAtUtc: instant }];
    if ([0, 29, 30, 58].includes(index)) expect(journey().current?.ordinal).toBe(index + 2);
  }
  const complete = journey();
  expect(complete.packComplete).toBe(true);
  expect(complete.current).toBeNull();
  expect(complete.stops.every(stop => stop.status === "complete")).toBe(true);
  expect(complete.clockMovedBackward).toBe(true);
});
