import { IndexedDBProgressRepository } from "../adapters/indexeddb-progress";
import { deriveDailyJourney, type DailyJourney, type JourneyProjection } from "../domain/daily-journey";
import { listDueReviews } from "../domain/review-scheduling";
import { loadDevPuzzleBundle } from "./dev-projection-cache";
import { puzzleProfileId } from "./puzzle-session";
import { reviewSessionStore } from "./review-session";

/** Read a verified projection and one local progress snapshot for route presentation. */
export async function loadJourneyOverview(): Promise<{ journey: DailyJourney; projection: JourneyProjection }> {
  if (!import.meta.env.DEV) throw new Error("No accepted journey pack is connected.");
  const { projection } = await loadDevPuzzleBundle();
  const repo = new IndexedDBProgressRepository();
  try {
    const { clock, heads } = await reviewSessionStore.load();
    const [attempts, sessions, opens] = await Promise.all([
      repo.readAttempts(puzzleProfileId), repo.readPuzzleSessions(puzzleProfileId), repo.readEditionOpens(puzzleProfileId),
    ]);
    const dueCount = listDueReviews(heads.map(h => h.schedule), clock, puzzleProfileId).length;
    const pack = projection as JourneyProjection;
    return { projection: pack, journey: deriveDailyJourney(pack,
      { profileId: puzzleProfileId, attempts, sessions, opens, dueCount }, clock.nowUtc, clock.lastObservedNowUtc) };
  } finally { await repo.close(); }
}
