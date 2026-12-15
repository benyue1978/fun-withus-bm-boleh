import { IndexedDBProgressRepository } from "../adapters/indexeddb-progress";
import { EditionOpenPending, editionOpenId, validateEditionOpen, type EditionOpen } from "../domain/edition-progress";
import { ActionConflict, type LocalAction } from "../domain/progress";
import { puzzleProfileId } from "./puzzle-session";

type OpenAction = Extract<LocalAction, { kind: "record-edition-open" }>;
type Reference = Pick<EditionOpen, "editionId" | "sparkId" | "contentVersionId" | "packChecksum">;

/** Keeps the first verified story open and retries the same journal action. */
export class EditionOpenStore {
  private pending = new Map<string, OpenAction>();
  constructor(private readonly repo = new IndexedDBProgressRepository(),
    private readonly now = () => new Date().toISOString(),
    private readonly createId = () => "edition-write-" + crypto.randomUUID()) {}

  async open(ref: Reference): Promise<void> {
    const id = editionOpenId(puzzleProfileId, ref.contentVersionId, ref.packChecksum, ref.editionId, ref.sparkId);
    let action = this.pending.get(id);
    if (!action) {
      if ((await this.repo.readEditionOpens(puzzleProfileId)).some(x => x.id === id)) return;
      const instant = this.now();
      if (!await this.repo.readProfile(puzzleProfileId)) {
        try {
          await this.repo.initializeProfile({ id: puzzleProfileId, reviewTimezone: "Asia/Kuala_Lumpur",
            createdAt: instant, lastObservedNowUtc: instant });
        } catch (error) {
          if (!await this.repo.readProfile(puzzleProfileId)) throw error;
        }
      }
      const editionOpen = validateEditionOpen({ id, profileId: puzzleProfileId, ...ref, openedAtUtc: instant });
      action = { id: this.createId(), profileId: puzzleProfileId, occurredAt: instant, kind: "record-edition-open", editionOpen };
      this.pending.set(id, action);
    }
    try {
      const outcome = await this.repo.recordEditionOpen(action);
      if (outcome.kind !== "persisted") throw new EditionOpenPending(outcome.kind === "journaled-pending" ? "journaled" : "memory-only");
      this.pending.delete(id);
    } catch (error) {
      if (error instanceof ActionConflict) {
        // A second tab may have recorded the same first open with a different time.
        const pending = await this.repo.recoverPendingActions();
        for (const other of pending) {
          if (other.kind === "record-edition-open" && other.editionOpen.id === id && other.id !== action.id)
            await this.repo.retryAction(other.id);
        }
        if ((await this.repo.readEditionOpens(puzzleProfileId)).some(x => x.id === id)) {
          this.pending.delete(id);
          return;
        }
        this.pending.delete(id);
      }
      throw error;
    }
  }
}
