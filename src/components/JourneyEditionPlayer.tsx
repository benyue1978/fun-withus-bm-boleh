import { useEffect, useState } from "react";
import { initialAttempt, openAttemptContext, resumeAttempt, type AttemptState } from "../domain/puzzle-attempt";
import type { PuzzleSession } from "../domain/puzzle-progress";
import { loadDevPuzzleBundle } from "../learner/dev-projection-cache";
import { PuzzleSessionStore, puzzleProfileId } from "../learner/puzzle-session";
import { reviewSessionStore, type ReviewSourceProjection } from "../learner/review-session";
import { SituationPuzzle } from "./SituationPuzzle";
import { WordFormMeaning } from "./WordFormMeaning";

type Projection = { editions: { id: string; puzzleInstanceId: string }[];
  puzzles: { id: string; editionId: string; templateRef: { id: string }; steps: { id: string }[] }[] };

/** Selected-edition controller. All writes use the same pinned attempt and review stores. */
export function JourneyEditionPlayer({ editionId, onFeedback, onResume, onContinue, onExit, onPendingChange }: {
  editionId: string; onFeedback: () => void; onResume: () => void; onContinue: () => void;
  onExit: () => void; onPendingChange: (pending: boolean) => void;
}) {
  const [store] = useState(() => new PuzzleSessionStore());
  const [data, setData] = useState<{ projection: unknown; manifest: unknown; puzzleId: string; steps: string[]; template: string } | null>(null);
  const [session, setSession] = useState<PuzzleSession | null>(null);
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);
  const [revised, setRevised] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const pair = await loadDevPuzzleBundle();
      const p = pair.projection as Projection;
      const edition = p.editions.find(e => e.id === editionId);
      const puzzle = p.puzzles.find(x => x.id === edition?.puzzleInstanceId && x.editionId === editionId);
      if (!puzzle || puzzle.steps.length !== 5) throw new Error("Unavailable puzzle");
      const context = openAttemptContext(pair.manifest, pair.projection, puzzle.id, puzzle.steps[0].id);
      if (!context) throw new Error("Unbound puzzle");
      const progress = await store.load(context.ref);
      const index = progress.session ? puzzle.steps.findIndex(s => s.id === progress.session?.state.ref.stepId) : 0;
      if (index < 0 || (progress.session && resumeAttempt(openAttemptContext(pair.manifest, pair.projection,
        puzzle.id, puzzle.steps[index].id), progress.session.state).kind !== "resumed")) throw new Error("Invalid saved puzzle");
      const phase = progress.session?.state.phase === "exited" ? progress.session.state.exitedFrom : progress.session?.state.phase;
      if (progress.session && (phase === "accepted" || phase === "debrief-or-exit"))
        await reviewSessionStore.schedulePrimary(pair.projection as ReviewSourceProjection, puzzle.id,
          progress.session.state.ref.stepId, progress.session);
      if (cancelled) return;
      setSession(progress.session); setStep(index); setRevised(progress.previousVersion);
      setData({ ...pair, puzzleId: puzzle.id, steps: puzzle.steps.map(s => s.id), template: puzzle.templateRef.id });
    };
    void load().catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [editionId, store, reload]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (store.hasPending() || reviewSessionStore.hasPending()) { event.preventDefault(); event.returnValue = ""; }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [store]);
  const Component = data?.template === "situation-register.v1" ? SituationPuzzle
    : data?.template === "word-form-meaning.v1" ? WordFormMeaning : null;
  if (failed || (data && !Component)) return <section><h1>Content unavailable</h1>
    <p role="alert">This stop cannot be opened with the available content. Your earlier progress is preserved.</p>
    <button onClick={onExit}>Return to route</button></section>;
  if (!data || !Component) return <p role="status">Loading stop…</p>;
  if (revised) return <section><h1>New content version</h1><p role="status">Earlier progress is preserved for its original version.</p>
    <button onClick={() => setRevised(false)}>Start new version</button><button onClick={onExit}>Return to route</button></section>;
  const context = openAttemptContext(data.manifest, data.projection, data.puzzleId, data.steps[step]);
  const checkpoint = async (state: AttemptState, attempt: Parameters<PuzzleSessionStore["save"]>[1]) => {
    onPendingChange(true);
    try { await store.save(state, attempt); } finally { onPendingChange(store.hasPending() || reviewSessionStore.hasPending()); }
  };
  return <Component context={context} projection={data.projection} profileId={puzzleProfileId}
    savedAttempt={session?.state.ref.stepId === context?.ref.stepId ? session?.state : undefined}
    createSubmission={() => ({ id: "attempt-" + crypto.randomUUID(), submittedAtUtc: new Date().toISOString() })}
    onCheckpoint={checkpoint} onReload={() => { setData(null); setFailed(false); setSession(null); setStep(0); setReload(n => n + 1); }}
    onRecordAttempt={async effect => {
      if (effect.result.outcome === "accepted") {
        onPendingChange(true);
        try { await reviewSessionStore.schedulePrimary(data.projection as ReviewSourceProjection,
          data.puzzleId, effect.snapshot.ref.stepId, store.get(effect.snapshot.ref)); }
        finally { onPendingChange(store.hasPending() || reviewSessionStore.hasPending()); }
      }
    }}
    onFeedback={onFeedback} onRetry={onResume}
    onContinue={async () => {
      if (step === data.steps.length - 1) { onContinue(); return; }
      const next = openAttemptContext(data.manifest, data.projection, data.puzzleId, data.steps[step + 1]);
      if (!next) throw new Error("Next step unavailable");
      await checkpoint(initialAttempt(next), null);
      setSession(null); setStep(step + 1); onResume();
    }} onExit={onExit} />;
}
