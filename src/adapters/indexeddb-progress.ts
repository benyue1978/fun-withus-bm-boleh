import { attemptVariantId, validatePuzzleSession, type PuzzleSession } from "../domain/puzzle-progress";
import { validateEditionOpen, type EditionOpen } from "../domain/edition-progress";
import { TIME_ZONE_RULES_VERSION } from "../domain/calendar";
import { effectiveReviewClock, type ReviewClockV1 } from "../domain/review-scheduling";
import { replayReviewRecords, validateReviewRecord, type ReviewHead, type ReviewRecord } from "../domain/review-progress";
import { ActionConflict, canonicalProgressValue, prepareAction } from "../domain/progress";
import { planProgressImport, validatePortableAttempt, validateProgressFile } from "../domain/progress-transfer";
import type { ImportPreview, ImportReport, PortableProgressFile, ProgressExport, ProgressProfile, ProgressTransferRepository, TransferEntry } from "../domain/progress-transfer";
import type {
  Attempt, LocalAction, ProgressRepository, SavedTarget, WriteOutcome,
} from "../domain/progress";

type FaultPoint = "before-journal" | "after-journal" | "before-commit" | "before-inspect" | "during-commit" | "after-commit";
interface Options {
  databaseName?: string;
  /** Adapter-only fault injection for synthetic conformance tests. */
  fault?: (point: FaultPoint) => void;
}
interface Entry { id: string; fingerprint: string; action: LocalAction; recordKey: string; reviewTargetKey?: string; reviewScheduleKey?: string; attemptRecordKey?: string }
interface Receipt { id: string; fingerprint: string }
const stores = ["pendingActions", "receipts", "attemptEvents", "savedTargets", "profiles", "reviewEvents", "reviewSchedules", "puzzleSessions", "editionOpens"] as const;
const warning = "Progress is only in this session and may be lost if you reload or close it.";

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB request failed"));
  });
}


function same(id: string, expected: string, actual: string) {
  if (expected !== actual) throw new ActionConflict(id);
}

export class IndexedDBProgressRepository implements ProgressRepository, ProgressTransferRepository {
  private connection?: Promise<IDBDatabase>;
  private memory = new Map<string, Entry>();
  private confirmed = new Map<string, Entry>();
  private staging = new Map<string, { entry: Entry; count: number }>();
  private recoveryConflictIds: string[] = [];
  private importBarrier?: Promise<void>;
  constructor(private readonly options: Options = {}) {}

