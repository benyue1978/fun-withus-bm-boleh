import { IndexedDBProgressRepository } from "../adapters/indexeddb-progress";
import { deriveDailyJourney, type DailyJourney, type JourneyProjection } from "../domain/daily-journey";
import { reviewDueSnapshot } from "../domain/review-scheduling";
import { puzzleProfileId } from "./puzzle-session";
import { reviewSessionStore } from "./review-session";

/** The caller supplies a validated matching projection and evaluator manifest. */
export type JourneyBundleLoader = () => Promise<{ projection: unknown; manifest: unknown }>;
export interface JourneySource {
  storyTopics?: Record<string, string>;
  creditsBinding?: import("../components/SourceCredits").CreditsBinding;
  loadBundle: JourneyBundleLoader;
  /** Trusted build-authored descriptors supplied alongside the verified bundle. */
  wordChallenges?: readonly import("./word-challenge-binding").WordChallengeDescriptor[];
}

/** Read a verified projection and one local progress snapshot for route presentation. */
export async function loadJourneyOverview(loadBundle: JourneyBundleLoader): Promise<{ journey: DailyJourney; projection: JourneyProjection; nextDueAtUtc: string | null }> {
  const { projection } = await loadBundle();
  const repo = new IndexedDBProgressRepository();
  try {
    const { clock, heads } = await reviewSessionStore.load();
    const [attempts, sessions, opens] = await Promise.all([
      repo.readAttempts(puzzleProfileId), repo.readPuzzleSessions(puzzleProfileId), repo.readEditionOpens(puzzleProfileId),
    ]);
    const { due, nextDueAtUtc } = reviewDueSnapshot(heads.map(h => h.schedule), clock, puzzleProfileId);
    const pack = projection as JourneyProjection;
    return { projection: pack, nextDueAtUtc, journey: deriveDailyJourney(pack,
      { profileId: puzzleProfileId, attempts, sessions, opens, dueCount: due.length }, clock.nowUtc, clock.lastObservedNowUtc, "personal") };
  } finally { await repo.close(); }
}
