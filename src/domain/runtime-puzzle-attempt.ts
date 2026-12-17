import {
  bindEvaluationManifest, evaluateResponse,
  type BoundEvaluationManifest, type ContentRef, type EvaluationResult,
} from "./runtime-evaluation.ts";

export const ATTEMPT_MODEL_VERSION = "puzzle-attempt-v1" as const;
type VersionRef = { id: string; checksum: string };
export type AttemptRef = {
  pack: ContentRef & { contentVersionId: string };
  puzzle: VersionRef & { contentVersionId: string };
  template: { id: string; version: number };
  stepId: string;
};
export type AttemptSnapshot = {
  id: string;
  ref: AttemptRef;
  response: unknown;
  submittedAtUtc: string;
  hintLevel: 0 | 1 | 2;
};
type Phase = "step-ready" | "input-in-progress" | "hint-1-shown" | "hint-2-shown"
  | "accepted" | "rejected" | "unmatched" | "debrief-or-exit" | "unavailable" | "exited";
export type AttemptState = {
  modelVersion: typeof ATTEMPT_MODEL_VERSION;
  ref: AttemptRef;
  phase: Phase;
  exitedFrom: Exclude<Phase, "exited"> | null;
  hintLevel: 0 | 1 | 2;
  draft: unknown;
  submissionCount: number;
  lastSubmission: AttemptSnapshot | null;
  feedbackRefId: string | null;
};
export type AttemptAction =
  | { kind: "edit"; draft: unknown }
  | { kind: "hint" }
  | { kind: "submit"; id: string; submittedAtUtc: string }
  | { kind: "retry" }
  | { kind: "continue" }
  | { kind: "exit" };
export type AttemptEffect =
  | { kind: "announce"; message: "hint-1-shown" | "hint-2-shown" | "input-incomplete"
      | "accepted" | "rejected" | "unmatched" | "recovered-from-interruption" | "unavailable" }
  | { kind: "focus"; target: "input" | "feedback" | "debrief" | "exit" }
  | { kind: "record-attempt"; snapshot: AttemptSnapshot; result: Exclude<EvaluationResult, { outcome: "unmatched" }> };
export type AttemptContext = {
  ref: AttemptRef;
  binding: BoundEvaluationManifest;
  interactionKind: string;
  requiredItems: number;
};
export type AttemptTransition = { state: AttemptState; effects: AttemptEffect[] };

const record = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v)
  && (Object.getPrototypeOf(v) === Object.prototype || Object.getPrototypeOf(v) === null);
const id = (v: unknown): v is string => typeof v === "string" && /^[a-z0-9][a-z0-9._-]*$/.test(v);
const checksum = (v: unknown): v is string => typeof v === "string" && /^[a-f0-9]{64}$/.test(v);
function versionRef(v: unknown): v is VersionRef {
  return record(v) && id(v.id) && checksum(v.checksum);
}
function utc(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(v)) return false;
  const normalized = v.includes(".") ? v : v.replace("Z", ".000Z");
  const time = Date.parse(v);
  return Number.isFinite(time) && new Date(time).toISOString() === normalized;
}
// State and effects own JSON snapshots, never caller-owned mutable objects.
function copy<T>(value: T): T {
  const json = JSON.stringify(value, (_key, item: unknown) => {
    if (item === undefined || typeof item === "function" || typeof item === "symbol"
      || typeof item === "bigint" || (typeof item === "number" && !Number.isFinite(item)))
      throw new TypeError("non-json-attempt-data");
    return item;
  });
  if (json === undefined) throw new TypeError("non-json-attempt-data");
  return JSON.parse(json) as T;
}
function sameRef(a: AttemptRef, b: AttemptRef) {
  return a.pack.schemaVersion === b.pack.schemaVersion && a.pack.packId === b.pack.packId
    && a.pack.packVersion === b.pack.packVersion && a.pack.contentVersionId === b.pack.contentVersionId
    && a.pack.checksum === b.pack.checksum && a.puzzle.id === b.puzzle.id
    && a.puzzle.contentVersionId === b.puzzle.contentVersionId
    && a.puzzle.checksum === b.puzzle.checksum && a.template.id === b.template.id
    && a.template.version === b.template.version && a.stepId === b.stepId;
}

