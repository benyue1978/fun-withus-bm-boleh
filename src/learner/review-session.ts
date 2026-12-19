import { IndexedDBProgressRepository } from "../adapters/indexeddb-progress";
import { answerReview, deferReview, firstReviewSchedule, requeuePracticeError, type ReviewClockV1, type ReviewScheduleV1 } from "../domain/review-scheduling";
import { reviewRecord, type ReviewHead, type ReviewRecord } from "../domain/review-progress";
import { ActionConflict, canonicalProgressValue, type LocalAction } from "../domain/progress";
import type { PuzzleSession } from "../domain/puzzle-progress";
import { matchesReviewModel } from "../domain/review-response";
export { matchesReviewModel } from "../domain/review-response";

type ReviewAction = Extract<LocalAction, { kind: "record-review" }>;
type ReviewRepository = Pick<IndexedDBProgressRepository, "readProfile" | "initializeProfile" | "recoverPendingActions"
  | "recoveryConflicts" | "retryAction" | "observeReviewClock" | "readReviewHeads" | "readPuzzleSessions" | "recordReview">;
type Projection = {
  contentVersionRef: { id: string };
  editions: readonly { id: string; puzzleInstanceId: string }[];
  puzzles: readonly { id: string; steps: readonly { id: string; targetId: string; prompt: string }[] }[];
  reviewPrompts: readonly { id: string; targetId: string; introducedByEditionId: string; answerModel: string; transferContext: string }[];
};

const contextKey = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

export function primaryReviewPrompt(projection: Projection, puzzleId: string, stepId: string) {
  const puzzle = projection.puzzles.find(p => p.id === puzzleId);
  const step = puzzle?.steps.find(s => s.id === stepId);
  const edition = projection.editions.find(e => e.puzzleInstanceId === puzzleId);
  if (!step || !edition) throw new Error("Review content unavailable");
  const ordinal = projection.editions.findIndex(e => e.id === edition.id) + 1;
  const prompts = projection.reviewPrompts.filter(p => p.targetId === step.targetId
    && projection.editions.some((e, index) => e.id === p.introducedByEditionId && index < ordinal));
  const current = prompts.filter(p => p.introducedByEditionId === edition.id);
  const matches = current.length ? current : prompts;
  if (!matches.length || new Set(matches.map(p => p.id)).size !== matches.length)
    throw new Error("Review content unavailable");
  const ordered = [...matches].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const primary = ordered.find(p => p.transferContext && step.prompt
    && contextKey(p.transferContext) === contextKey(step.prompt)) ?? ordered[0];
  return { step, ordinal, primary };
}

/** Resolve a different context from the same immutable content version. */
type ReviewPromptProjection = Pick<Projection, "contentVersionRef" | "editions" | "reviewPrompts">;
export function nextReviewPrompt(projection: ReviewPromptProjection, schedule: ReviewScheduleV1): string | undefined {
  if (schedule.promptContentVersionId !== projection.contentVersionRef.id) return undefined;
  const current = projection.reviewPrompts.filter(p => p.id === schedule.reviewPromptId && p.targetId === schedule.targetId);
  if (current.length !== 1 || !current[0].transferContext?.trim()) return undefined;
  const ordinal = schedule.editionOrdinal;
  const eligible = projection.reviewPrompts.filter(p => p.targetId === schedule.targetId
    && projection.editions.some((e, index) => e.id === p.introducedByEditionId && index < ordinal));
  if (new Set(eligible.map(p => p.id)).size !== eligible.length) return undefined;
  return eligible.filter(p => p.transferContext?.trim() && p.answerModel?.trim()
    && contextKey(p.transferContext) !== contextKey(current[0].transferContext))
    .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)[0]?.id;
}

export const localReviewProfile = "local-profile";

/** Local persistence boundary shared by the puzzle and review bridges. */
export class ReviewSessionStore {
  private readonly pending = new Map<string, ReviewAction>();
  private readonly pendingSchedules = new Map<string, string>();
  constructor(
    private readonly repository: ReviewRepository = new IndexedDBProgressRepository(),
    private readonly now = () => new Date().toISOString(),
    private readonly createId: () => string = () => crypto.randomUUID(),
  ) {}

  hasPending(): boolean { return this.pending.size > 0; }

  async initialize(): Promise<void> {
    const profile = await this.repository.readProfile(localReviewProfile);
    if (!profile) {
      const instant = this.now();
      try {
        await this.repository.initializeProfile({ id: localReviewProfile, reviewTimezone: "Asia/Kuala_Lumpur",
          createdAt: instant, lastObservedNowUtc: instant });
      } catch (error) {
        // Another tab may have initialized the same profile first.
        if (!await this.repository.readProfile(localReviewProfile)) throw error;
      }
    }
    const actions = await this.repository.recoverPendingActions();
    if (this.repository.recoveryConflicts().length) throw new Error("Conflicting local progress");
    for (const action of actions) {
      if (action.kind !== "record-review" || action.profileId !== localReviewProfile) continue;
      if (this.pending.has(action.review.schedule.targetId)) continue;
      const outcome = await this.repository.retryAction(action.id);
      if (outcome.kind !== "persisted") throw new Error("Review recovery is pending");
      this.pending.delete(action.review.schedule.targetId);
    }
  }

