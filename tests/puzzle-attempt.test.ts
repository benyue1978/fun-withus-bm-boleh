import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  initialAttempt, openAttemptContext, resumeAttempt, transitionAttempt,
  type AttemptContext, type AttemptState,
} from "../src/domain/puzzle-attempt";

const manifest = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json", "utf8"));
const projection = JSON.parse(readFileSync("public/content/offline-example-v1.json", "utf8"));
const time = "2026-12-15T10:00:00Z";
const vectors = [
  { n: "01", accepted: { kind: "situation-register-choice", optionId: "edition-01-step-1-option-a" },
    rejected: { kind: "situation-register-choice", optionId: "edition-01-step-1-option-b" } },
  { n: "02", accepted: { kind: "word-form-meaning", formId: "edition-02-step-1-form", meaningId: "edition-02-step-1-meaning-1" },
    rejected: { kind: "word-form-meaning", formId: "edition-02-step-1-form", meaningId: "edition-02-step-1-meaning-2" } },
  { n: "03", accepted: { kind: "sentence-ordering", orderedItemIds: ["edition-03-step-1-item-2", "edition-03-step-1-item-1", "edition-03-step-1-item-3"] },
    rejected: { kind: "sentence-ordering", orderedItemIds: ["edition-03-step-1-item-3", "edition-03-step-1-item-1", "edition-03-step-1-item-2"] } },
  { n: "04", accepted: { kind: "context-expression-matching", pairs: [
    { leftItemId: "edition-04-step-1-context-2", rightItemId: "edition-04-step-1-expression-2" },
    { leftItemId: "edition-04-step-1-context-1", rightItemId: "edition-04-step-1-expression-1" },
  ] }, rejected: { kind: "context-expression-matching", pairs: [
    { leftItemId: "edition-04-step-1-context-1", rightItemId: "edition-04-step-1-expression-2" },
    { leftItemId: "edition-04-step-1-context-2", rightItemId: "edition-04-step-1-expression-1" },
  ] } },
];

function context(n: string): AttemptContext {
  const ctx = openAttemptContext(manifest, projection, "edition-" + n + "-puzzle", "edition-" + n + "-step-1");
  if (!ctx) throw new Error("Fixture context unavailable");
  return ctx;
}
function edit(ctx: AttemptContext, state: AttemptState, draft: unknown) {
  return transitionAttempt(ctx, state, { kind: "edit", draft }).state;
}
function submit(ctx: AttemptContext, state: AttemptState, id: string) {
  return transitionAttempt(ctx, state, { kind: "submit", id, submittedAtUtc: time });
}