  private open(): Promise<IDBDatabase> {
    if (!this.connection) {
      const opening = new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open(this.options.databaseName ?? "bm-boleh-progress", 5);
        let blocked = false;
        req.onupgradeneeded = () => {
          for (const store of stores) {
            if (!req.result.objectStoreNames.contains(store)) {
              const objectStore = req.result.createObjectStore(store, { keyPath: "id" });
              if (store === "pendingActions") objectStore.createIndex("recordKey", "recordKey", { unique: true });
              if (store === "reviewSchedules") objectStore.createIndex("profileTarget", ["profileId", "targetId"], { unique: true });
              if (store === "savedTargets") objectStore.createIndex("profileTarget", ["profileId", "targetId"], { unique: true });
            }
          }
          const journal = req.transaction!.objectStore("pendingActions");
          if (!journal.indexNames.contains("reviewTargetKey"))
            journal.createIndex("reviewTargetKey", "reviewTargetKey", { unique: true });
          if (!journal.indexNames.contains("reviewScheduleKey"))
            journal.createIndex("reviewScheduleKey", "reviewScheduleKey", { unique: true });
          if (!journal.indexNames.contains("attemptRecordKey"))
            journal.createIndex("attemptRecordKey", "attemptRecordKey", { unique: true });
        };
        req.onblocked = () => { blocked = true; reject(new Error("Database open blocked")); };
        req.onerror = () => reject(req.error ?? new Error("Database open failed"));
        req.onsuccess = () => {
          const db = req.result;
          if (blocked) { db.close(); return; }
          db.onversionchange = () => { db.close(); this.connection = undefined; };
          db.onclose = () => { this.connection = undefined; };
          resolve(db);
        };
      });
      this.connection = opening;
      void opening.catch(() => { if (this.connection === opening) this.connection = undefined; });
    }
    return this.connection;
  }

  private async transaction<T>(
    names: string[], mode: IDBTransactionMode, work: (tx: IDBTransaction) => Promise<T>,
  ): Promise<T> {
    const db = await this.open();
    const tx = db.transaction(names, mode, mode === "readwrite" ? { durability: "strict" } : undefined);
    const done = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"));
      tx.onerror = () => { /* onabort reports the terminal failure */ };
    });
    void done.catch(() => {});
    try {
      const result = await work(tx);
      await done;
      return result;
    } catch (error) {
      try { tx.abort(); } catch { /* already completed or aborted */ }
      await done.catch(() => {});
      throw error;
    }
  }

  private async inspect(id: string): Promise<{ receipt?: Receipt; pending?: Entry }> {
    this.options.fault?.("before-inspect");
    return this.transaction(["receipts", "pendingActions"], "readonly", async tx => ({
      receipt: await request<Receipt | undefined>(tx.objectStore("receipts").get(id)),
      pending: await request<Entry | undefined>(tx.objectStore("pendingActions").get(id)),
    }));
  }

  private remember(entry: Entry, durable: boolean): WriteOutcome {
    // Recheck after asynchronous storage operations, before mutating either map.
    const known = this.memory.get(entry.id) ?? this.confirmed.get(entry.id);
    if (known) same(entry.id, entry.fingerprint, known.fingerprint);
    durable = durable || this.confirmed.has(entry.id);
    if (durable) {
      this.memory.delete(entry.id);
      this.confirmed.set(entry.id, entry);
      return { kind: "journaled-pending", actionId: entry.id, reason: "Commit or acknowledgement pending" };
    }
    this.memory.set(entry.id, entry);
    return { kind: "memory-only-pending", actionId: entry.id, reason: "Local persistence unavailable", lossWarning: warning };
  }

  async stageAction(action: LocalAction): Promise<WriteOutcome> {
    const prepared = prepareAction(action);
    if (this.importBarrier) {
      await this.importBarrier;
      return this.stageAction(prepared.action);
    }
    const record = prepared.action.kind === "record-attempt" ? prepared.action.attempt
      : prepared.action.kind === "record-review" ? prepared.action.review
        : prepared.action.kind === "save-puzzle-session" ? prepared.action.session
          : prepared.action.kind === "record-edition-open" ? prepared.action.editionOpen : prepared.action.savedTarget;
    const entry: Entry = { ...prepared,
      recordKey: JSON.stringify([prepared.action.kind === "unsave-target" ? "save-target" : prepared.action.kind, record.id]),
      ...(prepared.action.kind === "record-attempt" ? { attemptRecordKey: prepared.action.attempt.id }
        : prepared.action.kind === "save-puzzle-session" && prepared.action.attempt
          ? { attemptRecordKey: prepared.action.attempt.id } : {}),
      ...(prepared.action.kind === "record-review" ? {
        reviewTargetKey: JSON.stringify([prepared.action.profileId, prepared.action.review.schedule.targetId]),
        reviewScheduleKey: prepared.action.review.schedule.scheduleId,
      } : {}) };
    // Reserve the ID synchronously, before any asynchronous journal operation.
    const active = this.staging.get(entry.id);
    const known = this.memory.get(entry.id) ?? this.confirmed.get(entry.id) ?? active?.entry;
    if (known) same(entry.id, entry.fingerprint, known.fingerprint);
    if (active) active.count++;
    else this.staging.set(entry.id, { entry, count: 1 });
    try { return await this.stagePrepared(entry); }
    finally {
      const reservation = this.staging.get(entry.id);
      if (reservation && --reservation.count === 0) this.staging.delete(entry.id);
    }
  }

  private async stagePrepared(entry: Entry): Promise<WriteOutcome> {
    const action = entry.action;
    if (action.kind === "record-attempt") validatePortableAttempt(action.attempt);
    if (action.kind === "save-puzzle-session" && action.attempt) validatePortableAttempt(action.attempt);
    if (action.kind === "record-edition-open") validateEditionOpen(action.editionOpen);
    const record = action.kind === "record-attempt" ? action.attempt : action.kind === "record-review" ? action.review
      : action.kind === "save-puzzle-session" ? action.session
        : action.kind === "record-edition-open" ? action.editionOpen : action.savedTarget;
    const previouslyDurable = this.confirmed.has(entry.id);
    let acknowledged: boolean | undefined;
    try {
      this.options.fault?.("before-journal");
      const committed = await this.transaction([...stores], "readwrite", async tx => {
        const receipts = tx.objectStore("receipts");
        const journal = tx.objectStore("pendingActions");
        const receipt = await request<Receipt | undefined>(receipts.get(entry.id));
        if (receipt) { same(entry.id, entry.fingerprint, receipt.fingerprint); return true; }
        const prior = await request<Entry | undefined>(journal.get(entry.id));
        if (prior) same(entry.id, entry.fingerprint, prior.fingerprint);
        else {
          // Reserve the domain ID while staging. Other tabs and action IDs share
          // this transaction scope, so conflicting records cannot poison the journal.
          const reserved = await request<Entry | undefined>(journal.index("recordKey").get(entry.recordKey));
          if (reserved) throw new ActionConflict(entry.id);
          if (action.kind === "save-target" || action.kind === "unsave-target") {
            // Serialize opposing changes for the same profile/target across tabs.
            // The transaction also covers the journal, so a pending undo cannot
            // race a second save even when their saved-record IDs differ.
            const pending = await request<Entry[]>(journal.getAll());
            const item = action.savedTarget;
            if (pending.some(({ action: other }) =>
              (other.kind === "save-target" || other.kind === "unsave-target")
              && (action.kind === "unsave-target" || other.kind === "unsave-target")
              && other.savedTarget.profileId === item.profileId && other.savedTarget.targetId === item.targetId))
              throw new ActionConflict(entry.id);
          }
          if ((entry.reviewTargetKey && await request(journal.index("reviewTargetKey").get(entry.reviewTargetKey))) ||
            (entry.reviewScheduleKey && await request(journal.index("reviewScheduleKey").get(entry.reviewScheduleKey))))
            throw new ActionConflict(entry.id);
          if (entry.attemptRecordKey && (await request(journal.index("attemptRecordKey").get(entry.attemptRecordKey))
            || await request(journal.index("recordKey").get(JSON.stringify(["record-attempt", entry.attemptRecordKey])))))
            throw new ActionConflict(entry.id);
          const domainStore = tx.objectStore(action.kind === "record-attempt" ? "attemptEvents"
            : action.kind === "record-review" ? "reviewEvents" : action.kind === "save-puzzle-session" ? "puzzleSessions"
              : action.kind === "record-edition-open" ? "editionOpens" : "savedTargets");
          const existing = await request<Attempt | SavedTarget | ReviewRecord | undefined>(domainStore.get(record.id));
          if (action.kind === "save-puzzle-session") {
            await this.checkPuzzleSession(tx, action, existing as unknown as PuzzleSession | undefined, true);
          } else if (action.kind === "record-edition-open") {
            if (!await request(tx.objectStore("profiles").get(action.profileId))) throw new ActionConflict(action.id);
            if (existing) same(entry.id, canonicalProgressValue(record), canonicalProgressValue(existing));
          } else if (existing) same(entry.id, canonicalProgressValue(record), canonicalProgressValue(existing));
          else if (action.kind === "record-review") await this.checkReviewHead(tx, action.review, true, action.puzzleSessionId);
          await request(journal.add(entry));
        }
        return false;
      });
      acknowledged = committed;
      this.options.fault?.("after-journal");
      if (committed) {
        this.memory.delete(entry.id); this.confirmed.delete(entry.id);
        return { kind: "persisted", actionId: entry.id };
      }
      return this.remember(entry, true);
    } catch (error) {
      if (error instanceof ActionConflict) throw error;
      if (acknowledged === true) {
        this.memory.delete(entry.id); this.confirmed.delete(entry.id);
        return { kind: "persisted", actionId: entry.id };
      }
      if (acknowledged === false) return this.remember(entry, true);
      try {
        const state = await this.inspect(entry.id);
        if (state.receipt) {
          same(entry.id, entry.fingerprint, state.receipt.fingerprint);
          this.memory.delete(entry.id); this.confirmed.delete(entry.id);
          return { kind: "persisted", actionId: entry.id };
        }
        if (state.pending) {
          same(entry.id, entry.fingerprint, state.pending.fingerprint);
          return this.remember(entry, true);
        }
      } catch (inspectionError) {
        if (inspectionError instanceof ActionConflict) throw inspectionError;
      }
      return this.remember(entry, previouslyDurable);
    }
  }

  async commitAction(id: string): Promise<WriteOutcome> {
    const known = this.confirmed.get(id) ?? this.memory.get(id);
    const previouslyDurable = this.confirmed.has(id);
    let acknowledged = false;
    try {
      this.options.fault?.("before-commit");
      const found = await this.transaction([...stores], "readwrite", async tx => {
        const receipts = tx.objectStore("receipts");
        const journal = tx.objectStore("pendingActions");
        const receipt = await request<Receipt | undefined>(receipts.get(id));
        if (receipt) {
          if (known) same(id, known.fingerprint, receipt.fingerprint);
          return true;
        }
        const entry = await request<Entry | undefined>(journal.get(id));
        if (!entry) return false;
        if (known) same(id, known.fingerprint, entry.fingerprint);
        const action = entry.action;
        if (action.kind === "record-attempt") {
          validatePortableAttempt(action.attempt);
          const attempts = tx.objectStore("attemptEvents");
          const prior = await request<Attempt | undefined>(attempts.get(action.attempt.id));
          if (prior) same(action.attempt.id, canonicalProgressValue(action.attempt), canonicalProgressValue(prior));
          else await request(attempts.add(action.attempt));
        } else if (action.kind === "save-target" || action.kind === "unsave-target") {
          const saved = tx.objectStore("savedTargets");
          const item = action.savedTarget;
          const prior = await request<SavedTarget | undefined>(saved.get(item.id));
          if (prior) {
            same(item.id, canonicalProgressValue(item), canonicalProgressValue(prior));
            if (action.kind === "unsave-target") await request(saved.delete(item.id));
          } else if (action.kind !== "unsave-target") {
            // Saving an already-saved target preserves the original context and creates a receipt only.
            const existing = await request<SavedTarget | undefined>(saved.index("profileTarget").get([item.profileId, item.targetId]));
            if (!existing) await request(saved.add(item));
          }
        } else if (action.kind === "save-puzzle-session") {
          const sessions = tx.objectStore("puzzleSessions");
          const prior = await request<PuzzleSession | undefined>(sessions.get(action.session.id));
          await this.checkPuzzleSession(tx, action, prior);
          if (action.attempt) {
            validatePortableAttempt(action.attempt);
            const attempts = tx.objectStore("attemptEvents");
            const previous = await request<Attempt | undefined>(attempts.get(action.attempt.id));
            if (previous) same(action.attempt.id, canonicalProgressValue(action.attempt), canonicalProgressValue(previous));
            else await request(attempts.add(action.attempt));
          }
          await request(sessions.put(action.session));
        } else if (action.kind === "record-edition-open") {
          const item = validateEditionOpen(action.editionOpen);
          if (!await request(tx.objectStore("profiles").get(action.profileId))) throw new ActionConflict(action.id);
          const opens = tx.objectStore("editionOpens");
          const prior = await request<EditionOpen | undefined>(opens.get(item.id));
          if (prior) same(action.id, canonicalProgressValue(item), canonicalProgressValue(prior));
          else await request(opens.add(item));
        } else {
          const events = tx.objectStore("reviewEvents");
          const prior = await request<ReviewRecord | undefined>(events.get(action.review.id));
          if (prior) same(action.review.id, canonicalProgressValue(action.review), canonicalProgressValue(prior));
          else {
            const head = await this.checkReviewHead(tx, action.review);
            await request(events.add(action.review));
            await request(tx.objectStore("reviewSchedules").put(head));
            const profiles = tx.objectStore("profiles");
            const profile = await request<ProgressProfile | undefined>(profiles.get(action.profileId));
            if (!profile) throw new ActionConflict(action.id);
            const observed = action.review.event.effectiveNowUtc;
            if (Date.parse(observed) > Date.parse(profile.lastObservedNowUtc))
              await request(profiles.put({ ...profile, lastObservedNowUtc: observed }));
          }
        }
        this.options.fault?.("during-commit");
        await request(receipts.add({ id, fingerprint: entry.fingerprint } satisfies Receipt));
        await request(journal.delete(id));
        return true;
      });
      acknowledged = found;
      this.options.fault?.("after-commit");
      if (!found) {
        if (this.memory.has(id)) return this.remember(this.memory.get(id)!, false);
        throw new Error(`Unknown action ${id}`);
      }
      this.memory.delete(id); this.confirmed.delete(id);
      return { kind: "persisted", actionId: id };
    } catch (error) {
      if (error instanceof ActionConflict) throw error;
      if (acknowledged) {
        this.memory.delete(id); this.confirmed.delete(id);
        return { kind: "persisted", actionId: id };
      }
      if (!known && error instanceof Error && error.message.startsWith("Unknown action ")) throw error;
      try {
        const state = await this.inspect(id);
        if (state.receipt) {
          if (known) same(id, known.fingerprint, state.receipt.fingerprint);
          this.memory.delete(id); this.confirmed.delete(id);
          return { kind: "persisted", actionId: id };
        }
        if (state.pending) {
          if (known) same(id, known.fingerprint, state.pending.fingerprint);
          return this.remember(state.pending, true);
        }
      } catch (inspectionError) {
        if (inspectionError instanceof ActionConflict) throw inspectionError;
      }
      if (known) return this.remember(known, previouslyDurable);
      throw error;
    }
  }

  async retryAction(id: string): Promise<WriteOutcome> {
    const memory = this.memory.get(id);
    if (memory) {
      const staged = await this.stageAction(memory.action);
      if (staged.kind !== "journaled-pending") return staged;
    }
    return this.commitAction(id);
  }

  async recoverPendingActions(): Promise<LocalAction[]> {
    return this.transaction(["pendingActions"], "readonly", async tx => {
      const entries = await request<Entry[]>(tx.objectStore("pendingActions").getAll());
      const recovered: LocalAction[] = [];
      const conflicts: string[] = [];
      for (const entry of entries) {
        try {
          this.remember(entry, true);
          recovered.push(entry.action);
        } catch (error) {
          if (!(error instanceof ActionConflict)) throw error;
          conflicts.push(entry.id);
        }
      }
      this.recoveryConflictIds = conflicts;
      return recovered;
    });
  }

  /** IDs skipped by the most recent recovery because of a local payload conflict. */
  recoveryConflicts(): string[] { return [...this.recoveryConflictIds]; }

  private async write(action: LocalAction): Promise<WriteOutcome> {
    const staged = await this.stageAction(action);
    return staged.kind === "journaled-pending" ? this.commitAction(staged.actionId) : staged;
  }
  recordAttempt(action: Extract<LocalAction, { kind: "record-attempt" }>) { return this.write(action); }
  recordReview(action: Extract<LocalAction, { kind: "record-review" }>) { return this.write(action); }
  saveTarget(action: Extract<LocalAction, { kind: "save-target" }>) { return this.write(action); }
  unsaveTarget(action: Extract<LocalAction, { kind: "unsave-target" }>) { return this.write(action); }

  private async checkPuzzleSession(tx: IDBTransaction, action: Extract<LocalAction, { kind: "save-puzzle-session" }>,
    prior: PuzzleSession | undefined, staging = false): Promise<void> {
    try {
      const session = validatePuzzleSession(action.session);
      if (session.profileId !== action.profileId || session.revision !== (prior?.revision ?? 0) + 1) throw new Error();
      const profile = await request<ProgressProfile | undefined>(tx.objectStore("profiles").get(action.profileId));
      if (!profile) throw new Error();
      const priorSubmission = prior?.state.lastSubmission?.id ?? null;
      const nextSubmission = session.state.lastSubmission?.id ?? null;
      const sameStep = prior?.state.ref.stepId === session.state.ref.stepId;
      if (nextSubmission === priorSubmission && session.scheduleAnchorUtc !== (prior?.scheduleAnchorUtc ?? null)) throw new Error();
      if (nextSubmission !== null && nextSubmission !== priorSubmission && staging) {
        const submitted = session.state.lastSubmission!.submittedAtUtc;
        const anchor = new Date(Math.max(Date.parse(submitted), Date.parse(profile.lastObservedNowUtc))).toISOString();
        if (session.scheduleAnchorUtc !== anchor) throw new Error();
        // Reserve the effective clock with the journal so a later rollback or
        // delayed recovery cannot change the first review's calendar date.
        if (Date.parse(anchor) > Date.parse(profile.lastObservedNowUtc))
          await request(tx.objectStore("profiles").put({ ...profile, lastObservedNowUtc: anchor }));
      }
      if (sameStep && prior && (session.state.submissionCount < prior.state.submissionCount
        || (nextSubmission === priorSubmission && canonicalProgressValue(session.state.lastSubmission) !== canonicalProgressValue(prior.state.lastSubmission))
        || (nextSubmission !== priorSubmission && session.state.submissionCount !== prior.state.submissionCount + 1))) throw new Error();
      if (nextSubmission !== null && nextSubmission !== priorSubmission && !action.attempt) throw new Error();
      const last = session.state.lastSubmission;
      if (action.attempt && (!last || last.id !== action.attempt.id || !["accepted", "rejected"].includes(session.state.phase)))
        throw new Error();
      if (last) {
        const existing = await request<Attempt | undefined>(tx.objectStore("attemptEvents").get(last.id));
        if (existing && action.attempt) same(action.id, canonicalProgressValue(action.attempt), canonicalProgressValue(existing));
        const attempt = action.attempt ?? existing;
        const variant = attemptVariantId(last.response);
        const phase = session.state.phase === "exited" ? session.state.exitedFrom : session.state.phase;
        if (!attempt || attempt.profileId !== action.profileId || attempt.stepId !== session.state.ref.stepId
          || attempt.contentVersionId !== session.state.ref.pack.contentVersionId || attempt.answeredAt !== last.submittedAtUtc
          || !variant || attempt.answerVariantId !== variant
          || ((phase === "accepted" || phase === "debrief-or-exit") && attempt.outcome !== "correct")
          || (phase === "rejected" && attempt.outcome !== "incorrect")) throw new Error();
      }
    } catch { throw new ActionConflict(action.id); }
  }

  savePuzzleSession(action: Extract<LocalAction, { kind: "save-puzzle-session" }>) { return this.write(action); }

  recordEditionOpen(action: Extract<LocalAction, { kind: "record-edition-open" }>) { return this.write(action); }

  async readEditionOpens(profileId: string): Promise<EditionOpen[]> {
    return this.transaction(["editionOpens"], "readonly", async tx =>
      (await request<EditionOpen[]>(tx.objectStore("editionOpens").getAll())).filter(x => x.profileId === profileId));
  }

  async readPuzzleSessions(profileId: string): Promise<PuzzleSession[]> {
    return this.transaction(["puzzleSessions"], "readonly", async tx =>
      (await request<PuzzleSession[]>(tx.objectStore("puzzleSessions").getAll())).filter(x => x.profileId === profileId));
  }

  private async checkReviewHead(tx: IDBTransaction, record: ReviewRecord, staging = false, puzzleSessionId?: string): Promise<ReviewHead> {
    const profiles = tx.objectStore("profiles");
    const profile = await request<ProgressProfile | undefined>(profiles.get(record.profileId));
    if (!profile || !record.clock || !record.schedule || profile.reviewTimezone !== record.clock.profileTimezone)
      throw new ActionConflict(record.id);
    // A newly staged action must use the latest observed clock. A journal
    // already acknowledged before a later clock advance remains recoverable.
    if (staging && puzzleSessionId) {
      const source = await request<PuzzleSession | undefined>(tx.objectStore("puzzleSessions").get(puzzleSessionId));
      const phase = source?.state.phase === "exited" ? source.state.exitedFrom : source?.state.phase;
      if (!source || source.profileId !== record.profileId || !["accepted", "debrief-or-exit"].includes(phase ?? "")
        || !source.state.lastSubmission || !source.scheduleAnchorUtc || record.event.kind !== "scheduled"
        || source.state.ref.pack.contentVersionId !== record.schedule.promptContentVersionId
        || Date.parse(record.clock.nowUtc) !== Date.parse(source.state.lastSubmission.submittedAtUtc)
        || Date.parse(record.event.effectiveNowUtc) !== Date.parse(source.scheduleAnchorUtc)) throw new ActionConflict(record.id);
    } else if (staging && (!record.event || Date.parse(record.event.effectiveNowUtc) < Date.parse(profile.lastObservedNowUtc)))
      throw new ActionConflict(record.id);
    if (record.event.kind === "practice-error") {
      const checksum = record.event.contentChecksum;
      const sessions = (await request<PuzzleSession[]>(tx.objectStore("puzzleSessions").getAll()))
        .filter(s => s.profileId === record.profileId && s.state.ref.pack.contentVersionId === record.schedule.promptContentVersionId);
      if (!sessions.length || sessions.some(s => s.state.ref.pack.checksum !== checksum))
        throw new ActionConflict(record.id);
    }
    const schedules = tx.objectStore("reviewSchedules");
    const prior = await request<ReviewHead | undefined>(schedules.index("profileTarget").get([record.profileId, record.schedule.targetId]));
    try {
      const head = validateReviewRecord(record, prior ?? null);
      const sameId = await request<ReviewHead | undefined>(schedules.get(head.id));
      if (sameId && (sameId.profileId !== head.profileId || sameId.targetId !== head.targetId)) throw new ActionConflict(record.id);
      return head;
    } catch { throw new ActionConflict(record.id); }
  }

  /** Persist the high-water mark before presenting due work. A clock rollback never moves it back. */
  async observeReviewClock(profileId: string, nowUtc: string): Promise<ReviewClockV1> {
    return this.transaction(["profiles"], "readwrite", async tx => {
      const store = tx.objectStore("profiles");
      const profile = await request<ProgressProfile | undefined>(store.get(profileId));
      if (!profile) throw new Error("Initialize the profile before reviewing");
      const clock: ReviewClockV1 = { version: "1.0.0", algorithm: "review-v1", nowUtc,
        lastObservedNowUtc: profile.lastObservedNowUtc, profileTimezone: profile.reviewTimezone,
        timezoneRulesVersion: TIME_ZONE_RULES_VERSION };
      const effective = effectiveReviewClock(clock);
      if (effective.lastObservedNowUtc !== profile.lastObservedNowUtc)
        await request(store.put({ ...profile, lastObservedNowUtc: effective.lastObservedNowUtc }));
      return { ...clock, lastObservedNowUtc: effective.lastObservedNowUtc };
    });
  }

  async readReviewHeads(profileId: string): Promise<ReviewHead[]> {
    return this.transaction(["reviewSchedules"], "readonly", async tx =>
      (await request<ReviewHead[]>(tx.objectStore("reviewSchedules").getAll())).filter(x => x.profileId === profileId));
  }

  async readReviewRecords(profileId: string): Promise<ReviewRecord[]> {
    return this.transaction(["reviewEvents"], "readonly", async tx =>
      (await request<ReviewRecord[]>(tx.objectStore("reviewEvents").getAll())).filter(x => x.profileId === profileId));
  }

  async readAttempts(profileId: string): Promise<Attempt[]> {
    return this.transaction(["attemptEvents"], "readonly", async tx =>
      (await request<Attempt[]>(tx.objectStore("attemptEvents").getAll())).filter(x => x.profileId === profileId));
  }
  async readSavedTargets(profileId: string): Promise<SavedTarget[]> {
    return this.transaction(["savedTargets"], "readonly", async tx =>
      (await request<SavedTarget[]>(tx.objectStore("savedTargets").getAll())).filter(x => x.profileId === profileId));
  }

  async readProfile(profileId: string): Promise<ProgressProfile | undefined> {
    return this.transaction(["profiles"], "readonly", async tx =>
      request<ProgressProfile | undefined>(tx.objectStore("profiles").get(profileId)));
  }

  /** Initialize metadata for a new guest profile without replacing an existing one. */
  async initializeProfile(profile: ProgressProfile): Promise<void> {
    const checked = validateProgressFile({
      format: "bm-boleh-progress-export", formatVersion: "1.0.0", exportedAt: profile.createdAt,
      profile, attempts: [], savedTargets: [],
    }).profile;
    await this.transaction(["profiles"], "readwrite", async tx => {
      const store = tx.objectStore("profiles");
      const prior = await request<ProgressProfile | undefined>(store.get(checked.id));
      if (prior) same(checked.id, canonicalProgressValue(checked), canonicalProgressValue(prior));
      else await request(store.add(checked));
    });
  }

  async exportProgress(profileId: string, exportedAt: string): Promise<ProgressExport> {
    return this.transaction([...stores], "readonly", async tx => {
      const profile = await request<ProgressProfile | undefined>(tx.objectStore("profiles").get(profileId));
      if (!profile) throw new Error("Initialize the profile before exporting progress");
      const attempts = await request<Attempt[]>(tx.objectStore("attemptEvents").getAll());
      const saved = await request<SavedTarget[]>(tx.objectStore("savedTargets").getAll());
      const reviews = await request<ReviewRecord[]>(tx.objectStore("reviewEvents").getAll());
      const sessions = await request<PuzzleSession[]>(tx.objectStore("puzzleSessions").getAll());
      const opens = await request<EditionOpen[]>(tx.objectStore("editionOpens").getAll());
      const ownOpens = opens.filter(x => x.profileId === profileId).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
      const ownSessions = sessions.filter(x => x.profileId === profileId).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
      const ownSaved = saved.filter(x => x.profileId === profileId).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
      const publicSessions = ownSessions.some(x => x.state.ref.pack.schemaVersion === "1.3.0");
      const pinnedSaves = ownSaved.some(x => x.packChecksum !== undefined);
      const pending = await request<Entry[]>(tx.objectStore("pendingActions").getAll());
      const journaled = pending.filter(x => x.action.profileId === profileId);
      const memoryOnly = [...this.memory.values()].filter(x => x.action.profileId === profileId && !journaled.some(p => p.id === x.id));
      const file = validateProgressFile({
        format: "bm-boleh-progress-export", formatVersion: reviews.some(x => x.profileId === profileId && x.event.kind === "practice-error") ? "1.6.0" : publicSessions ? "1.5.0" : pinnedSaves ? "1.4.0" : ownOpens.length ? "1.3.0" : ownSessions.length ? "1.2.0" : reviews.some(x => x.profileId === profileId) ? "1.1.0" : "1.0.0", exportedAt, profile,
        ...(ownOpens.length || pinnedSaves || publicSessions || reviews.some(x => x.profileId === profileId && x.event.kind === "practice-error") ? { editionOpens: ownOpens } : {}),
        ...(ownSessions.length || ownOpens.length || pinnedSaves || publicSessions || reviews.some(x => x.profileId === profileId && x.event.kind === "practice-error") ? { puzzleSessions: ownSessions } : {}),
        ...(ownSessions.length || ownOpens.length || pinnedSaves || publicSessions || reviews.some(x => x.profileId === profileId) ? {
          reviewRecords: reviews.filter(x => x.profileId === profileId).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
        } : {}),
        attempts: attempts.filter(x => x.profileId === profileId).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
        savedTargets: ownSaved,
      });
      return { file, pending: { journaled: journaled.length, memoryOnly: memoryOnly.length } };
    });
  }

  private async transferPlan(tx: IDBTransaction, file: PortableProgressFile): Promise<TransferEntry[]> {
    const profile = await request<ProgressProfile | undefined>(tx.objectStore("profiles").get(file.profile.id));
    const attempts = await request<Attempt[]>(tx.objectStore("attemptEvents").getAll());
    const saved = await request<SavedTarget[]>(tx.objectStore("savedTargets").getAll());
    const pending = await request<Entry[]>(tx.objectStore("pendingActions").getAll());
    const reviews = await request<ReviewRecord[]>(tx.objectStore("reviewEvents").getAll());
    const sessions = await request<PuzzleSession[]>(tx.objectStore("puzzleSessions").getAll());
    const opens = await request<EditionOpen[]>(tx.objectStore("editionOpens").getAll());
    // Include session-only actions and actions whose journal transaction has
    // not completed. They reserve both record IDs and saved target identities.
    const local = [...this.memory.values(), ...[...this.staging.values()].map(x => x.entry)];
    return planProgressImport(file, profile, attempts, saved, [...pending, ...local].map(x => x.action),
      reviews, sessions, opens);
  }

  async previewImport(input: unknown): Promise<ImportPreview> {
    const file = validateProgressFile(input);
    return this.transaction([...stores], "readonly", async tx => ({
      file, fileFingerprint: canonicalProgressValue(file), entries: await this.transferPlan(tx, file),
    }));
  }

  async applyImport(preview: ImportPreview): Promise<ImportReport> {
    // Revalidate caller-owned data and recompute under the write lock.
    const file = validateProgressFile(preview.file);
    if (canonicalProgressValue(file) !== preview.fileFingerprint) throw new Error("Import preview file changed");
    const expected = canonicalProgressValue(preview.entries);
    const previous = this.importBarrier;
    let release!: () => void;
    const barrier = new Promise<void>(resolve => { release = resolve; });
    this.importBarrier = barrier;
    try {
      if (previous) await previous;
      return await this.transaction([...stores], "readwrite", async tx => {
        const entries = await this.transferPlan(tx, file);
        if (canonicalProgressValue(entries) !== expected) throw new Error("Import preview is stale");
        if (entries[0].disposition === "conflict") return { entries };
        for (const entry of entries) {
          if (entry.disposition === "update" && entry.collection === "profile") {
            await request(tx.objectStore("profiles").put(file.profile));
            continue;
          }
          if (entry.disposition !== "addition") continue;
          if (entry.collection === "profile") await request(tx.objectStore("profiles").add(file.profile));
          else if (entry.collection === "attempts") {
            await request(tx.objectStore("attemptEvents").add(file.attempts.find(x => x.id === entry.id)!));
          } else if (entry.collection === "savedTargets") {
            await request(tx.objectStore("savedTargets").add(file.savedTargets.find(x => x.id === entry.id)!));
          } else if (entry.collection === "reviewRecords") {
            await request(tx.objectStore("reviewEvents").add(file.reviewRecords!.find(x => x.id === entry.id)!));
          } else if (entry.collection === "puzzleSessions") {
            await request(tx.objectStore("puzzleSessions").add(file.puzzleSessions!.find(x => x.id === entry.id)!));
          } else if (entry.collection === "editionOpens") {
            await request(tx.objectStore("editionOpens").add(file.editionOpens!.find(x => x.id === entry.id)!));
          }
        }
        if (entries.some(entry => entry.collection === "reviewRecords" && entry.disposition === "addition")) {
          const reviews = (await request<ReviewRecord[]>(tx.objectStore("reviewEvents").getAll())).filter(x => x.profileId === file.profile.id);
          for (const head of replayReviewRecords(reviews, file.profile.id))
            await request(tx.objectStore("reviewSchedules").put(head));
        }
        return { entries };
      });
    } finally {
      release();
      if (this.importBarrier === barrier) this.importBarrier = undefined;
    }
  }

  async close(): Promise<void> {
    const connection = this.connection;
    this.connection = undefined;
    if (connection) (await connection).close();
  }
}