  async load(): Promise<{ clock: ReviewClockV1; heads: ReviewHead[] }> {
    await this.initialize();
    const clock = await this.repository.observeReviewClock(localReviewProfile, this.now());
    return { clock, heads: await this.repository.readReviewHeads(localReviewProfile) };
  }

  private async commit(record: ReviewRecord, puzzleSessionId?: string): Promise<void> {
    const key = record.schedule.targetId;
    const action = this.pending.get(key) ?? { id: record.id, profileId: localReviewProfile,
      occurredAt: record.event.occurredAtUtc, kind: "record-review" as const, review: record,
      ...(puzzleSessionId ? { puzzleSessionId } : {}) };
    this.pending.set(key, action);
    try {
      const outcome = await this.repository.recordReview(action);
      if (outcome.kind !== "persisted") throw new Error("Review write not confirmed");
      this.pending.delete(key); this.pendingSchedules.delete(key);
    } catch (error) {
      // A conflict is a definitive rejection. A subsequent attempt must read
      // the latest head and clock before creating a new transition.
      if (error instanceof ActionConflict) { this.pending.delete(key); this.pendingSchedules.delete(key); }
      throw error;
    }
  }

  private async retryPending(targetId: string, kind: ReviewRecord["event"]["kind"], answer?: "correct" | "wrong", schedule?: ReviewScheduleV1) {
    const pending = this.pending.get(targetId);
    if (!pending) return null;
    if (schedule && this.pendingSchedules.get(targetId) !== canonicalProgressValue(schedule)) {
      const heads = await this.repository.readReviewHeads(localReviewProfile);
      const head = heads.find(h => h.targetId === targetId);
      if (head && head.lastEventId !== pending.review.previousEventId) {
        this.pending.delete(targetId);
        this.pendingSchedules.delete(targetId);
        throw new Error("Review has changed. Reload the queue.");
      }
      throw new Error("A different review change is awaiting confirmation");
    }
    if (pending.review.event.kind !== kind || (answer && pending.review.event.answer !== answer))
      throw new Error("A different review change is awaiting confirmation");
    await this.commit(pending.review);
    return pending.review;
  }

  /** Schedule the primary target only after the puzzle accepts the step. */
  async schedulePrimary(projection: Projection, puzzleId: string, stepId: string, source?: PuzzleSession): Promise<void> {
    const { step, ordinal, primary } = primaryReviewPrompt(projection, puzzleId, stepId);
    if (await this.retryPending(step.targetId, "scheduled")) return;
    const loaded = await this.load();
    let clock = loaded.clock;
    const { heads } = loaded;
    if (heads.some(head => head.targetId === step.targetId)) return;
    if (source) {
      const state = source.state;
      const phase = state.phase === "exited" ? state.exitedFrom : state.phase;
      if (source.profileId !== localReviewProfile || state.ref.puzzle.id !== puzzleId || state.ref.stepId !== stepId
        || state.ref.pack.contentVersionId !== projection.contentVersionRef.id
        || (phase !== "accepted" && phase !== "debrief-or-exit") || !state.lastSubmission || !source.scheduleAnchorUtc)
        throw new Error("Accepted puzzle checkpoint unavailable");
      // Recover the effective submission clock even when the schedule is
      // created on a later day. The adapter validates the referenced checkpoint.
      clock = { ...clock, nowUtc: state.lastSubmission.submittedAtUtc, lastObservedNowUtc: source.scheduleAnchorUtc };
    }
    const transition = firstReviewSchedule({ clock, eventId: this.createId(), scheduleId: this.createId(),
      profileId: localReviewProfile, targetId: step.targetId, reviewPromptId: primary.id,
      promptContentVersionId: projection.contentVersionRef.id, editionOrdinal: ordinal });
    await this.commit(reviewRecord(clock, transition, null), source?.id);
  }

