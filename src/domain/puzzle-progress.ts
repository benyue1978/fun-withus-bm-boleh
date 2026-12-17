import { canonicalProgressValue } from "./progress";
import { ATTEMPT_MODEL_VERSION, type AttemptRef, type AttemptState } from "./runtime-puzzle-attempt";
import { typedResponseIdentity } from "./response-evaluator";

/** Keep the original choice ID for v1 situation attempts and canonical IDs for other templates. */
export function attemptVariantId(response: unknown): string | null {
  const identity = typedResponseIdentity(response);
  if (!identity) return null;
  return object(response) && response.kind === "situation-register-choice" && typeof response.optionId === "string"
    ? response.optionId : identity;
}

/** The latest local checkpoint for one pinned puzzle. No free-text notes are stored. */
export interface PuzzleSession {
  id: string;
  profileId: string;
  revision: number;
  /** Effective profile clock when the latest submission was staged. */
  scheduleAnchorUtc: string | null;
  state: AttemptState;
}

/** Stable identity includes both immutable content checksums. */
export function puzzleSessionId(profileId: string, ref: AttemptRef): string {
  return `ps-${profileId.length}-${profileId}-${ref.pack.checksum}-${ref.puzzle.checksum}`;
}

const object = (x: unknown): x is Record<string, unknown> => x !== null && typeof x === "object" && !Array.isArray(x);
const keys = (x: Record<string, unknown>, names: string[]) =>
  Object.keys(x).length === names.length && names.every(k => Object.hasOwn(x, k));
const id = (x: unknown): x is string => typeof x === "string" && /^[a-z0-9][a-z0-9._-]*$/.test(x);
const hash = (x: unknown) => typeof x === "string" && /^[a-f0-9]{64}$/.test(x);
const instant = (x: unknown) => typeof x === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(x)
  && Number.isFinite(Date.parse(x)) && new Date(x).toISOString().replace(".000Z", "Z") === x.replace(".000Z", "Z");

function ref(x: unknown): boolean {
  if (!object(x) || !keys(x, ["pack", "puzzle", "template", "stepId"]) || !id(x.stepId)) return false;
  const { pack, puzzle, template } = x;
  return object(pack) && keys(pack, ["schemaVersion", "packId", "packVersion", "contentVersionId", "checksum"])
    && (pack.schemaVersion === "1.2.0" || pack.schemaVersion === "1.3.0") && id(pack.packId) && id(pack.packVersion) && id(pack.contentVersionId) && hash(pack.checksum)
    && object(puzzle) && keys(puzzle, ["id", "contentVersionId", "checksum"]) && id(puzzle.id)
    && id(puzzle.contentVersionId) && hash(puzzle.checksum)
    && object(template) && keys(template, ["id", "version"]) && id(template.id) && template.version === 1;
}

/** Structural allowlist only. resumeAttempt rechecks the exact content and evaluation. */
export function validatePuzzleSession(input: unknown): PuzzleSession {
  const fail = (): never => { throw new RangeError("invalid-puzzle-session"); };
  if (!object(input) || !keys(input, ["id", "profileId", "revision", "scheduleAnchorUtc", "state"]) || !id(input.id) || !id(input.profileId)
    || !Number.isSafeInteger(input.revision) || (input.revision as number) < 1 || !object(input.state)) return fail();
  const s = input.state;
  if (!keys(s, ["modelVersion", "ref", "phase", "exitedFrom", "hintLevel", "draft", "submissionCount", "lastSubmission", "feedbackRefId"])
    || s.modelVersion !== ATTEMPT_MODEL_VERSION || !ref(s.ref)
    || !["step-ready", "input-in-progress", "hint-1-shown", "hint-2-shown", "accepted", "rejected", "unmatched",
      "debrief-or-exit", "unavailable", "exited"].includes(String(s.phase))
    || (s.exitedFrom !== null && !["step-ready", "input-in-progress", "hint-1-shown", "hint-2-shown",
      "accepted", "rejected", "unmatched", "debrief-or-exit", "unavailable"].includes(String(s.exitedFrom)))
    || ![0, 1, 2].includes(s.hintLevel as number) || !Number.isSafeInteger(s.submissionCount)
    || (s.submissionCount as number) < 0 || (s.feedbackRefId !== null && !id(s.feedbackRefId))) return fail();
  // Incomplete drafts may use empty arrays, but every stored item must be an ID.
  const draft = (x: unknown): boolean => {
    if (x === null) return true;
    if (typedResponseIdentity(x)) return true;
    if (!object(x)) return false;
    if (x.kind === "sentence-ordering" && keys(x, ["kind", "orderedItemIds"]))
      return Array.isArray(x.orderedItemIds) && x.orderedItemIds.length <= 10 && x.orderedItemIds.every(id)
        && new Set(x.orderedItemIds).size === x.orderedItemIds.length;
    if (x.kind === "context-expression-matching" && keys(x, ["kind", "pairs"]))
      return Array.isArray(x.pairs) && x.pairs.length === 0;
    return false;
  };
  if (!draft(s.draft)) return fail();
  const phase = s.phase === "exited" ? s.exitedFrom : s.phase;
  if ((s.phase === "exited") !== (s.exitedFrom !== null) || phase === null
    || (phase === "step-ready" && s.hintLevel !== 0)
    || (phase === "hint-1-shown" && s.hintLevel !== 1)
    || (phase === "hint-2-shown" && s.hintLevel !== 2)
    || (["accepted", "rejected", "debrief-or-exit"].includes(String(phase))
      ? !id(s.feedbackRefId) || s.lastSubmission === null : s.feedbackRefId !== null)) return fail();
  if (s.lastSubmission !== null) {
    const last = s.lastSubmission;
    if (!object(last) || !keys(last, ["id", "ref", "response", "submittedAtUtc", "hintLevel"]) || !id(last.id)
      || !ref(last.ref) || canonicalProgressValue(last.ref) !== canonicalProgressValue(s.ref)
      || !typedResponseIdentity(last.response) || !instant(last.submittedAtUtc)
      || ![0, 1, 2].includes(last.hintLevel as number) || (last.hintLevel as number) > (s.hintLevel as number)) return fail();
  }
  if ((s.submissionCount === 0) !== (s.lastSubmission === null)
    || (s.lastSubmission === null ? input.scheduleAnchorUtc !== null : !instant(input.scheduleAnchorUtc)
      || Date.parse(input.scheduleAnchorUtc as string) < Date.parse((s.lastSubmission as Record<string, string>).submittedAtUtc))
    || input.id !== puzzleSessionId(input.profileId, s.ref as AttemptRef)) return fail();
  return JSON.parse(canonicalProgressValue(input)) as PuzzleSession;
}
