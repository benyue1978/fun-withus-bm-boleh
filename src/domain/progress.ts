import type { PuzzleSession } from "./puzzle-progress";
import type { EditionOpen } from "./edition-progress";
import type { ReviewRecord } from "./review-progress";
/** Local progress contracts. Instants are UTC ISO strings and IDs are opaque strings. */
export interface Attempt {
  id: string;
  profileId: string;
  stepId: string;
  contentVersionId: string;
  answerVariantId: string;
  outcome: "correct" | "incorrect";
  answeredAt: string;
  snapshot: { prompt: string; options: string[]; feedback: string };
}

export interface SavedTarget {
  id: string;
  profileId: string;
  targetId: string;
  contextRef: string;
  contentVersionId: string;
  /** Immutable pack content checksum from the verified projection. Absent on legacy records. */
  packChecksum?: string;
  createdAt: string;
}

export type LocalAction = {
  id: string;
  profileId: string;
  occurredAt: string;
} & (
  | { kind: "record-attempt"; attempt: Attempt }
  | { kind: "save-target"; savedTarget: SavedTarget }
  | { kind: "unsave-target"; savedTarget: SavedTarget }
  | { kind: "record-review"; review: ReviewRecord; puzzleSessionId?: string }
  | { kind: "save-puzzle-session"; session: PuzzleSession; attempt: Attempt | null }
  | { kind: "record-edition-open"; editionOpen: EditionOpen }
);

export type WriteOutcome =
  | { kind: "persisted"; actionId: string }
  | { kind: "journaled-pending"; actionId: string; reason: string }
  | { kind: "memory-only-pending"; actionId: string; reason: string; lossWarning: string };

export class ActionConflict extends Error {
  constructor(readonly actionId: string) {
    super(`Conflicting payload for ID ${actionId}`);
    this.name = "ActionConflict";
  }
}

export interface ProgressRepository {
  stageAction(action: LocalAction): Promise<WriteOutcome>;
  commitAction(actionId: string): Promise<WriteOutcome>;
  retryAction(actionId: string): Promise<WriteOutcome>;
  recoverPendingActions(): Promise<LocalAction[]>;
  recoveryConflicts(): string[];
  recordAttempt(action: Extract<LocalAction, { kind: "record-attempt" }>): Promise<WriteOutcome>;
  saveTarget(action: Extract<LocalAction, { kind: "save-target" }>): Promise<WriteOutcome>;
  unsaveTarget(action: Extract<LocalAction, { kind: "unsave-target" }>): Promise<WriteOutcome>;
  readAttempts(profileId: string): Promise<Attempt[]>;
  readSavedTargets(profileId: string): Promise<SavedTarget[]>;
}

/** Canonical JSON is an exact, order-independent fingerprint for these JSON records. */
export function canonicalProgressValue(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalProgressValue).join(",")}]`;
  if (value !== null && typeof value === "object") {
    return `{${Object.entries(value).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
      .map(([key, item]) => `${JSON.stringify(key)}:${canonicalProgressValue(item)}`).join(",")}}`;
  }
  const result = JSON.stringify(value);
  if (result === undefined || (typeof value === "number" && !Number.isFinite(value)))
    throw new TypeError("Progress must contain JSON values");
  return result;
}

export function prepareAction(action: LocalAction) {
  if (!action.id || !action.profileId ||
      (action.kind === "record-attempt" ? action.attempt.profileId : action.kind === "record-review" ? action.review.profileId
        : action.kind === "save-puzzle-session" ? action.session.profileId
          : action.kind === "record-edition-open" ? action.editionOpen.profileId : action.savedTarget.profileId) !== action.profileId)
    throw new TypeError("Action and record must have matching profile IDs");
  const fingerprint = canonicalProgressValue(action);
  // Snapshot caller-owned data before the first asynchronous operation.
  return { id: action.id, fingerprint, action: JSON.parse(fingerprint) as LocalAction };
}
