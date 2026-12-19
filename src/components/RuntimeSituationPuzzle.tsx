import { LessonHint } from "./LessonHint";
import { RuntimeFeedback } from "./RuntimeFeedback";
import { LessonBackButton } from "./LessonBackButton";
import type { ReactNode } from "react";
import { PuzzleScene } from "./PuzzleScene";
import type { Attempt } from "../domain/progress";
import { resolveLessonSupport } from "../learner/lesson-support";
import { useEffect, useId, useRef, useState } from "react";
import {
  initialAttempt, resumeAttempt, transitionAttempt,
  type AttemptContext, type AttemptEffect, type AttemptState,
} from "../domain/runtime-puzzle-attempt";
import "./SituationPuzzle.css";

type RecordEffect = Extract<AttemptEffect, { kind: "record-attempt" }>;
export type SituationPuzzleProps = {
  leadingContent?: ReactNode;
  /** Bound with openAttemptContext after validation of the matching source pack. */
  context: AttemptContext | null;
  /** The matching, validated learner projection. */
  projection: unknown;
  savedAttempt?: unknown;
  createSubmission: () => { id: string; submittedAtUtc: string };
  /** Resolve after the caller accepts the attempt. Reject to keep the input available. */
  onRecordAttempt: (effect: RecordEffect) => void | Promise<void>;
  /** Persist a pinned checkpoint and any submission before displaying the transition. */
  profileId?: string;
  onCheckpoint?: (state: AttemptState, attempt: Attempt | null) => void | Promise<void>;
  onReload?: () => void;
  onFeedback?: () => void;
  onRetry?: () => void;
  onContinue: (state: AttemptState) => void | Promise<void>;
  onExit: (state: AttemptState | null) => void;
};

type Message = { id: string; text: string; locale: string };
type View = {
  situation: string; question: string; locale: string; authoringLocale: string;
  step: number; total: number; options: { id: string; label: string }[];
  hints: Message[]; feedback: Message[];
};
const record = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const text = (x: unknown): x is string => typeof x === "string" && x.trim().length > 0;

/** Presentation contract for the shared attempt model. Persistence and navigation
 * remain caller-owned; the engine determines which transitions are valid. */
export function situationPresentation(state: AttemptState) {
  const phase = state.phase;
  const feedback = phase === "accepted" || phase === "rejected" || phase === "unmatched" || phase === "debrief-or-exit";
  return {
    feedback,
    editable: phase === "step-ready" || phase === "input-in-progress" || phase === "hint-1-shown" || phase === "hint-2-shown",
    outcome: phase === "accepted" || phase === "debrief-or-exit" ? "accepted" as const
      : phase === "rejected" ? "rejected" as const : phase === "unmatched" ? "unmatched" as const : null,
    hintsShown: state.hintLevel,
    canRevealHint: state.hintLevel < 2 && !feedback && phase !== "unavailable" && phase !== "exited",
  };
}

/** Only allow learner fields from the same bound snapshot into the view. */
export function situationView(context: AttemptContext | null, projection: unknown): View | null {
  if (!context || context.ref.template.id !== "situation-register.v1" || context.ref.template.version !== 1
    || context.interactionKind !== "situation-register-choice" || !record(projection)
    || projection.schemaVersion !== context.ref.pack.schemaVersion
    || projection.packId !== context.ref.pack.packId || projection.packVersion !== context.ref.pack.packVersion
    || !record(projection.contentVersionRef) || projection.contentVersionRef.id !== context.ref.pack.contentVersionId
    || projection.contentVersionRef.checksum !== context.ref.pack.checksum || !Array.isArray(projection.puzzles)) return null;
  const puzzle = projection.puzzles.find(p => record(p) && p.id === context.ref.puzzle.id) as unknown;
  if (!record(puzzle) || !record(puzzle.contentVersionRef) || puzzle.contentVersionRef.id !== context.ref.puzzle.contentVersionId
    || puzzle.contentVersionRef.checksum !== context.ref.puzzle.checksum || !record(puzzle.templateRef)
    || puzzle.templateRef.id !== context.ref.template.id || puzzle.templateRef.version !== context.ref.template.version
    || !text(puzzle.prompt) || !text(puzzle.learningLocale) || !text(puzzle.authoringLocale)
    || !Array.isArray(puzzle.steps)) return null;
  const step = puzzle.steps.find(s => record(s) && s.id === context.ref.stepId) as unknown;
  if (!record(step) || !text(step.prompt) || !Number.isSafeInteger(step.sequence) || !record(step.interaction)
    || step.interaction.kind !== "situation-register-choice" || !Array.isArray(step.interaction.options)
    || step.interaction.options.length < 2 || step.interaction.options.length > 6
    || !step.interaction.options.every(o => record(o) && text(o.id) && text(o.label))
    || new Set(step.interaction.options.map(o => o.id)).size !== step.interaction.options.length) return null;
  const messages = (items: unknown): items is Message[] => Array.isArray(items) && items.every(
    m => record(m) && text(m.id) && text(m.text) && m.locale === puzzle.learningLocale,
  );
  if (!messages(step.hints) || step.hints.length !== 2 || !step.hints.every(
    (h, i) => "level" in h && h.level === i + 1,
  ) || !messages(step.feedbackMessages)
    || new Set(step.feedbackMessages.map(m => m.id)).size !== step.feedbackMessages.length) return null;
  return {
    situation: puzzle.prompt, question: step.prompt, locale: puzzle.learningLocale,
    authoringLocale: puzzle.authoringLocale, step: step.sequence as number, total: puzzle.steps.length,
    options: step.interaction.options.map(o => ({ id: o.id, label: o.label })),
    hints: step.hints.map(({ id, text: copy, locale }) => ({ id, text: copy, locale })),
    feedback: step.feedbackMessages.map(({ id, text: copy, locale }) => ({ id, text: copy, locale })),
  };
}