/** Inputs must come from the validated, matching source pipeline. No current-version fallback. */
export function openAttemptContext(manifest: unknown, projection: unknown, puzzleId: string, stepId: string): AttemptContext | null {
  const binding = bindEvaluationManifest(manifest, projection);
  if (!binding || !record(projection) || !versionRef(projection.contentVersionRef)
    || !Array.isArray(projection.puzzles)) return null;
  const puzzle = projection.puzzles.find(p => record(p) && p.id === puzzleId) as unknown;
  if (!record(puzzle) || !versionRef(puzzle.contentVersionRef) || !record(puzzle.templateRef)
    || !id(puzzle.templateRef.id) || !Number.isSafeInteger(puzzle.templateRef.version)
    || !Array.isArray(puzzle.steps) || typeof puzzle.learningLocale !== "string") return null;
  const step = puzzle.steps.find(s => record(s) && s.id === stepId) as unknown;
  if (!record(step) || !record(step.interaction) || typeof step.interaction.kind !== "string"
    || !Array.isArray(step.hints) || step.hints.length !== 2
    || !step.hints.every((h, index) => record(h) && id(h.id) && h.level === index + 1
      && h.locale === puzzle.learningLocale && typeof h.text === "string" && h.text.length > 0)
    || !Array.isArray(step.feedbackMessages)
    || !step.feedbackMessages.every(m => record(m) && id(m.id) && m.locale === puzzle.learningLocale
      && typeof m.text === "string" && m.text.length > 0)) return null;
  const interaction = step.interaction;
  const items = interaction.kind === "sentence-ordering" ? interaction.items
    : interaction.kind === "context-expression-matching" ? interaction.leftItems : [];
  if (!Array.isArray(items)) return null;
  const ref: AttemptRef = {
    pack: { ...binding.contentRef, contentVersionId: projection.contentVersionRef.id },
    puzzle: { id: puzzleId, contentVersionId: puzzle.contentVersionRef.id, checksum: puzzle.contentVersionRef.checksum },
    template: { id: puzzle.templateRef.id, version: puzzle.templateRef.version as number },
    stepId,
  };
  Object.freeze(ref.pack);
  Object.freeze(ref.puzzle);
  Object.freeze(ref.template);
  Object.freeze(ref);
  return { ref, binding, interactionKind: interaction.kind as string, requiredItems: items.length };
}

export function initialAttempt(context: AttemptContext): AttemptState {
  return { modelVersion: ATTEMPT_MODEL_VERSION, ref: copy(context.ref), phase: "step-ready", exitedFrom: null,
    hintLevel: 0, draft: null, submissionCount: 0, lastSubmission: null, feedbackRefId: null };
}

function incomplete(draft: unknown, context: AttemptContext): boolean {
  if (draft === null) return true;
  if (!record(draft) || draft.kind !== context.interactionKind) return false;
  const filled = (v: unknown) => typeof v === "string" && v.length > 0;
  switch (draft.kind) {
    case "situation-register-choice": return !filled(draft.optionId);
    case "word-form-meaning": return !filled(draft.formId) || !filled(draft.meaningId);
    case "sentence-ordering": return Array.isArray(draft.orderedItemIds) && draft.orderedItemIds.length < context.requiredItems;
    case "context-expression-matching": return Array.isArray(draft.pairs) && draft.pairs.length < context.requiredItems;
    default: return false;
  }
}
const announce = (message: Extract<AttemptEffect, { kind: "announce" }>["message"]): AttemptEffect => ({ kind: "announce", message });
const focus = (target: Extract<AttemptEffect, { kind: "focus" }>["target"]): AttemptEffect => ({ kind: "focus", target });
const editable = (phase: Phase) => ["step-ready", "input-in-progress", "hint-1-shown", "hint-2-shown"].includes(phase);

/** No I/O. Effects are requests to a future renderer/port, not evidence of a durable write. */
export function transitionAttempt(context: AttemptContext, state: AttemptState, action: AttemptAction): AttemptTransition {
  const unchanged = (): AttemptTransition => ({ state, effects: [] });
  if (state.phase === "exited") return unchanged();
  if (action.kind === "exit") return { state: { ...state, phase: "exited", exitedFrom: state.phase }, effects: [focus("exit")] };
  if (state.modelVersion !== ATTEMPT_MODEL_VERSION || !sameRef(context.ref, state.ref))
    return { state: { ...state, phase: "unavailable", draft: null, feedbackRefId: null },
      effects: [announce("unavailable"), focus("exit")] };
  if (state.phase === "unavailable") return unchanged();
  if (action.kind === "edit" && editable(state.phase)) {
    try { return { state: { ...state, phase: "input-in-progress", draft: copy(action.draft) }, effects: [] }; }
    catch { return { state: { ...state, phase: "unmatched", feedbackRefId: null }, effects: [announce("unmatched"), focus("feedback")] }; }
  }
  if (action.kind === "hint" && editable(state.phase) && state.hintLevel < 2) {
    const level = (state.hintLevel + 1) as 1 | 2;
    const phase = level === 1 ? "hint-1-shown" : "hint-2-shown";
    return { state: { ...state, phase, hintLevel: level }, effects: [announce(phase)] };
  }
  if (action.kind === "submit" && editable(state.phase)) {
    if (incomplete(state.draft, context)) return { state, effects: [announce("input-incomplete"), focus("input")] };
    if (!id(action.id) || !utc(action.submittedAtUtc) || state.lastSubmission?.id === action.id)
      return { state: { ...state, phase: "unmatched", feedbackRefId: null }, effects: [announce("unmatched"), focus("feedback")] };
    const result = evaluateResponse(context.binding, {
      contentRef: context.binding.contentRef, puzzleId: context.ref.puzzle.id, stepId: context.ref.stepId,
      templateRef: context.ref.template, response: state.draft,
    });
    if (result.outcome === "unmatched")
      return { state: { ...state, phase: "unmatched", feedbackRefId: null }, effects: [announce("unmatched"), focus("feedback")] };
    const snapshot: AttemptSnapshot = copy({ id: action.id, ref: state.ref, response: state.draft,
      submittedAtUtc: action.submittedAtUtc, hintLevel: state.hintLevel });
    return { state: { ...state, phase: result.outcome, submissionCount: state.submissionCount + 1,
      lastSubmission: snapshot, feedbackRefId: result.feedbackRefId },
      effects: [{ kind: "record-attempt", snapshot: copy(snapshot), result }, announce(result.outcome), focus("feedback")] };
  }
  if (action.kind === "retry" && (state.phase === "rejected" || state.phase === "unmatched"))
    return { state: { ...state, phase: "input-in-progress", feedbackRefId: null }, effects: [focus("input")] };
  if (action.kind === "continue" && state.phase === "accepted")
    return { state: { ...state, phase: "debrief-or-exit" }, effects: [focus("debrief")] };
  return unchanged();
}

