import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { applyLangFix } from "../scripts/lang-fix-01.mjs";
import { packContentChecksum } from "../scripts/canonical-content.mjs";
import registry from "../src/domain/lang-fix-compatibility.json";
import { openAttemptContext, initialAttempt, transitionAttempt } from "../src/domain/runtime-puzzle-attempt";
import { attemptVariantId, puzzleSessionId, type PuzzleSession } from "../src/domain/puzzle-progress";
import { deriveDailyJourney } from "../src/domain/daily-journey";
import type { Attempt } from "../src/domain/progress";
import { canUseLangFixReview, langFixResumeState, langFixSourceSession, matchesLangFixRef } from "../src/domain/lang-fix-compatibility";
import { validateProgressFile, planProgressImport, type PortableProgressFile } from "../src/domain/progress-transfer";
import { firstReviewSchedule } from "../src/domain/review-scheduling";
import { reviewRecord } from "../src/domain/review-progress";
import { reviewClock } from "./review-progress-fixtures";

const read = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const base = "artifacts/PACK-04/candidate/";
const old = read(base + "learnerProjection.json");
const oldManifest = read(base + "evaluationManifest.json");
const corrected = applyLangFix(read(base + "pack.json"), old, read(base + "wordChallenges.json"), read("content/overrides/lang-fix-01.json"));
const next = corrected.projection, manifest = corrected.evaluationManifest;
const profileId = "local-profile", time = "2027-02-08T06:05:00.000Z";

function checkpoint(puzzleId: string, stepId: string, draft?: unknown, submit = false): PuzzleSession {
  const context = openAttemptContext(oldManifest, old, puzzleId, stepId)!;
  let state = initialAttempt(context);
  if (draft) state = transitionAttempt(context, state, { kind: "edit", draft }).state;
  if (submit) state = transitionAttempt(context, state, { kind: "submit", id: "old-attempt", submittedAtUtc: time }).state;
  return { id: puzzleSessionId(profileId, state.ref), profileId, revision: 1, scheduleAnchorUtc: submit ? time : null, state };
}

