import { useEffect, useRef, useState } from "react";
import { initialAttempt, openAttemptContext, resumeAttempt, type AttemptContext, type AttemptEffect, type AttemptState } from "../domain/puzzle-attempt";
import { PuzzleSessionStore, puzzleProfileId } from "../learner/puzzle-session";
import type { PuzzleSession } from "../domain/puzzle-progress";
import { SituationPuzzle } from "./SituationPuzzle";
import { reviewSessionStore, type ReviewSourceProjection } from "../learner/review-session";
import { loadDevPuzzleBundle } from "../learner/dev-projection-cache";

type Props = {
  onFeedback: () => void;
  onResume: () => void;
  onContinue: (state: AttemptState) => void;
  onExit: (state: AttemptState | null) => void;
  onPendingChange?: (pending: boolean) => void;
};
type BoundData = { context: AttemptContext; projection: unknown };
type RecordEffect = Extract<AttemptEffect, { kind: "record-attempt" }>;

/**
 * Development-only bridge to the pre-existing synthetic conformance fixture.
 * The evaluator file is served by Vite from the repository in development.
 * Production callers must supply an accepted pack and matching evaluator.
 */
export function DevSituationPuzzle({ onFeedback, onResume, onContinue, onExit, onPendingChange }: Props) {
  const [data, setData] = useState<BoundData | null>(null);
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState(1);
  const [manifest, setManifest] = useState<unknown>(null);
  const [store] = useState(() => new PuzzleSessionStore());
  const [saved, setSaved] = useState<PuzzleSession | null>(null);
  const [newVersion, setNewVersion] = useState(false);
  const [reload, setReload] = useState(0);
  const [pendingReview, setPendingReview] = useState(false);
  const records = useRef(new Map<string, RecordEffect>());
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (data) container.current?.querySelector<HTMLElement>("h1")?.focus();
  }, [data]);
  useEffect(() => {
    if (!pendingReview) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pendingReview]);
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const controller = new AbortController();
    const load = async () => {
      const { projection, manifest } = await loadDevPuzzleBundle(controller.signal);
      const context = openAttemptContext(manifest, projection, "edition-01-puzzle", "edition-01-step-1");
      if (!context) throw new Error("fixture-mismatch");
      const progress = await store.load(context.ref);
      const savedStep = progress.session?.state.ref.stepId;
      const match = savedStep && /^edition-01-step-([1-5])$/.exec(savedStep);
      if (progress.session && !match) throw new Error("saved-step-unavailable");
      if (progress.session) {
        const savedContext = openAttemptContext(manifest, projection, "edition-01-puzzle", progress.session.state.ref.stepId);
        if (resumeAttempt(savedContext, progress.session.state).kind !== "resumed") throw new Error("saved-content-unavailable");
      }
      // Load the review bridge while online so later navigation works offline.
      await import("./DevDueReview");
      const savedPhase = progress.session?.state.phase === "exited"
        ? progress.session.state.exitedFrom : progress.session?.state.phase;
      if (progress.session && (savedPhase === "accepted" || savedPhase === "debrief-or-exit")) {
        // Recover a checkpoint committed before its review schedule was confirmed.
        await reviewSessionStore.schedulePrimary(projection as ReviewSourceProjection,
          "edition-01-puzzle", progress.session.state.ref.stepId, progress.session);
      }
      if (!controller.signal.aborted) {
        setSaved(progress.session);
        setNewVersion(progress.previousVersion);
        if (match) setStep(Number(match[1]));
        setManifest(manifest);
        setData({ context, projection });
      }
    };
    void load().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [store, reload]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (store.hasPending()) { event.preventDefault(); event.returnValue = ""; }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [store]);
  if (!import.meta.env.DEV || failed) return (
    <section aria-label="Puzzle">
      <p role="alert">This puzzle is unavailable. Return to the route to continue.</p>
      <button type="button" onClick={() => onExit(null)}>Return to route</button>
    </section>
  );
  if (!data) return <p role="status">Loading puzzle…</p>;
  if (newVersion) return <section><h1>Earlier progress is unavailable</h1>
    <p role="status">Your saved puzzle uses a different content version. It has been kept on this device.</p>
    <button type="button" onClick={() => setNewVersion(false)}>Start the new version</button>
    <button type="button" onClick={() => onExit(null)}>Back to today</button></section>;
  const context = step === 1 ? data.context
    : openAttemptContext(manifest, data.projection, "edition-01-puzzle", "edition-01-step-" + step);
  return <div ref={container}><SituationPuzzle context={context} projection={data.projection}
    profileId={puzzleProfileId}
    savedAttempt={saved && saved.state.ref.stepId === context?.ref.stepId ? saved.state : undefined}
    onReload={() => { setData(null); setFailed(false); setSaved(null); setStep(1); setReload(n => n + 1); }}
    onCheckpoint={async (state, attempt) => {
      onPendingChange?.(true);
      try { await store.save(state, attempt); }
      finally { onPendingChange?.(store.hasPending()); }
      // The mounted component owns its current state. Refresh the saved snapshot
      // only when the step changes or the bridge is remounted.
    }}
    createSubmission={() => ({
      id: "attempt-" + Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, "0")).join(""),
      submittedAtUtc: new Date().toISOString(),
    })}
    onRecordAttempt={async effect => {
      if (effect.result.outcome === "accepted") {
        onPendingChange?.(true);
        try {
          await reviewSessionStore.schedulePrimary(data.projection as ReviewSourceProjection,
            "edition-01-puzzle", effect.snapshot.ref.stepId, store.get(effect.snapshot.ref));
        } finally {
          const pending = reviewSessionStore.hasPending();
          setPendingReview(pending);
          onPendingChange?.(pending);
        }
      }
      records.current.set(effect.snapshot.id, effect);
    }}
    onFeedback={onFeedback} onRetry={onResume}
    onContinue={async state => {
      if (step < 5) {
        const nextContext = openAttemptContext(manifest, data.projection, "edition-01-puzzle", "edition-01-step-" + (step + 1));
        if (!nextContext) throw new Error("The next step is unavailable.");
        onPendingChange?.(true);
        try { await store.save(initialAttempt(nextContext), null); }
        finally { onPendingChange?.(store.hasPending()); }
        setStep(step + 1);
        onResume();
      } else onContinue(state);
    }} onExit={state => { if (!pendingReview) onExit(state); }} /></div>;
}