describe("portable puzzle attempt transitions", () => {
  for (const vector of vectors) {
    it("retries and accepts template " + vector.n + " with pinned snapshots", () => {
      const ctx = context(vector.n);
      let state = initialAttempt(ctx);
      state = transitionAttempt(ctx, state, { kind: "hint" }).state;
      expect(state.phase).toBe("hint-1-shown");
      const second = transitionAttempt(ctx, state, { kind: "hint" });
      expect(second.effects).toEqual([{ kind: "announce", message: "hint-2-shown" }]);
      state = edit(ctx, second.state, vector.rejected);
      const wrong = submit(ctx, state, "attempt-wrong");
      expect(wrong.state).toMatchObject({ phase: "rejected", hintLevel: 2, submissionCount: 1,
        feedbackRefId: "edition-" + vector.n + "-step-1-feedback-reject" });
      expect(wrong.effects[0]).toMatchObject({ kind: "record-attempt", snapshot: {
        id: "attempt-wrong", submittedAtUtc: time, hintLevel: 2,
        ref: { puzzle: { id: "edition-" + vector.n + "-puzzle", contentVersionId: "edition-" + vector.n + "-puzzle-version-1" } },
      }, result: { outcome: "rejected" } });
      const retry = transitionAttempt(ctx, wrong.state, { kind: "retry" });
      expect(retry.effects).toEqual([{ kind: "focus", target: "input" }]);
      const right = submit(ctx, edit(ctx, retry.state, vector.accepted), "attempt-right");
      expect(right.state).toMatchObject({ phase: "accepted", submissionCount: 2,
        feedbackRefId: "edition-" + vector.n + "-step-1-feedback-accept" });
      expect(transitionAttempt(ctx, right.state, { kind: "continue" }).state.phase).toBe("debrief-or-exit");
      expect(resumeAttempt(ctx, JSON.parse(JSON.stringify(right.state)))).toMatchObject({
        kind: "resumed", state: { phase: "accepted", submissionCount: 2 },
        effects: [{ kind: "announce", message: "recovered-from-interruption" }],
      });
    });
  }

  it("resumes the exact phase after exit and rejects inconsistent exit snapshots", () => {
    const ctx = context("01");
    const draft = edit(ctx, initialAttempt(ctx), vectors[0].rejected);
    const hinted = transitionAttempt(ctx, draft, { kind: "hint" }).state;
    const rejected = submit(ctx, hinted, "attempt-one").state;
    for (const prior of [hinted, rejected]) {
      const exited = transitionAttempt(ctx, prior, { kind: "exit" }).state;
      const resumed = resumeAttempt(ctx, JSON.parse(JSON.stringify(exited)));
      expect(resumed).toMatchObject({ kind: "resumed", state: prior });
      if (resumed.kind !== "resumed") throw new Error("Resume failed");
      expect(transitionAttempt(ctx, resumed.state, { kind: "retry" }).state.phase)
        .toBe(prior.phase === "rejected" ? "input-in-progress" : prior.phase);
      expect(resumeAttempt(ctx, { ...exited, exitedFrom: "exited" }).kind).toBe("unavailable");
    }
    const exited = transitionAttempt(ctx, rejected, { kind: "exit" }).state;
    expect(resumeAttempt(ctx, { ...exited, exitedFrom: "accepted" }).kind).toBe("unavailable");
  });

  it("does not count incomplete or unmatched input and never invents feedback", () => {
    const ctx = context("03");
    const partial = edit(ctx, initialAttempt(ctx), { kind: "sentence-ordering", orderedItemIds: ["edition-03-step-1-item-1"] });
    const incomplete = submit(ctx, partial, "attempt-incomplete");
    expect(incomplete.state.submissionCount).toBe(0);
    expect(incomplete.effects).toContainEqual({ kind: "announce", message: "input-incomplete" });
    const malformed = submit(ctx, edit(ctx, partial, { kind: "sentence-ordering",
      orderedItemIds: ["x", "x", "x"] }), "attempt-invalid");
    expect(malformed.state).toMatchObject({ phase: "unmatched", submissionCount: 0, feedbackRefId: null });
    expect(malformed.effects.some(effect => effect.kind === "record-attempt")).toBe(false);
  });

  it("rejects stale, altered and unavailable snapshots and invalid timestamps", () => {
    const ctx = context("01");
    const state = submit(ctx, edit(ctx, initialAttempt(ctx), vectors[0].accepted), "attempt-one").state;
    const stale = structuredClone(state);
    stale.ref.puzzle.contentVersionId = "other-version";
    expect(resumeAttempt(ctx, stale).kind).toBe("unavailable");
    const unavailable = transitionAttempt(ctx, stale, { kind: "continue" });
    expect(unavailable.state).toMatchObject({ phase: "unavailable", feedbackRefId: null, draft: null });
    expect(unavailable.effects).toContainEqual({ kind: "announce", message: "unavailable" });
    expect(transitionAttempt(ctx, unavailable.state, { kind: "exit" }).state.phase).toBe("exited");
    expect(resumeAttempt(null, state).kind).toBe("unavailable");
    const forged = structuredClone(state);
    forged.phase = "rejected";
    expect(resumeAttempt(ctx, forged).kind).toBe("unavailable");
    const corrupted = structuredClone(state);
    if (corrupted.lastSubmission) corrupted.lastSubmission.ref.stepId = "other-step";
    expect(resumeAttempt(ctx, corrupted).kind).toBe("unavailable");
    const invalidTime = transitionAttempt(ctx, edit(ctx, initialAttempt(ctx), vectors[0].accepted),
      { kind: "submit", id: "attempt-two", submittedAtUtc: "2026-02-30T00:00:00Z" });
    expect(invalidTime.state.phase).toBe("unmatched");
    expect(invalidTime.state.submissionCount).toBe(0);
    const changed = structuredClone(projection);
    changed.puzzles[0].steps[0].hints[1].locale = "en";
    expect(openAttemptContext(manifest, changed, "edition-01-puzzle", "edition-01-step-1")).toBeNull();
  });
});