describe("LANG-FIX-01 pinned progress compatibility", () => {
  it("recomputes both pack identities and every registered puzzle binding", () => {
    expect(packContentChecksum(read(base + "pack.json"))).toBe(registry.source.checksum);
    expect(packContentChecksum(corrected.pack)).toBe(registry.target.checksum);
    expect(old.reviewPrompts).toEqual(next.reviewPrompts);
    expect(oldManifest.puzzles).toEqual(manifest.puzzles);
    expect(Object.keys(registry.puzzles).sort()).toEqual(old.puzzles.map((p: { id: string }) => p.id).sort());
    for (const puzzle of old.puzzles) {
      const updated = next.puzzles.find((p: { id: string }) => p.id === puzzle.id);
      const source = openAttemptContext(oldManifest, old, puzzle.id, puzzle.steps[0].id)!;
      const target = openAttemptContext(manifest, next, puzzle.id, puzzle.steps[0].id)!;
      expect(matchesLangFixRef(source.ref, "source")).toBe(true);
      expect(matchesLangFixRef(target.ref, "target")).toBe(true);
      expect(updated.steps.map((s: { id: string; targetId: string }) => [s.id, s.targetId]))
        .toEqual(puzzle.steps.map((s: { id: string; targetId: string }) => [s.id, s.targetId]));
    }
    const changed = structuredClone(corrected.pack);
    changed.puzzleInstances[0].steps[0].prompt += " Synthetic change.";
    const alteredChecksum = packContentChecksum(changed);
    expect(alteredChecksum).not.toBe(registry.target.checksum);
    const ref = openAttemptContext(manifest, next, "l01-puzzle", "l01-step-1")!.ref;
    expect(matchesLangFixRef({ ...ref, pack: { ...ref.pack, checksum: alteredChecksum } }, "target")).toBe(false);
  });

  it("resumes a changed ordering draft and advances accepted work without rewriting old submissions", () => {
    const puzzle = next.puzzles.find((p: { id: string }) => p.id === "l38-puzzle");
    const step = puzzle.steps[6];
    const draft = { kind: "sentence-ordering", orderedItemIds: ["l38-step-7-part-1"] };
    const source = checkpoint(puzzle.id, step.id, draft);
    const target = openAttemptContext(manifest, next, puzzle.id, puzzle.steps[0].id)!;
    const saved = structuredClone(source);
    const state = langFixResumeState(source, target.ref, puzzle.steps.map((s: { id: string }) => s.id))!;
    expect(state.ref.stepId).toBe(step.id);
    expect(state.draft).toEqual(draft);
    expect(state.lastSubmission).toBeNull();
    expect(source).toEqual(saved);
    const accepted = checkpoint("l01-puzzle", "l01-step-1", { kind: "situation-register-choice", optionId: "l01-step-1-option-a" }, true);
    expect(accepted.state.phase).toBe("accepted");
    const first = openAttemptContext(manifest, next, "l01-puzzle", "l01-step-1")!;
    const advanced = langFixResumeState(accepted, first.ref, next.puzzles[0].steps.map((s: { id: string }) => s.id))!;
    expect(advanced.ref.stepId).toBe("l01-step-2");
    expect(advanced.phase).toBe("step-ready");
    expect(advanced.lastSubmission).toBeNull();
  });

  it("credits completed and opened historical editions only for exact pinned content", () => {
    const source = checkpoint("l01-puzzle", "l01-step-1");
    const edition = next.editions.find((e: { puzzleInstanceId: string }) => e.puzzleInstanceId === "l01-puzzle");
    const attempts = next.puzzles[0].steps.map((s: { id: string }, i: number) => ({
      id: "attempt-" + i, profileId, stepId: s.id, contentVersionId: source.state.ref.pack.contentVersionId,
      outcome: "correct" as const, answeredAt: time, answerVariantId: "answer",
      snapshot: { prompt: "Synthetic", options: [], feedback: "Synthetic" },
    }));
    const opens = [{ id: "open", profileId, editionId: edition.id, sparkId: edition.sparkId,
      contentVersionId: source.state.ref.pack.contentVersionId, packChecksum: source.state.ref.pack.checksum, openedAtUtc: time }];
    const progress = { profileId, attempts, sessions: [source], opens, dueCount: 0 };
    const journey = () => deriveDailyJourney(next, progress, time, time, "personal").stops[0];
    expect(journey().status).toBe("complete");
    source.state.ref.pack.checksum = "0".repeat(64);
    expect(journey().completedSteps).toBe(0);
    expect(langFixSourceSession([source], profileId, "l01-puzzle", next.contentVersionRef)).toBeNull();
  });

  it("preserves a real eight-step completion and partial journey across the revision", () => {
    const puzzle = old.puzzles.find((p: { id: string }) => p.id === "l38-puzzle");
    const routes = oldManifest.puzzles.find((p: { id: string }) => p.id === puzzle.id);
    const attempts: Attempt[] = [];
    const checkpoints: PuzzleSession[] = [];
    let last: PuzzleSession | undefined;
    for (const [index, step] of puzzle.steps.entries()) {
      const context = openAttemptContext(oldManifest, old, puzzle.id, step.id)!;
      const response = routes.steps[index].responseRoutes.find((r: { outcome: string }) => r.outcome === "accepted").response;
      const edit = transitionAttempt(context, initialAttempt(context), { kind: "edit", draft: response }).state;
      const state = transitionAttempt(context, edit, { kind: "submit", id: "old-attempt-" + index, submittedAtUtc: time }).state;
      expect(state.phase).toBe("accepted");
      attempts.push({ id: "old-attempt-" + index, profileId, stepId: step.id, contentVersionId: context.ref.pack.contentVersionId,
        answerVariantId: attemptVariantId(response)!, outcome: "correct", answeredAt: time,
        snapshot: { prompt: "Synthetic", options: [], feedback: "Synthetic" } });
      last = { id: puzzleSessionId(profileId, state.ref), profileId, revision: index + 1, scheduleAnchorUtc: time, state };
      checkpoints.push(last);
    }
    const edition = old.editions.find((e: { puzzleInstanceId: string }) => e.puzzleInstanceId === puzzle.id);
    const opens = [{ id: "open", profileId, editionId: edition.id, sparkId: edition.sparkId,
      contentVersionId: old.contentVersionRef.id, packChecksum: old.contentVersionRef.checksum, openedAtUtc: time }];
    const progress = { profileId, attempts, sessions: [last!], opens, dueCount: 0 };
    const find = () => deriveDailyJourney(next, progress, time, time, "personal").stops.find(s => s.id === edition.id)!;
    expect(find()).toMatchObject({ status: "complete", completedSteps: 8 });
    progress.attempts = attempts.slice(0, 7);
    progress.sessions = [checkpoints[6]];
    expect(find()).toMatchObject({ status: "in-progress", completedSteps: 7 });
  });

  it("accepts old portable records and offers their unchanged due prompts after import", () => {
    const source = checkpoint("l01-puzzle", "l01-step-1", { kind: "situation-register-choice", optionId: "l01-step-1-option-a" }, true);
    const step = old.puzzles[0].steps[0];
    const prompt = old.reviewPrompts.find((p: { targetId: string; introducedByEditionId: string }) =>
      p.targetId === step.targetId && p.introducedByEditionId === "l01");
    expect(prompt).toBeTruthy();
    const clock = reviewClock(time);
    const transition = firstReviewSchedule({ clock, eventId: "old-review", scheduleId: "old-schedule", profileId,
      targetId: step.targetId, reviewPromptId: prompt.id, promptContentVersionId: source.state.ref.pack.contentVersionId, editionOrdinal: 1 });
    const file: PortableProgressFile = { format: "bm-boleh-progress-export", formatVersion: "1.6.0", exportedAt: time,
      profile: { id: profileId, reviewTimezone: clock.profileTimezone, createdAt: time, lastObservedNowUtc: time },
      attempts: [{ id: "old-attempt", profileId, stepId: source.state.ref.stepId,
        contentVersionId: source.state.ref.pack.contentVersionId, answerVariantId: "l01-step-1-option-a",
        outcome: "correct", answeredAt: time, snapshot: { prompt: "Synthetic", options: [], feedback: "Synthetic" } }],
      savedTargets: [], puzzleSessions: [source], editionOpens: [], reviewRecords: [reviewRecord(clock, transition, null)] };
    const imported = validateProgressFile(JSON.stringify(file));
    expect(planProgressImport(imported, undefined, [], [], []).every(e => e.disposition === "addition")).toBe(true);
    expect(canUseLangFixReview(imported.reviewRecords![0].schedule, next, imported.puzzleSessions!)).toBe(true);
    const wrong = structuredClone(imported.puzzleSessions!);
    wrong[0].state.ref.puzzle.checksum = "0".repeat(64);
    expect(canUseLangFixReview(imported.reviewRecords![0].schedule, next, wrong)).toBe(false);
    expect(canUseLangFixReview({ ...transition.schedule, targetId: "unrelated" }, next, imported.puzzleSessions!)).toBe(false);
    expect(canUseLangFixReview(transition.schedule, { ...next, contentVersionRef: { ...next.contentVersionRef, checksum: "1".repeat(64) } }, imported.puzzleSessions!)).toBe(false);
  });

  it("rejects altered source or target identities and changed step lists", () => {
    const source = checkpoint("l38-puzzle", "l38-step-7");
    const target = openAttemptContext(manifest, next, "l38-puzzle", "l38-step-1")!.ref;
    const steps = next.puzzles.find((p: { id: string }) => p.id === "l38-puzzle").steps.map((s: { id: string }) => s.id);
    expect(matchesLangFixRef(source.state.ref, "source")).toBe(true);
    for (const mutate of [
      (r: typeof target) => { r.pack.checksum = "0".repeat(64); },
      (r: typeof target) => { r.pack.packVersion = "1.3.2"; },
      (r: typeof target) => { r.puzzle.checksum = "0".repeat(64); },
      (r: typeof target) => { r.template.version = 2; },
      (r: typeof target) => { r.stepId = "unknown-step"; },
    ]) {
      const altered = structuredClone(target); mutate(altered);
      expect(langFixResumeState(source, altered, steps)).toBeNull();
    }
    expect(langFixResumeState(source, target, [...steps].reverse())).toBeNull();
    const altered = structuredClone(source); altered.state.ref.pack.checksum = "1".repeat(64);
    expect(langFixResumeState(altered, target, steps)).toBeNull();
  });
});