/** Remount when the pinned reference changes. The parent owns navigation and durable writes. */
export function SituationPuzzle(props: SituationPuzzleProps) {
  const key = props.context ? JSON.stringify(props.context.ref) : "unavailable";
  return <SituationPuzzleSession key={key} {...props} />;
}

function SituationPuzzleSession(props: SituationPuzzleProps) {
  const { context } = props;
  const view = situationView(context, props.projection);
  const [state, setState] = useState<AttemptState | null>(() => {
    if (!context || !view) return null;
    if (props.savedAttempt === undefined) return initialAttempt(context);
    const resumed = resumeAttempt(context, props.savedAttempt);
    return resumed.kind === "resumed" ? resumed.state : null;
  });
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [retryingSubmission, setRetryingSubmission] = useState(false);
  const [failedCheckpoint, setFailedCheckpoint] = useState(false);
  const [failedContinuation, setFailedContinuation] = useState(false);
  const [optimisticOption, setOptimisticOption] = useState<string | null>(null);
  const checkpointRetry = useRef<{ state: AttemptState; done?: () => void } | null>(null);
  const submitting = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const submission = useRef<ReturnType<SituationPuzzleProps["createSubmission"]> | null>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const firstChoice = useRef<HTMLInputElement>(null);
  const id = useId();
  const focusFeedback = () => requestAnimationFrame(() => feedbackHeading.current?.focus());
  const focusInput = () => requestAnimationFrame(() => firstChoice.current?.focus());

  if (!context || !view || !state) return (
    <section className="situation-puzzle" aria-label="Puzzle">
      <p role="alert">This puzzle is unavailable. Return to the route to continue.</p>
      <LessonBackButton onClick={() => props.onExit(null)} />
    </section>
  );
  const feedback = view.feedback.find(m => m.id === state.feedbackRefId);
  const scaffold = resolveLessonSupport(context.ref.pack)?.scaffold(context.ref.puzzle.id, context.ref.stepId);
  const presentation = situationPresentation(state);
  const showingFeedback = presentation.feedback;
  const selected = optimisticOption ?? (record(state.draft) && state.draft.kind === "situation-register-choice" ? state.draft.optionId : null);
  const selectedLabel = view.options.find(option => option.id === selected)?.label;
  // Only attach a gloss when the selected response is itself a form of this step's target.
  const projection = props.projection;
  const puzzle = record(projection) && Array.isArray(projection.puzzles)
    ? projection.puzzles.find(p => record(p) && p.id === context.ref.puzzle.id) : null;
  const sourceStep = record(puzzle) && Array.isArray(puzzle.steps)
    ? puzzle.steps.find(s => record(s) && s.id === context.ref.stepId) : null;
  const targets = record(projection) && Array.isArray(projection.targets) && record(sourceStep)
    ? projection.targets.filter(t => record(t) && t.id === sourceStep.targetId) : [];
  const target = targets.length === 1 && record(targets[0]) ? targets[0] : null;
  const matchesForm = selectedLabel && target && Array.isArray(target.forms)
    && target.forms.some(form => text(form) && form.trim().toLowerCase() === selectedLabel.trim().toLowerCase());
  const gloss = matchesForm && Array.isArray(target?.glosses)
    ? target.glosses.find(g => record(g) && g.locale === "en" && text(g.text)) : null;
  const example = matchesForm && selectedLabel ? { form: selectedLabel, locale: view.locale,
    meaning: record(gloss) && text(gloss.text) ? gloss.text : undefined, meaningLocale: "en" } : undefined;
  const editable = presentation.editable;
  const checkpoint = async (next: AttemptState, done?: () => void): Promise<boolean> => {
    if (submitting.current) return false;
    if (!props.onCheckpoint) { setState(next); setOptimisticOption(null); done?.(); return true; }
    submitting.current = true;
    setPending(true);
    setNotice("");
    try {
      await props.onCheckpoint(next, null);
      if (!mounted.current) return false;
      setState(next);
      setOptimisticOption(null);
      checkpointRetry.current = null;
      setFailedCheckpoint(false);
      done?.();
      return true;
    } catch (error) {
      if (mounted.current) {
        checkpointRetry.current = { state: next, done };
        setFailedCheckpoint(true);
        setNotice(error instanceof Error ? error.message : "Progress could not be saved. Try again.");
      }
      return false;
    } finally {
      submitting.current = false;
      if (mounted.current) setPending(false);
    }
  };
  const choose = (optionId: string) => {
    if (submitting.current || retryingSubmission || failedCheckpoint) return;
    submission.current = null;
    setOptimisticOption(optionId);
    const next = transitionAttempt(context, state, { kind: "edit", draft: { kind: "situation-register-choice", optionId } }).state;
    void checkpoint(next);
  };
  const hint = () => {
    const next = transitionAttempt(context, state, { kind: "hint" }).state;
    void checkpoint(next, () => setNotice("Hint " + next.hintLevel + " of 2 shown."));
  };
  const submit = async () => {
    if (submitting.current || !selected) return;
    submitting.current = true;
    setPending(true);
    setNotice("");
    try {
      submission.current ??= props.createSubmission();
      const next = transitionAttempt(context, state, { kind: "submit", ...submission.current });
      const effect = next.effects.find((e): e is RecordEffect => e.kind === "record-attempt");
      if (effect) {
        if (!view.feedback.some(m => m.id === effect.result.feedbackRefId)) {
          setNotice("This puzzle is unavailable. Return to the route to continue.");
          return;
        }
        const message = view.feedback.find(m => m.id === effect.result.feedbackRefId)!;
        const response = effect.snapshot.response as { optionId: string };
        const attempt: Attempt = { id: effect.snapshot.id, profileId: props.profileId ?? "",
          stepId: context.ref.stepId, contentVersionId: context.ref.pack.contentVersionId,
          answerVariantId: response.optionId, outcome: effect.result.outcome === "accepted" ? "correct" : "incorrect",
          answeredAt: effect.snapshot.submittedAtUtc,
          snapshot: { prompt: view.situation + "\n" + view.question, options: view.options.map(o => o.label), feedback: message.text } };
        if (props.onCheckpoint) await props.onCheckpoint(next.state, attempt);
        await props.onRecordAttempt(effect);
        if (!mounted.current) return;
      }
      setState(next.state);
      submission.current = null;
      setRetryingSubmission(false);
      if (next.state.phase === "accepted" || next.state.phase === "rejected" || next.state.phase === "unmatched") {
        props.onFeedback?.();
        focusFeedback();
      }
      else setNotice("Choose an answer to continue.");
    } catch (error) {
      if (mounted.current) {
        setRetryingSubmission(Boolean(props.onCheckpoint));
        setNotice(error instanceof Error && error.message.includes("another tab") ? error.message
          : props.onCheckpoint ? "Your answer could not be confirmed. Check it again to retry saving."
            : "Your answer could not be saved. Try checking it again.");
      }
    } finally {
      submitting.current = false;
      if (mounted.current) setPending(false);
    }
  };
  const retry = () => {
    const next = transitionAttempt(context, state, { kind: "retry" }).state;
    void checkpoint(next, () => { props.onRetry?.(); focusInput(); });
  };
  const finishContinue = async (nextState: AttemptState) => {
    if (submitting.current) return;
    submitting.current = true;
    setPending(true);
    setNotice("");
    try {
      await props.onContinue(nextState);
      if (mounted.current) setFailedContinuation(false);
    } catch (error) {
      if (mounted.current) {
        setFailedContinuation(true);
        setNotice(error instanceof Error ? error.message : "The next step could not be saved. Try Continue again.");
      }
    } finally {
      submitting.current = false;
      if (mounted.current) setPending(false);
    }
  };
  const next = () => {
    const result = transitionAttempt(context, state, { kind: "continue" });
    if (failedContinuation) { void finishContinue(result.state); return; }
    void checkpoint(result.state, () => queueMicrotask(() => void finishContinue(result.state)));
  };
  const exit = () => {
    const next = transitionAttempt(context, state, { kind: "exit" }).state;
    void checkpoint(next, () => props.onExit(next));
  };

  return (
    <section className="situation-puzzle" aria-label="Situation puzzle">
      <LessonBackButton disabled={pending || retryingSubmission || failedCheckpoint || failedContinuation} onClick={exit} />
      {props.leadingContent}
      <p className="situation-puzzle__step">Step {view.step} of {view.total}</p>
      {!showingFeedback && <h1 tabIndex={-1}>Situation and register</h1>}
      <PuzzleScene context={context} prompt={view.situation} className="situation-puzzle__scene" />
      <h2 id={id + "-question"} lang={view.authoringLocale}>{view.question}</h2>
      {editable && (
        <>
          <fieldset className="situation-puzzle__choices" aria-labelledby={id + "-question"}
            aria-busy={pending} disabled={retryingSubmission || failedCheckpoint}>
            {view.options.map((option, index) => (
              <label className="situation-puzzle__choice" key={option.id}>
                <input ref={index === 0 ? firstChoice : undefined} type="radio" name={id}
                  value={option.id} checked={selected === option.id}
                  onClick={event => { if (submitting.current) event.preventDefault(); }} onChange={() => choose(option.id)} />
                <span lang={view.locale}>{String.fromCharCode(65 + index)}. {option.label}</span>
              </label>
            ))}
          </fieldset>
            <div className="situation-puzzle__hints" aria-live="polite" aria-relevant="additions">
              {view.hints.slice(0, state.hintLevel).map((message, index) => (
                <div key={message.id}><strong>Hint {index + 1} of 2</strong><p><LessonHint message={message} binding={context.ref.pack} /></p>
                  {scaffold && <p lang="en">{index === 0 ? scaffold.clue : `Look for a phrase with ${scaffold.words} ${scaffold.words === 1 ? "word" : "words"}. ${scaffold.clue}`}</p>}</div>
              ))}
            </div>
          <div className="situation-puzzle__actions">
            <button type="button" className="situation-puzzle__primary" disabled={!selected || pending || failedCheckpoint} onClick={() => void submit()}>{pending ? "Checking answer…" : "Check answer"}</button>
            {presentation.canRevealHint && <button type="button" disabled={pending || retryingSubmission || failedCheckpoint} onClick={hint}>{state.hintLevel ? "Reveal a little more" : "Show hint"}</button>}
          </div>
          {!selected && <p>Choose an answer to continue.</p>}
        </>
      )}
      {showingFeedback && (
        <div className="situation-puzzle__feedback">
          <h1 ref={feedbackHeading} tabIndex={-1}>{presentation.outcome === "accepted" ? "That fits the situation" : presentation.outcome === "rejected" ? "Try again" : "Check your answer"}</h1>
          {state.phase !== "unmatched" && feedback
            ? <RuntimeFeedback binding={context.ref.pack} message={feedback} accepted={presentation.outcome === "accepted"} guidance="Consider the setting and the level of formality before choosing a response." example={example} />
            : <p>We couldn’t check this answer. Try again or return to the route.</p>}
          {scaffold && presentation.outcome === "rejected" && <><p lang="en">{scaffold.clue}</p><p><span lang={scaffold.formLocale}>{scaffold.form}</span> <span lang={scaffold.meaningLocale}>means {scaffold.meaning}.</span></p></>}
          {state.hintLevel > 0 && <p>Hint used.</p>}
          {presentation.outcome === "accepted"
            ? <button type="button" disabled={pending || failedCheckpoint} className="situation-puzzle__primary" onClick={next}>Continue</button>
            : <button type="button" disabled={pending || failedCheckpoint} className="situation-puzzle__primary" onClick={retry}>Retry</button>}
        </div>
      )}
      {(state.phase === "unavailable" || state.phase === "exited") &&
        <p>This puzzle is unavailable. Return to the route to continue.</p>}
      <p className="situation-puzzle__notice" role="status" aria-live="polite">{pending ? "Saving progress." : notice}</p>
      {failedCheckpoint && <button type="button" disabled={pending} onClick={() => {
        const retry = checkpointRetry.current;
        if (retry) void checkpoint(retry.state, retry.done);
      }}>Retry saving progress</button>}
      {notice.includes("another tab") && props.onReload && <button type="button" onClick={props.onReload}>Reload saved progress</button>}
    </section>
  );
}
