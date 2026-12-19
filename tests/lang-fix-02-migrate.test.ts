import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { langFixDraft } from "../scripts/export-lang-fix-01.mjs";
import { openAttemptContext, initialAttempt, transitionAttempt } from "../src/domain/runtime-puzzle-attempt";
import { attemptVariantId, puzzleSessionId, type PuzzleSession } from "../src/domain/puzzle-progress";
import { langFixCreditAttempt, langFixResumeState, langFixReviewChecksum, langFixSourceSessions, matchesLangFixRef } from "../src/domain/lang-fix-compatibility";
import { deriveDailyJourney } from "../src/domain/daily-journey";
import { validateProgressFile, planProgressImport, type PortableProgressFile } from "../src/domain/progress-transfer";
import { firstReviewSchedule, requeuePracticeError } from "../src/domain/review-scheduling";
import { reviewRecord } from "../src/domain/review-progress";
import { reviewClock } from "./review-progress-fixtures";
import type { Attempt } from "../src/domain/progress";

const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const base = "artifacts/PACK-04/candidate/";
const old = { projection: read(base + "learnerProjection.json"), evaluationManifest: read(base + "evaluationManifest.json") };
const middle = langFixDraft(process.cwd());
const candidate = "artifacts/LANG-FIX-02-BUILD/candidate/";
const next = read(candidate + "reviewed-projection.json");
const evaluator = read(candidate + "evaluator.json");
const profileId = "local-profile";
const time = "2027-02-08T06:05:00.000Z";

function checkpoint(source: typeof old, puzzleId: string, stepId: string, submit = true): PuzzleSession {
  const context = openAttemptContext(source.evaluationManifest, source.projection, puzzleId, stepId)!;
  const route = source.evaluationManifest.puzzles.find((p: { id: string }) => p.id === puzzleId)
    .steps.find((s: { id: string }) => s.id === stepId).responseRoutes.find((r: { outcome: string }) => r.outcome === "accepted");
  let state = transitionAttempt(context, initialAttempt(context), { kind: "edit", draft: route.response }).state;
  if (submit) state = transitionAttempt(context, state, { kind: "submit", id: "submission-" + stepId, submittedAtUtc: time }).state;
  return { id: puzzleSessionId(profileId, state.ref), profileId, revision: 1, scheduleAnchorUtc: submit ? time : null, state };
}
function target(puzzleId: string, stepId: string) { return openAttemptContext(evaluator, next, puzzleId, stepId)!.ref; }
function steps(puzzleId: string): string[] { return next.puzzles.find((p: { id: string }) => p.id === puzzleId).steps.map((s: { id: string }) => s.id); }
function attempt(session: PuzzleSession, _id: string): Attempt {
  return { id: session.state.lastSubmission!.id, profileId, stepId: session.state.ref.stepId, contentVersionId: session.state.ref.pack.contentVersionId,
    answerVariantId: attemptVariantId(session.state.lastSubmission!.response)!, outcome: "correct", answeredAt: time,
    snapshot: { prompt: "Synthetic", options: [], feedback: "Synthetic" } };
}

