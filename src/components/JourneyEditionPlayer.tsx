import { DialoguePractice } from "./DialoguePractice";
import { useEffect, useRef, useState } from "react";
import { initialAttempt, openAttemptContext, resumeAttempt, type AttemptEffect, type AttemptState } from "../domain/runtime-puzzle-attempt";
import type { PuzzleSession } from "../domain/puzzle-progress";
import type { JourneyBundleLoader } from "../learner/journey-overview";
import { researchFact } from "../learner/research-instrumentation";
import { PuzzleSessionStore, puzzleProfileId } from "../learner/puzzle-session";
import { reviewSessionStore, type ReviewSourceProjection } from "../learner/review-session";
import { SituationPuzzle } from "./RuntimeSituationPuzzle";
import { LessonWarmup, resolveLessonWarmup } from "./LessonWarmup";
import { WordFormMeaning } from "./RuntimeWordFormMeaning";
import { SentenceOrderingPuzzle } from "./RuntimeSentenceOrderingPuzzle";
import { ContextExpressionPuzzle } from "./RuntimeContextExpressionPuzzle";

type Projection = { schemaVersion?: string; editions: { id: string; puzzleInstanceId: string; editionType?: string; releaseLocalDate: string }[];
  puzzles: { id: string; editionId: string; templateRef: { id: string }; steps: { id: string }[] }[] };

