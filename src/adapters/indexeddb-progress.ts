import { ActionConflict, canonicalProgressValue, prepareAction } from "../domain/progress";
import { planProgressImport, validateProgressFile } from "../domain/progress-transfer";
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
interface Entry { id: string; fingerprint: string; action: LocalAction; recordKey: string }
interface Receipt { id: string; fingerprint: string }
const stores = ["pendingActions", "receipts", "attemptEvents", "savedTargets", "profiles"] as const;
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
        const req = indexedDB.open(this.options.databaseName ?? "bm-boleh-progress", 2);
        let blocked = false;
        req.onupgradeneeded = () => {
          for (const store of stores) {
            if (!req.result.objectStoreNames.contains(store)) {
              const objectStore = req.result.createObjectStore(store, { keyPath: "id" });
              if (store === "pendingActions") objectStore.createIndex("recordKey", "recordKey", { unique: true });
              if (store === "savedTargets") objectStore.createIndex("profileTarget", ["profileId", "targetId"], { unique: true });
            }
          }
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
    const record = prepared.action.kind === "record-attempt" ? prepared.action.attempt : prepared.action.savedTarget;
    const entry: Entry = { ...prepared, recordKey: JSON.stringify([prepared.action.kind === "unsave-target" ? "save-target" : prepared.action.kind, record.id]) };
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
    const record = entry.action.kind === "record-attempt" ? entry.action.attempt : entry.action.savedTarget;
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
          const domainStore = tx.objectStore(entry.action.kind === "record-attempt" ? "attemptEvents" : "savedTargets");
          const existing = await request<Attempt | SavedTarget | undefined>(domainStore.get(record.id));
          if (existing) same(entry.id, canonicalProgressValue(record), canonicalProgressValue(existing));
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
          const attempts = tx.objectStore("attemptEvents");
          const prior = await request<Attempt | undefined>(attempts.get(action.attempt.id));
          if (prior) same(action.attempt.id, canonicalProgressValue(action.attempt), canonicalProgressValue(prior));
          else await request(attempts.add(action.attempt));
        } else {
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
  saveTarget(action: Extract<LocalAction, { kind: "save-target" }>) { return this.write(action); }
  unsaveTarget(action: Extract<LocalAction, { kind: "unsave-target" }>) { return this.write(action); }

  async readAttempts(profileId: string): Promise<Attempt[]> {
    return this.transaction(["attemptEvents"], "readonly", async tx =>
      (await request<Attempt[]>(tx.objectStore("attemptEvents").getAll())).filter(x => x.profileId === profileId));
  }
  async readSavedTargets(profileId: string): Promise<SavedTarget[]> {
    return this.transaction(["savedTargets"], "readonly", async tx =>
      (await request<SavedTarget[]>(tx.objectStore("savedTargets").getAll())).filter(x => x.profileId === profileId));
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
      const pending = await request<Entry[]>(tx.objectStore("pendingActions").getAll());
      const journaled = pending.filter(x => x.action.profileId === profileId);
      const memoryOnly = [...this.memory.values()].filter(x => x.action.profileId === profileId && !journaled.some(p => p.id === x.id));
      const file = validateProgressFile({
        format: "bm-boleh-progress-export", formatVersion: "1.0.0", exportedAt, profile,
        attempts: attempts.filter(x => x.profileId === profileId).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
        savedTargets: saved.filter(x => x.profileId === profileId).sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
      });
      return { file, pending: { journaled: journaled.length, memoryOnly: memoryOnly.length } };
    });
  }

  private async transferPlan(tx: IDBTransaction, file: PortableProgressFile): Promise<TransferEntry[]> {
    const profile = await request<ProgressProfile | undefined>(tx.objectStore("profiles").get(file.profile.id));
    const attempts = await request<Attempt[]>(tx.objectStore("attemptEvents").getAll());
    const saved = await request<SavedTarget[]>(tx.objectStore("savedTargets").getAll());
    const pending = await request<Entry[]>(tx.objectStore("pendingActions").getAll());
    // Include session-only actions and actions whose journal transaction has
    // not completed. They reserve both record IDs and saved target identities.
    const local = [...this.memory.values(), ...[...this.staging.values()].map(x => x.entry)];
    return planProgressImport(file, profile, attempts, saved, [...pending, ...local].map(x => x.action));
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
          } else {
            await request(tx.objectStore("savedTargets").add(file.savedTargets.find(x => x.id === entry.id)!));
          }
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