  /** Record only the error outcome. The caller supplies the verified current projection
   * and the alternate prompt identity, never the learner's reply. */
  async practiceError(projection: Projection & { contentVersionRef: { id: string; checksum: string } },
    targetId: string, practicePromptId: string): Promise<void> {
    const version = projection.contentVersionRef;
    const prompts = projection.reviewPrompts.filter(p => p.targetId === targetId && p.id === practicePromptId);
    const edition = projection.editions.find(e => e.id === prompts[0]?.introducedByEditionId);
    if (prompts.length !== 1 || !edition || !projection.puzzles.some(p => p.id === edition.puzzleInstanceId
      && p.steps.some(step => step.targetId === targetId)))
      throw new Error("Practice content unavailable");
    const sessions = await this.repository.readPuzzleSessions(localReviewProfile);
    const sameVersion = sessions.filter(s => s.state.ref.pack.contentVersionId === version.id);
    if (sameVersion.some(s => s.state.ref.pack.checksum !== version.checksum))
      throw new Error("Practice content version changed");
    const pending = this.pending.get(targetId)?.review;
    if (pending) {
      const checksum = version.checksum;
      if (pending.event.kind !== "practice-error" || pending.event.contentChecksum !== checksum
        || pending.event.practicePromptId !== practicePromptId
        || pending.schedule.promptContentVersionId !== version.id)
        throw new Error("A different review change is awaiting confirmation");
      await this.retryPending(targetId, "practice-error");
      return;
    }
    const { clock, heads } = await this.load();
    const matches = heads.filter(h => h.targetId === targetId);
    const head = matches[0];

    if (!sameVersion.some(s => s.state.ref.puzzle.id === edition.puzzleInstanceId))
      throw new Error("Practice content version changed");
    if (matches.length !== 1 || head.schedule.promptContentVersionId !== version.id
      || projection.reviewPrompts.filter(p => p.id === head.schedule.reviewPromptId && p.targetId === targetId).length !== 1)
      throw new Error("Practice review is unavailable for this version");
    const transition = requeuePracticeError({ clock, eventId: this.createId(), schedule: head.schedule,
      contentChecksum: version.checksum, practicePromptId });
    this.pendingSchedules.set(targetId, canonicalProgressValue(head.schedule));
    await this.commit(reviewRecord(clock, transition, head.lastEventId));
  }

  async answer(schedule: ReviewScheduleV1, response: string, model: string, assessment?: "correct" | "wrong",
    projection?: Projection): Promise<{ feedback: string }> {
    if (!response.trim() || (!assessment && !matchesReviewModel(response, model)))
      throw new Error("A learner self-check is required for a different reply");
    const correct = assessment ? assessment === "correct" : matchesReviewModel(response, model);
    const feedback = assessment
      ? (correct ? "You marked your reply as fitting the model. " : "You marked this for more practice. ") + model
      : (correct ? "Your reply matches the model. " : "Compare your reply with the model. ") + model;
    const retried = await this.retryPending(schedule.targetId, "answered", correct ? "correct" : "wrong", schedule);
    if (retried) return { feedback };
    const { clock, heads } = await this.load();
    const head = heads.find(h => h.id === schedule.scheduleId);
    if (!head || canonicalProgressValue(head.schedule) !== canonicalProgressValue(schedule))
      throw new Error("Review has changed. Reload the queue.");
    let nextReviewPromptId = projection && correct ? nextReviewPrompt(projection, schedule) : undefined;
    if (projection && correct && !nextReviewPromptId) throw new Error("A different review context is unavailable");
    if (projection && !correct && schedule.stage > 1) {
      if (projection.contentVersionRef.id !== schedule.promptContentVersionId) throw new Error("Review content unavailable");
      const edition = projection.editions[schedule.editionOrdinal - 1];
      const puzzle = projection.puzzles.find(p => p.id === edition?.puzzleInstanceId);
      const step = puzzle?.steps.find(s => s.targetId === schedule.targetId);
      if (!puzzle || !step) throw new Error("Review content unavailable");
      const baseline = primaryReviewPrompt(projection, puzzle.id, step.id).primary;
      if (baseline.id !== schedule.reviewPromptId) nextReviewPromptId = baseline.id;
    }
    const transition = answerReview({ clock, eventId: this.createId(), schedule: head.schedule,
      answer: correct ? "correct" : "wrong", hintUsed: false, ...(nextReviewPromptId ? { nextReviewPromptId } : {}) });
    this.pendingSchedules.set(schedule.targetId, canonicalProgressValue(schedule));
    await this.commit(reviewRecord(clock, transition, head.lastEventId));
    return { feedback };
  }

  async defer(schedule: ReviewScheduleV1): Promise<{ untilUtc: string; clock: ReviewClockV1 }> {
    const retried = await this.retryPending(schedule.targetId, "deferred", undefined, schedule);
    if (retried) return { untilUtc: retried.schedule.deferUntilUtc!, clock: retried.clock };
    const { clock, heads } = await this.load();
    const head = heads.find(h => h.id === schedule.scheduleId);
    if (!head || canonicalProgressValue(head.schedule) !== canonicalProgressValue(schedule))
      throw new Error("Review has changed. Reload the queue.");
    const transition = deferReview({ clock, eventId: this.createId(), schedule: head.schedule });
    this.pendingSchedules.set(schedule.targetId, canonicalProgressValue(schedule));
    await this.commit(reviewRecord(clock, transition, head.lastEventId));
    return { untilUtc: transition.schedule.deferUntilUtc!, clock };
  }
}

export const reviewSessionStore = new ReviewSessionStore();
export type { Projection as ReviewSourceProjection };
