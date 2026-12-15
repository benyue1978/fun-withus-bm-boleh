import { useCallback, useEffect, useState } from "react";
import { IndexedDBProgressRepository } from "../adapters/indexeddb-progress";
import { loadDevPuzzleBundle } from "../learner/dev-projection-cache";
import { EditionOpenStore } from "../learner/edition-open";
import type { EditionOpen } from "../domain/edition-progress";
import { SparkReading } from "./SparkReading";

type DevData = { projection: unknown; editionId: string; targetId: string; versionId: string; highlightId: string; sparkId: string; packChecksum: string };
type Projection = {
  contentVersionRef: { id: string; checksum: string };
  editions: { id: string; puzzleInstanceId: string; sparkId: string }[];
  puzzles: { id: string; steps: { targetId: string }[] }[];
  sparks: { id: string; highlightRefIds: string[] }[];
  highlightRefs: { id: string; sparkId: string; targetId: string }[];
};

async function loadDevSpark(signal?: AbortSignal): Promise<DevData> {
  if (!import.meta.env.DEV) throw new Error("Development bridge unavailable");
  const bundle = await loadDevPuzzleBundle(signal);
  const projection = bundle.projection as Projection;
  const edition = projection.editions.find(e => e.id === "edition-01");
  const puzzle = projection.puzzles.find(p => p.id === edition?.puzzleInstanceId);
  const spark = projection.sparks.find(s => s.id === edition?.sparkId);
  const ref = projection.highlightRefs.find(r => r.sparkId === spark?.id && spark.highlightRefIds.includes(r.id)
    && puzzle?.steps.some(step => step.targetId === r.targetId));
  if (!edition || !spark || !ref || !projection.contentVersionRef?.id) throw new Error("Linked target unavailable");
  return { projection, editionId: edition.id, targetId: ref.targetId, versionId: projection.contentVersionRef.id,
    highlightId: ref.id, sparkId: spark.id, packChecksum: projection.contentVersionRef.checksum };
}

/** Restore only an acknowledged journal entry for this exact linked development story. */
export async function hasRecoverableDevSpark(): Promise<boolean> {
  const repository = new IndexedDBProgressRepository();
  try {
    const data = await loadDevSpark();
    const pending = await repository.recoverPendingActions();
    return pending.some(action => (action.kind === "record-edition-open" && action.profileId === "local-profile"
      && action.editionOpen.editionId === data.editionId && action.editionOpen.sparkId === data.sparkId
      && action.editionOpen.contentVersionId === data.versionId && action.editionOpen.packChecksum === data.packChecksum)
      || ((action.kind === "save-target" || action.kind === "unsave-target")
      && action.profileId === "local-profile" && action.savedTarget.targetId === data.targetId
      && action.savedTarget.contentVersionId === data.versionId && action.savedTarget.contextRef === data.highlightId));
  } catch {
    return false;
  } finally {
    await repository.close();
  }
}

/** Development-only bridge to the existing synthetic projection. */
export function DevSparkReading({ onFinish, onExit, onPendingChange }: { onFinish: () => void; onExit: () => void; onPendingChange: (pending: boolean) => void }) {
  const [repository] = useState(() => new IndexedDBProgressRepository());
  const [openStore] = useState(() => new EditionOpenStore(repository));
  const onOpened = useCallback((reference: Pick<EditionOpen, "editionId" | "sparkId" | "contentVersionId" | "packChecksum">) =>
    openStore.open(reference), [openStore]);
  const [data, setData] = useState<DevData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void loadDevSpark(controller.signal).then(value => {
      if (!controller.signal.aborted) setData(value);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => { controller.abort(); void repository.close(); };
  }, [repository]);
  if (failed) return <section><h1>Spark unavailable</h1><p role="alert">The linked story could not be loaded.</p>
    <button type="button" onClick={onExit}>Back to today</button></section>;
  if (!data) return <p role="status">Loading Spark…</p>;
  return <SparkReading projection={data.projection} editionId={data.editionId} targetId={data.targetId}
    profileId="local-profile" repository={repository}
    createId={() => crypto.randomUUID()} nowUtc={() => new Date().toISOString()}
    onFinish={onFinish} onExit={onExit} onPendingChange={onPendingChange} onOpened={onOpened} />;
}