/** Resume only against the exact available snapshot; never replace content with the latest pack. */
export function resumeAttempt(context: AttemptContext | null, saved: unknown):
  | { kind: "unavailable"; effects: AttemptEffect[] }
  | { kind: "resumed"; state: AttemptState; effects: AttemptEffect[] } {
  const unavailable = () => ({ kind: "unavailable" as const, effects: [announce("unavailable"), focus("exit")] });
  if (!context || !record(saved) || saved.modelVersion !== ATTEMPT_MODEL_VERSION || !record(saved.ref)
    || !record(saved.ref.pack) || !record(saved.ref.puzzle) || !record(saved.ref.template)) return unavailable();
  try {
    let state = copy(saved) as unknown as AttemptState;
    if (state.phase === "exited") {
      if (!state.exitedFrom || !["step-ready", "input-in-progress", "hint-1-shown", "hint-2-shown",
        "accepted", "rejected", "unmatched", "debrief-or-exit"].includes(state.exitedFrom)) return unavailable();
      state = { ...state, phase: state.exitedFrom, exitedFrom: null };
    } else if (state.exitedFrom !== null) return unavailable();
    if (!sameRef(context.ref, state.ref) || !["step-ready", "input-in-progress", "hint-1-shown", "hint-2-shown",
      "accepted", "rejected", "unmatched", "debrief-or-exit", "exited"].includes(state.phase)
      || !Object.hasOwn(state, "draft") || ![0, 1, 2].includes(state.hintLevel) || !Number.isSafeInteger(state.submissionCount)
      || state.submissionCount < 0 || (state.submissionCount === 0) !== (state.lastSubmission === null)
      || (state.phase === "step-ready" && state.hintLevel !== 0)
      || (state.phase === "hint-1-shown" && state.hintLevel !== 1)
      || (state.phase === "hint-2-shown" && state.hintLevel !== 2)
      || (state.phase !== "accepted" && state.phase !== "rejected" && state.phase !== "debrief-or-exit"
        && state.feedbackRefId !== null)) return unavailable();
    if (state.lastSubmission) {
      const last = state.lastSubmission;
      if (!id(last.id) || !utc(last.submittedAtUtc) || !sameRef(context.ref, last.ref)
        || ![0, 1, 2].includes(last.hintLevel) || last.hintLevel > state.hintLevel) return unavailable();
      const result = evaluateResponse(context.binding, { contentRef: context.binding.contentRef,
        puzzleId: context.ref.puzzle.id, stepId: context.ref.stepId, templateRef: context.ref.template,
        response: last.response });
      if (result.outcome === "unmatched") return unavailable();
    }
    if (state.phase === "accepted" || state.phase === "rejected" || state.phase === "debrief-or-exit") {
      const last = state.lastSubmission;
      if (!last || !id(last.id) || !utc(last.submittedAtUtc) || !sameRef(context.ref, last.ref)) return unavailable();
      const result = evaluateResponse(context.binding, { contentRef: context.binding.contentRef,
        puzzleId: context.ref.puzzle.id, stepId: context.ref.stepId, templateRef: context.ref.template,
        response: last.response });
      if (result.outcome === "unmatched" || result.feedbackRefId !== state.feedbackRefId
        || result.outcome !== (state.phase === "debrief-or-exit" ? "accepted" : state.phase)) return unavailable();
    }
    return { kind: "resumed", state, effects: [announce("recovered-from-interruption")] };
  } catch { return unavailable(); }
}
