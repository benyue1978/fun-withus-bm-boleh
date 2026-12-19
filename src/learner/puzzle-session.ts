import { IndexedDBProgressRepository } from "../adapters/indexeddb-progress";
import { ActionConflict, canonicalProgressValue, type Attempt, type LocalAction } from "../domain/progress";
import { puzzleSessionId, validatePuzzleSession, type PuzzleSession } from "../domain/puzzle-progress";
import type { AttemptRef, AttemptState } from "../domain/runtime-puzzle-attempt";
import { langFixResumeState, langFixSourceSession } from "../domain/lang-fix-compatibility";

export const puzzleProfileId = "local-profile";
type PuzzleWrite = Extract<LocalAction, { kind: "save-puzzle-session" }>;
type Repository = Pick<IndexedDBProgressRepository, "readProfile" | "initializeProfile" | "recoverPendingActions"
  | "recoveryConflicts" | "retryAction" | "readPuzzleSessions" | "savePuzzleSession">;

/** Owns immutable write IDs across retries and optimistic revisions across tabs. */
export class PuzzleSessionStore {
  private readonly sessions = new Map<string, PuzzleSession>();
  private readonly pending = new Map<string, PuzzleWrite>();
  private observedUtc: string | null = null;

  constructor(private readonly repo: Repository = new IndexedDBProgressRepository(),
    private readonly now = () => new Date().toISOString(),
    private readonly createId = () => "puzzle-write-" + crypto.randomUUID()) {}

  async load(ref: AttemptRef, steps: readonly string[] = []): Promise<{ session: PuzzleSession | null; previousVersion: boolean }> {
    let profile = await this.repo.readProfile(puzzleProfileId);
    if (!profile) {
      const now = this.now();
      try {
        await this.repo.initializeProfile({ id: puzzleProfileId, reviewTimezone: "Asia/Kuala_Lumpur",
          createdAt: now, lastObservedNowUtc: now });
      } catch (error) {
        profile = await this.repo.readProfile(puzzleProfileId);
        if (!profile) throw error;
      }
    }
    const pending = await this.repo.recoverPendingActions();
    if (this.repo.recoveryConflicts().length) throw new Error("Local progress has a conflict. Reload saved progress.");
    for (const action of pending) {
      if (action.kind !== "save-puzzle-session" || action.profileId !== puzzleProfileId) continue;
      if (this.pending.has(action.session.id)) continue;
      const result = await this.repo.retryAction(action.id);
      if (result.kind !== "persisted") throw new Error("A puzzle change is awaiting confirmation. Try again.");
    }
    const sessions = await this.repo.readPuzzleSessions(puzzleProfileId);
    if (sessions.some(s => s.state.ref.puzzle.id === ref.puzzle.id
      && s.state.ref.pack.contentVersionId === ref.pack.contentVersionId
      && s.state.ref.pack.checksum !== ref.pack.checksum))
      throw new Error("Puzzle content version changed. Saved progress is unavailable.");
    const currentProfile = await this.repo.readProfile(puzzleProfileId);
    if (!currentProfile) throw new Error("Local profile is unavailable.");
    this.observedUtc = currentProfile.lastObservedNowUtc;
    this.sessions.clear();
    for (const session of sessions) this.sessions.set(session.id, session);
    const session = this.sessions.get(puzzleSessionId(puzzleProfileId, ref)) ?? null;
    if (!session && steps.length) {
      const source = langFixSourceSession(sessions, puzzleProfileId, ref.puzzle.id,
        { id: ref.pack.contentVersionId, checksum: ref.pack.checksum });
      const state = source && langFixResumeState(source, ref, steps);
      if (state) return { session: { id: puzzleSessionId(puzzleProfileId, state.ref), profileId: puzzleProfileId,
        revision: 0, scheduleAnchorUtc: null, state }, previousVersion: false };
    }
    return { session, previousVersion: !session && sessions.some(s => s.state.ref.puzzle.id === ref.puzzle.id) };
  }

  hasPending(): boolean { return this.pending.size > 0; }

  get(ref: AttemptRef): PuzzleSession | undefined { return this.sessions.get(puzzleSessionId(puzzleProfileId, ref)); }

  async save(state: AttemptState, attempt: Attempt | null): Promise<void> {
    const id = puzzleSessionId(puzzleProfileId, state.ref);
    const previous = this.sessions.get(id);
    const value = canonicalProgressValue(state);
    const pending = this.pending.get(id);
    if (pending && canonicalProgressValue(pending.session.state) !== value)
      throw new Error("A different puzzle change is awaiting confirmation. Retry the same action.");
    if (!pending && previous && canonicalProgressValue(previous.state) === value) return;
    const last = state.lastSubmission;
    const anchor = !last ? null : previous?.state.lastSubmission?.id === last.id ? previous.scheduleAnchorUtc
      : new Date(Math.max(Date.parse(last.submittedAtUtc), Date.parse(this.observedUtc ?? last.submittedAtUtc))).toISOString();
    const session = validatePuzzleSession({ id, profileId: puzzleProfileId, revision: (previous?.revision ?? 0) + 1,
      scheduleAnchorUtc: anchor, state });
    const action: PuzzleWrite = pending ?? { id: this.createId(), profileId: puzzleProfileId,
      occurredAt: this.now(), kind: "save-puzzle-session", session, attempt };
    this.pending.set(id, action);
    try {
      const result = pending ? await this.repo.retryAction(action.id) : await this.repo.savePuzzleSession(action);
      if (result.kind === "memory-only-pending")
        throw new Error("Progress is only in this session and may be lost if you reload. Retry this action.");
      if (result.kind !== "persisted") throw new Error("Progress is awaiting confirmation. Retry this action.");
      this.sessions.set(id, session);
      if (anchor && (!this.observedUtc || Date.parse(anchor) > Date.parse(this.observedUtc))) this.observedUtc = anchor;
      this.pending.delete(id);
    } catch (error) {
      if (error instanceof ActionConflict) {
        this.pending.delete(id);
        throw new Error("Progress changed in another tab. Reload saved progress.", { cause: error });
      }
      throw error;
    }
  }
}