/** Selected-edition controller. All writes use the same pinned attempt and review stores. */
export function JourneyEditionPlayer({ editionId, loadBundle, onFeedback, onResume, onContinue, onExit, onPendingChange }: {
  editionId: string; loadBundle: JourneyBundleLoader; onFeedback: () => void; onResume: () => void; onContinue: () => void;
  onExit: () => void; onPendingChange: (pending: boolean) => void;
}) {
  const lastHint = useRef("");
  const entered = useRef(false);
  const [store] = useState(() => new PuzzleSessionStore());
  const [data, setData] = useState<{ projection: unknown; manifest: unknown; puzzleId: string; steps: string[]; template: string; synthesis: boolean } | null>(null);
  const [session, setSession] = useState<PuzzleSession | null>(null);
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);
  const [revised, setRevised] = useState(false);
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const pair = await loadBundle();
      const p = pair.projection as Projection;
      const edition = p.editions.find(e => e.id === editionId);
      if (edition?.editionType === "synthesis") {
        const candidate = p.puzzles.find(x => x.id === edition.puzzleInstanceId && x.editionId === editionId);
        const prior = new Set(p.editions.filter(e => e.editionType === "daily" && e.releaseLocalDate < edition.releaseLocalDate)
          .flatMap(e => p.puzzles.filter(x => x.id === e.puzzleInstanceId && x.editionId === e.id)
            .flatMap(x => x.steps.map(s => (s as { id: string; targetId?: string }).targetId))));
        if (!candidate || candidate.steps.length < 2 || candidate.steps.some(s =>
          !prior.has((s as { id: string; targetId?: string }).targetId))) throw new Error("Unbound synthesis targets");
      }
      const puzzle = p.puzzles.find(x => x.id === edition?.puzzleInstanceId && x.editionId === editionId);
      if (!puzzle || !(p.schemaVersion === "1.3.0" ? puzzle.steps.length >= 7 && puzzle.steps.length <= 9 : (p.schemaVersion === undefined || p.schemaVersion === "1.2.0") && puzzle.steps.length === 5)) throw new Error("Unavailable puzzle");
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
      setData({ ...pair, puzzleId: puzzle.id, steps: puzzle.steps.map(s => s.id), template: puzzle.templateRef.id, synthesis: edition?.editionType === "synthesis" });
    };
    void load().catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [editionId, loadBundle, store, reload]);
  useEffect(() => {
    if (data && !failed && !revised && !entered.current) {
      entered.current = true;
      researchFact({ type: "edition-start", editionId });
    }
  }, [data, failed, revised, editionId]);
  const complete = () => {
    onContinue();
  };
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (store.hasPending() || reviewSessionStore.hasPending()) { event.preventDefault(); event.returnValue = ""; }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [store]);
  const ordering = data?.template === "sentence-ordering.v1";
  const Component = data?.template === "situation-register.v1" ? SituationPuzzle
    : data?.template === "word-form-meaning.v1" ? WordFormMeaning
    : data?.template === "context-expression-matching.v1" ? ContextExpressionPuzzle : null;
  if (failed || (data && !Component && !ordering)) return <section><h1>Content unavailable</h1>
    <p role="alert">This stop cannot be opened with the available content. Your earlier progress is preserved.</p>
    <button onClick={onExit}>Return to route</button></section>;
  if (!data || (!Component && !ordering)) return <p role="status">Loading stop…</p>;
  if (revised) return <section><h1>New content version</h1><p role="status">Earlier progress is preserved for its original version.</p>
    <button onClick={() => setRevised(false)}>Start new version</button><button onClick={onExit}>Return to route</button></section>;
  const context = openAttemptContext(data.manifest, data.projection, data.puzzleId, data.steps[step]);
  const checkpoint = async (state: AttemptState, attempt: Parameters<PuzzleSessionStore["save"]>[1]) => {
    onPendingChange(true);
    try {
      await store.save(state, attempt);
      if ((state.phase === "hint-1-shown" || state.phase === "hint-2-shown") && state.hintLevel) {
        const key = state.ref.stepId + ":" + state.hintLevel;
        if (lastHint.current !== key) {
          researchFact({ type: "hint", stepId: state.ref.stepId, hintLevel: state.hintLevel });
          lastHint.current = key;
        }
      }
    } finally { onPendingChange(store.hasPending() || reviewSessionStore.hasPending()); }
  };
  const schedule = async (effect: Extract<AttemptEffect, { kind: "record-attempt" }>) => {
    if (effect.result.outcome !== "accepted") return;
    onPendingChange(true);
    try { await reviewSessionStore.schedulePrimary(data.projection as ReviewSourceProjection,
      data.puzzleId, effect.snapshot.ref.stepId, store.get(effect.snapshot.ref)); }
    finally { onPendingChange(store.hasPending() || reviewSessionStore.hasPending()); }
  };
  // A saved session resumes directly, including a first-step hint or draft.
  const warmup = step === 0 && !session ? resolveLessonWarmup(data.projection, context, editionId) : null;
  if (ordering) return <><LessonWarmup value={warmup} onReturn={onExit} /><DialoguePractice editionId={editionId} checksum={context?.ref?.pack?.checksum ?? ""} />{data.synthesis && <p className="eyebrow">Synthesis · Practise earlier targets</p>}<SentenceOrderingPuzzle context={context} projection={data.projection}
    savedAttempt={session?.state.ref.stepId === context?.ref.stepId ? session?.state : undefined}
    createSubmission={() => ({ id: "attempt-" + crypto.randomUUID(), submittedAtUtc: new Date().toISOString() })}
    onCheckpoint={async (state, effect) => {
      type OrderData = { puzzles: { id: string; prompt: string; steps: { id: string; prompt: string;
        interaction: { items: { text: string }[] }; feedbackMessages: { id: string; text: string }[] }[] }[] };
      let attempt: Parameters<PuzzleSessionStore["save"]>[1] = null;
      if (effect) {
        const puzzle = (data.projection as OrderData).puzzles.find(p => p.id === data.puzzleId);
        const current = puzzle?.steps.find(s => s.id === state.ref.stepId);
        const feedback = current?.feedbackMessages.find(f => f.id === effect.result.feedbackRefId);
        if (!puzzle || !current || !feedback) throw new Error("Feedback unavailable");
        attempt = { id: effect.snapshot.id, profileId: puzzleProfileId, stepId: state.ref.stepId,
          contentVersionId: state.ref.pack.contentVersionId, answerVariantId: effect.answerVariantId,
          outcome: effect.result.outcome === "accepted" ? "correct" : "incorrect", answeredAt: effect.snapshot.submittedAtUtc,
          snapshot: { prompt: puzzle.prompt + "\n" + current.prompt, options: current.interaction.items.map(i => i.text), feedback: feedback.text } };
      }
      await checkpoint(state, attempt);
      if (effect) await schedule(effect);
      // The renderer's continuation is synchronous. Confirm the next checkpoint
      // before allowing it to navigate, so a failed write can be retried in place.
      if (state.phase === "debrief-or-exit" && step < data.steps.length - 1) {
        const next = openAttemptContext(data.manifest, data.projection, data.puzzleId, data.steps[step + 1]);
        if (!next) throw new Error("Next step unavailable");
        await checkpoint(initialAttempt(next), null);
      }
    }}
    onContinue={() => {
      if (step === data.steps.length - 1) complete();
      else { setSession(null); setStep(step + 1); onResume(); }
    }} onExit={onExit} /></>;
  if (!Component) return null;
  return <><LessonWarmup value={warmup} onReturn={onExit} /><DialoguePractice editionId={editionId} checksum={context?.ref?.pack?.checksum ?? ""} />{data.synthesis && <p className="eyebrow">Synthesis · Practise earlier targets</p>}<Component context={context} projection={data.projection} profileId={puzzleProfileId}
    savedAttempt={session?.state.ref.stepId === context?.ref.stepId ? session?.state : undefined}
    createSubmission={() => ({ id: "attempt-" + crypto.randomUUID(), submittedAtUtc: new Date().toISOString() })}
    onCheckpoint={checkpoint} onReload={() => { setData(null); setFailed(false); setSession(null); setStep(0); setReload(n => n + 1); }}
    onRecordAttempt={schedule}
    onFeedback={onFeedback} onRetry={onResume}
    onContinue={async () => {
      if (step === data.steps.length - 1) { complete(); return; }
      const next = openAttemptContext(data.manifest, data.projection, data.puzzleId, data.steps[step + 1]);
      if (!next) throw new Error("Next step unavailable");
      await checkpoint(initialAttempt(next), null);
      setSession(null); setStep(step + 1); onResume();
    }} onExit={onExit} /></>;
}