describe("LANG-FIX-02 local compatibility", () => {
  it("pins both historical identities and only restores unchanged drafts", () => {
    for (const source of [old, middle]) {
      const safe = checkpoint(source, "l01-puzzle", "l01-step-1", false);
      const ref = target("l01-puzzle", "l01-step-1");
      expect(matchesLangFixRef(safe.state.ref, "source")).toBe(true);
      expect(matchesLangFixRef(ref, "target")).toBe(true);
      expect(langFixResumeState(safe, ref, steps("l01-puzzle"))?.draft).toEqual(safe.state.draft);
      const changed = checkpoint(source, "l03-puzzle", "l03-step-6", false);
      const reset = langFixResumeState(changed, target("l03-puzzle", "l03-step-1"), steps("l03-puzzle"));
      expect(reset).toMatchObject({ phase: "step-ready", draft: null, hintLevel: 0, lastSubmission: null });
      expect(changed.state.draft).not.toBeNull();
    }
  });

  it("credits pinned mixed history and retains original due schedule through portable import", () => {
    const a = checkpoint(old, "l01-puzzle", "l01-step-1");
    const b = checkpoint(middle, "l01-puzzle", "l01-step-2");
    const attempts = [attempt(a, "attempt-a"), attempt(b, "attempt-b")];
    const edition = next.editions.find((e: { puzzleInstanceId: string }) => e.puzzleInstanceId === "l01-puzzle");
    const progress = { profileId, attempts, sessions: [a, b], dueCount: 1, opens: [] };
    expect(deriveDailyJourney(next, progress, time, time, "personal").stops[0]).toMatchObject({ completedSteps: 2, status: "in-progress" });
    expect(langFixSourceSessions([a, b], profileId, "l01-puzzle", next.contentVersionRef)).toHaveLength(2);
    expect(langFixResumeState(b, target("l01-puzzle", "l01-step-1"), steps("l01-puzzle")))
      .toMatchObject({ phase: "step-ready", ref: { stepId: "l01-step-3" }, lastSubmission: null });
    const prompt = next.reviewPrompts.find((p: { targetId: string; introducedByEditionId: string }) =>
      p.targetId === "l01-t01" && p.introducedByEditionId === edition.id);
    const clock = reviewClock(time);
    for (const source of [a, b]) {
      const transition = firstReviewSchedule({ clock, eventId: "review-" + source.state.ref.pack.packVersion,
        scheduleId: "schedule-" + source.state.ref.pack.packVersion, profileId, targetId: prompt.targetId,
        reviewPromptId: prompt.id, promptContentVersionId: source.state.ref.pack.contentVersionId, editionOrdinal: 1 });
      const checksum = langFixReviewChecksum(transition.schedule, next, [a, b]);
      expect(checksum).toBe(source.state.ref.pack.checksum);
      const error = requeuePracticeError({ clock, eventId: "error-" + source.state.ref.pack.packVersion,
        schedule: transition.schedule, contentChecksum: checksum!, practicePromptId: prompt.id });
      const file: PortableProgressFile = { format: "bm-boleh-progress-export", formatVersion: "1.6.0", exportedAt: time,
        profile: { id: profileId, reviewTimezone: clock.profileTimezone, createdAt: time, lastObservedNowUtc: time },
        attempts, savedTargets: [], puzzleSessions: [a, b], editionOpens: [],
        reviewRecords: [reviewRecord(clock, transition, null), reviewRecord(clock, error, transition.event.eventId)] };
      const imported = validateProgressFile(JSON.stringify(file));
      expect(imported.reviewRecords?.[1].schedule).toEqual(error.schedule);
      expect(planProgressImport(imported, undefined, [], [], []).every(e => e.disposition === "addition")).toBe(true);
    }
  });

  it("requires reattempts for changed tasks or target meanings while keeping history", () => {
    for (const source of [old, middle]) {
      for (const [puzzle, step] of [
        ["l31-puzzle", "l31-step-3"], ["l32-puzzle", "l32-step-7"], ["l55-puzzle", "l55-step-7"],
      ]) {
        const saved = checkpoint(source, puzzle, step);
        const original = structuredClone(saved);
        expect(langFixCreditAttempt(attempt(saved, "unused"), saved, next.contentVersionRef)).toBe(false);
        const resumed = langFixResumeState(saved, target(puzzle, steps(puzzle)[0]), steps(puzzle));
        expect(resumed?.phase).toBe("step-ready");
        expect(resumed?.draft).toBeNull();
        expect(steps(puzzle).indexOf(resumed!.ref.stepId)).toBeLessThanOrEqual(steps(puzzle).indexOf(step));
        expect(saved).toEqual(original);
      }
    }
  });

  it("binds the corrected review text and model before reusing a historical schedule", () => {
    const saved = checkpoint(middle, "l01-puzzle", "l01-step-1");
    const prompt = next.reviewPrompts.find((p: { targetId: string; introducedByEditionId: string }) =>
      p.targetId === "l01-t01" && p.introducedByEditionId === "l01");
    const transition = firstReviewSchedule({ clock: reviewClock(time), eventId: "review", scheduleId: "schedule",
      profileId, targetId: prompt.targetId, reviewPromptId: prompt.id,
      promptContentVersionId: saved.state.ref.pack.contentVersionId, editionOrdinal: 1 });
    expect(langFixReviewChecksum(transition.schedule, next, [saved])).toBe(saved.state.ref.pack.checksum);
    const altered = structuredClone(next);
    altered.reviewPrompts.find((p: { id: string }) => p.id === prompt.id).answerModel = "Different";
    expect(langFixReviewChecksum(transition.schedule, altered, [saved])).toBeNull();
  });

  it("rejects conflicting identities, forged accepted submissions and unrecognized attempts", () => {
    const source = checkpoint(middle, "l01-puzzle", "l01-step-1");
    const ref = target("l01-puzzle", "l01-step-1");
    const bad = structuredClone(source);
    bad.state.lastSubmission!.response = { kind: "situation-register-choice", optionId: "forged" };
    expect(langFixSourceSessions([bad], profileId, "l01-puzzle", next.contentVersionRef)).toEqual([]);
    expect(langFixResumeState(bad, ref, steps("l01-puzzle"))).toBeNull();
    const stale = structuredClone(source);
    stale.state.ref.pack.checksum = "0".repeat(64);
    expect(langFixSourceSessions([source, stale], profileId, "l01-puzzle", next.contentVersionRef)).toEqual([]);
    expect(langFixResumeState(source, { ...ref, pack: { ...ref.pack, checksum: "0".repeat(64) } }, steps("l01-puzzle"))).toBeNull();
    expect(langFixCreditAttempt({ ...attempt(source, "attempt"), answerVariantId: "forged" }, source, next.contentVersionRef)).toBe(false);
    expect(langFixResumeState(source, ref, [...steps("l01-puzzle")].reverse())).toBeNull();
  });
});
