import { useCallback, useEffect, useState } from "react";
import { IndexedDBProgressRepository } from "../adapters/indexeddb-progress";
import { EditionOpenStore } from "../learner/edition-open";
import { loadJourneyOverview, type JourneyBundleLoader } from "../learner/journey-overview";
import type { EditionOpen } from "../domain/edition-progress";
import { localResearch } from "../adapters/local-research";
import { researchFact } from "../learner/research-instrumentation";
import { studyPlanCurrent } from "../learner/research-study";
import { SparkReading } from "./SparkReading";

type Projection = { contentVersionRef: { id: string; checksum: string }; editions: { id: string; puzzleInstanceId: string; sparkId: string }[];
  puzzles: { id: string; editionId: string; steps: { targetId: string }[] }[];
  sparks: { id: string; editionId: string; highlightRefIds: string[] }[]; highlightRefs: { id: string; targetId: string; sparkId: string }[] };

/** Connect the selected edition's linked story to the verified opening store. */
export function JourneyEditionSpark({ editionId, targetId, expectedVersion, expectedChecksum, loadBundle, onExit, onPendingChange }: {
  editionId: string; targetId?: string; expectedVersion?: string | null; expectedChecksum?: string | null; loadBundle: JourneyBundleLoader; onExit: () => void; onPendingChange: (pending: boolean) => void;
}) {
  const [repo] = useState(() => new IndexedDBProgressRepository());
  const [store] = useState(() => new EditionOpenStore(repo));
  const [data, setData] = useState<{ projection: unknown; targetId: string } | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void loadBundle().then(({ projection }) => {
      const p = projection as Projection;
      if ((expectedVersion && p.contentVersionRef.id !== expectedVersion)
        || (expectedChecksum && p.contentVersionRef.checksum !== expectedChecksum)) throw new Error("Story version changed");
      const edition = p.editions.find(e => e.id === editionId);
      const puzzles = p.puzzles.filter(x => x.id === edition?.puzzleInstanceId && x.editionId === editionId);
      const spark = p.sparks.find(x => x.id === edition?.sparkId && x.editionId === editionId);
      const ref = p.highlightRefs.find(r => (!targetId || r.targetId === targetId) && r.sparkId === spark?.id && spark?.highlightRefIds.includes(r.id)
        && puzzles.length === 1);
      if (!ref) throw new Error("Missing story");
      if (!cancelled) setData({ projection, targetId: ref.targetId });
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; void repo.close(); };
  }, [editionId, targetId, expectedVersion, expectedChecksum, loadBundle, repo]);
  const opened = useCallback(async (ref: Pick<EditionOpen, "editionId" | "sparkId" | "contentVersionId" | "packChecksum">) => {
    await store.open(ref);
    if (!studyPlanCurrent()) return;
    const epoch = localResearch.captureEpoch();
    if (!epoch) return;
    // Research must never hold the reading controls open.
    void (async () => {
      try {
        const { journey } = await loadJourneyOverview(loadBundle);
        if (journey.stops.some(s => s.id === ref.editionId && s.status === "complete"))
          researchFact({ type: "edition-complete", editionId: ref.editionId }, epoch);
      } catch { /* Research must not block reading. */ }
      researchFact({ type: "spark-open", editionId: ref.editionId }, epoch);
    })();
  }, [store, loadBundle]);
  if (failed) return <section><h1>Story unavailable</h1><p role="alert">The linked story could not be loaded.</p>
    <button onClick={onExit}>Return to route</button></section>;
  if (!data) return <p role="status">Loading story…</p>;
  return <SparkReading projection={data.projection} editionId={editionId} targetId={data.targetId}
    profileId="local-profile" repository={repo} createId={() => crypto.randomUUID()} nowUtc={() => new Date().toISOString()}
    onOpened={opened} onSaved={target => researchFact({ type: "save", targetId: target })} onPendingChange={onPendingChange} onFinish={onExit} onExit={onExit} />;
}
