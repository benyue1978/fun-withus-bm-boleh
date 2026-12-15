import { useEffect, useRef, useState } from "react";
import { openAttemptContext, type AttemptContext, type AttemptEffect, type AttemptState } from "../domain/puzzle-attempt";
import { SituationPuzzle } from "./SituationPuzzle";
import { reviewSessionStore, type ReviewSourceProjection } from "../learner/review-session";
import { rememberDevProjection } from "../learner/dev-projection-cache";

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
      const base = import.meta.env.BASE_URL;
      const paths = [
        base + "content/offline-example-v1.json",
        base + "content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json",
      ];
      const responses = await Promise.all(paths.map(path => fetch(path, { signal: controller.signal })));
      if (responses.some(response => !response.ok)) throw new Error("fixture-unavailable");
      const [projection, manifest] = await Promise.all(responses.map(response => response.json() as Promise<unknown>));
      const context = openAttemptContext(manifest, projection, "edition-01-puzzle", "edition-01-step-1");
      if (!context) throw new Error("fixture-mismatch");
      // Load the review bridge while online so a later route change can work
      // offline in this development session.
      await import("./DevDueReview");
      if (!controller.signal.aborted) {
        rememberDevProjection(projection);
        setManifest(manifest);
        setData({ context, projection });
      }
    };
    void load().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);
  if (!import.meta.env.DEV || failed) return (
    <section aria-label="Puzzle">
      <p role="alert">This puzzle is unavailable. Return to the route to continue.</p>
      <button type="button" onClick={() => onExit(null)}>Return to route</button>
    </section>
  );
  if (!data) return <p role="status">Loading puzzle…</p>;
  const context = step === 1 ? data.context
    : openAttemptContext(manifest, data.projection, "edition-01-puzzle", "edition-01-step-" + step);
  return <div ref={container}><SituationPuzzle context={context} projection={data.projection}
    createSubmission={() => ({
      id: "attempt-" + Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2, "0")).join(""),
      submittedAtUtc: new Date().toISOString(),
    })}
    onRecordAttempt={async effect => {
      if (effect.result.outcome === "accepted") {
        onPendingChange?.(true);
        try {
          await reviewSessionStore.schedulePrimary(data.projection as ReviewSourceProjection,
            "edition-01-puzzle", effect.snapshot.ref.stepId);
        } finally {
          const pending = reviewSessionStore.hasPending();
          setPendingReview(pending);
          onPendingChange?.(pending);
        }
      }
      records.current.set(effect.snapshot.id, effect);
    }}
    onFeedback={onFeedback} onRetry={onResume}
    onContinue={state => {
      if (step < 5) {
        setStep(step + 1);
        onResume();
      } else onContinue(state);
    }} onExit={state => { if (!pendingReview) onExit(state); }} /></div>;
}
