import { readFileSync } from "node:fs";
import Ajv2020 from "ajv/dist/2020";
import { describe, expect, it } from "vitest";
import { initialAttempt, openAttemptContext, transitionAttempt, type AttemptState } from "../src/domain/puzzle-attempt";
import { puzzleSessionId, validatePuzzleSession } from "../src/domain/puzzle-progress";
import { validateProgressFile, planProgressImport, type PortableProgressFile } from "../src/domain/progress-transfer";

const json = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const manifest = json("content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json");
const projection = json("public/content/offline-example-v1.json");
const ctx = openAttemptContext(manifest, projection, "edition-01-puzzle", "edition-01-step-1")!;
const time = "2026-12-15T10:00:00.000Z";
const profileId = "local-profile";
const session = (state: AttemptState, revision = 1) => ({
  id: puzzleSessionId(profileId, state.ref), profileId, revision,
  scheduleAnchorUtc: state.lastSubmission ? time : null, state,
});
const edit = (state: AttemptState, optionId: string) =>
  transitionAttempt(ctx, state, { kind: "edit", draft: { kind: "situation-register-choice", optionId } }).state;
const submit = (state: AttemptState, id: string) =>
  transitionAttempt(ctx, state, { kind: "submit", id, submittedAtUtc: time }).state;

function file(): PortableProgressFile {
  const state = submit(edit(initialAttempt(ctx), "edition-01-step-1-option-a"), "attempt-right");
  return { format: "bm-boleh-progress-export", formatVersion: "1.2.0", exportedAt: time,
    profile: { id: profileId, reviewTimezone: "Asia/Kuala_Lumpur", createdAt: time, lastObservedNowUtc: time },
    attempts: [{ id: "attempt-right", profileId, stepId: ctx.ref.stepId, contentVersionId: ctx.ref.pack.contentVersionId,
      answerVariantId: "edition-01-step-1-option-a", outcome: "correct", answeredAt: time,
      snapshot: { prompt: "Synthetic question", options: ["A", "B"], feedback: "Synthetic feedback" } }],
    savedTargets: [], reviewRecords: [], puzzleSessions: [session(state)] };
}

describe("portable pinned puzzle checkpoints", () => {
  it("accepts all supported phases and rejects inconsistent or private data", () => {
    const initial = initialAttempt(ctx);
    const hinted = transitionAttempt(ctx, initial, { kind: "hint" }).state;
    const draft = edit(hinted, "edition-01-step-1-option-b");
    const rejected = submit(draft, "attempt-wrong");
    const retry = transitionAttempt(ctx, rejected, { kind: "retry" }).state;
    const accepted = submit(edit(retry, "edition-01-step-1-option-a"), "attempt-right");
    const debrief = transitionAttempt(ctx, accepted, { kind: "continue" }).state;
    for (const state of [initial, hinted, draft, rejected, retry, accepted, debrief]) {
      expect(validatePuzzleSession(session(state)).state).toEqual(state);
      const exited = transitionAttempt(ctx, state, { kind: "exit" }).state;
      expect(validatePuzzleSession(session(exited)).state).toEqual(exited);
    }
    for (const state of [
      { ...initial, phase: "accepted" }, { ...initial, phase: "exited" },
      { ...hinted, hintLevel: 0 }, { ...initial, draft: { kind: "free-text", text: "private" } },
      { ...accepted, feedbackRefId: null }, { ...accepted, submissionCount: 0 },
    ]) expect(() => validatePuzzleSession(session(state as AttemptState))).toThrow("invalid-puzzle-session");
    expect(() => validatePuzzleSession({ ...session(initial), id: "wrong" })).toThrow();
    expect(() => validatePuzzleSession({ ...session(initial), notes: "private" })).toThrow();
  });

  it("validates portable v1.2 against its schema and retains v1.0/v1.1 support", () => {
    const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(
      json("src/domain/progress-export.v1.2.schema.json"));
    const sample = file();
    expect(validate(sample), JSON.stringify(validate.errors)).toBe(true);
    expect(validateProgressFile(sample)).toEqual(sample);
    const { puzzleSessions: _sessions, ...v11 } = sample;
    expect(validateProgressFile({ ...v11, formatVersion: "1.1.0" }).formatVersion).toBe("1.1.0");
    const { reviewRecords: _reviews, ...v10 } = v11;
    expect(validateProgressFile({ ...v10, formatVersion: "1.0.0" }).formatVersion).toBe("1.0.0");
    expect(() => validateProgressFile({ ...sample, attempts: [] })).toThrow("Invalid progress file");
    expect(() => validateProgressFile({ ...sample, puzzleSessions: [{ ...sample.puzzleSessions![0],
      scheduleAnchorUtc: "2026-12-16T10:00:00.000Z" }] })).toThrow("Invalid progress file");
    expect(() => validateProgressFile({ ...sample, attempts: [{ ...sample.attempts[0], answerVariantId: "other" }] })).toThrow();
  });

  it("prevents a session import from binding to conflicting or pending submissions", () => {
    const sample = file();
    const different = { ...sample.attempts[0], outcome: "incorrect" as const };
    const plan = planProgressImport(sample, undefined, [different], [], [], [], []);
    expect(plan.find(x => x.collection === "puzzleSessions")?.disposition).toBe("conflict");
    const pending = { id: "write-one", profileId, occurredAt: time, kind: "record-attempt" as const, attempt: sample.attempts[0] };
    const reserved = planProgressImport(sample, undefined, [], [], [pending], [], []);
    expect(reserved.find(x => x.collection === "puzzleSessions")?.disposition).toBe("conflict");
  });
});
