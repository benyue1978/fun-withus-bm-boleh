import { useEffect, useId, useRef, useState } from "react";
import {
  initialAttempt, resumeAttempt, transitionAttempt,
  type AttemptContext, type AttemptEffect, type AttemptState,
} from "../domain/puzzle-attempt";
import "./SituationPuzzle.css";

type RecordEffect = Extract<AttemptEffect, { kind: "record-attempt" }>;
export type SituationPuzzleProps = {
  /** Bound with openAttemptContext after validation of the matching source pack. */
  context: AttemptContext | null;
  /** The matching, validated learner projection. */
  projection: unknown;
  savedAttempt?: unknown;
  createSubmission: () => { id: string; submittedAtUtc: string };
  /** Resolve after the caller accepts the attempt. Reject to keep the input available. */
  onRecordAttempt: (effect: RecordEffect) => void | Promise<void>;
  onFeedback?: () => void;
  onRetry?: () => void;
  onContinue: (state: AttemptState) => void;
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
      <button type="button" onClick={() => props.onExit(null)}>Return to route</button>
    </section>
  );
  const feedback = view.feedback.find(m => m.id === state.feedbackRefId);
  const showingFeedback = state.phase === "accepted" || state.phase === "rejected" || state.phase === "unmatched" || state.phase === "debrief-or-exit";
  const selected = record(state.draft) && state.draft.kind === "situation-register-choice" ? state.draft.optionId : null;
  const editable = !showingFeedback && state.phase !== "debrief-or-exit" && state.phase !== "unavailable" && state.phase !== "exited";
  const choose = (optionId: string) => {
    submission.current = null;
    setNotice("");
    setState(transitionAttempt(context, state, { kind: "edit", draft: { kind: "situation-register-choice", optionId } }).state);
  };
  const hint = () => {
    const next = transitionAttempt(context, state, { kind: "hint" });
    setState(next.state);
    setNotice("Hint " + next.state.hintLevel + " of 2 shown.");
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
        await props.onRecordAttempt(effect);
        if (!mounted.current) return;
      }
      setState(next.state);
      submission.current = null;
      if (next.state.phase === "accepted" || next.state.phase === "rejected" || next.state.phase === "unmatched") {
        props.onFeedback?.();
        focusFeedback();
      }
      else setNotice("Choose an answer to continue.");
    } catch {
      if (mounted.current) setNotice("Your answer could not be saved. Try checking it again.");
    } finally {
      submitting.current = false;
      if (mounted.current) setPending(false);
    }
  };
  const retry = () => {
    setState(transitionAttempt(context, state, { kind: "retry" }).state);
    setNotice("");
    props.onRetry?.();
    focusInput();
  };
  const next = () => {
    const result = transitionAttempt(context, state, { kind: "continue" });
    props.onContinue(result.state);
  };
  const exit = () => props.onExit(transitionAttempt(context, state, { kind: "exit" }).state);

  return (
    <section className="situation-puzzle" aria-label="Situation puzzle">
      <p className="situation-puzzle__step">Step {view.step} of {view.total}</p>
      {!showingFeedback && <h1 tabIndex={-1}>Situation and register</h1>}
      <div className="situation-puzzle__scene" lang={view.authoringLocale}>
        <h2>Situation</h2>
        <p>{view.situation}</p>
      </div>
      <h2 id={id + "-question"} lang={view.authoringLocale}>{view.question}</h2>
      {editable && (
        <>
          <fieldset className="situation-puzzle__choices" aria-labelledby={id + "-question"} disabled={pending}>
            {view.options.map((option, index) => (
              <label className="situation-puzzle__choice" key={option.id}>
                <input ref={index === 0 ? firstChoice : undefined} type="radio" name={id}
                  value={option.id} checked={selected === option.id} onChange={() => choose(option.id)} />
                <span lang={view.locale}>{String.fromCharCode(65 + index)}. {option.label}</span>
              </label>
            ))}
          </fieldset>
          {state.hintLevel > 0 && (
            <div className="situation-puzzle__hints">
              {view.hints.slice(0, state.hintLevel).map((message, index) => (
                <div key={message.id}><strong>Hint {index + 1} of 2</strong><p lang={message.locale}>{message.text}</p></div>
              ))}
            </div>
          )}
          <div className="situation-puzzle__actions">
            <button type="button" className="situation-puzzle__primary" disabled={!selected || pending} onClick={() => void submit()}>{pending ? "Checking answer…" : "Check answer"}</button>
            {state.hintLevel < 2 && <button type="button" disabled={pending} onClick={hint}>{state.hintLevel ? "Reveal a little more" : "Show hint"}</button>}
          </div>
          {!selected && <p>Choose an answer to continue.</p>}
        </>
      )}
      {showingFeedback && (
        <div className="situation-puzzle__feedback">
          <h1 ref={feedbackHeading} tabIndex={-1}>{state.phase === "accepted" || state.phase === "debrief-or-exit" ? "That fits the situation" : state.phase === "rejected" ? "Try again" : "Check your answer"}</h1>
          {state.phase !== "unmatched" && feedback
            ? <p lang={feedback.locale}>{feedback.text}</p>
            : <p>We couldn’t check this answer. Try again or return to the route.</p>}
          {state.hintLevel > 0 && <p>Hint used.</p>}
          {(state.phase === "accepted" || state.phase === "debrief-or-exit")
            ? <button type="button" className="situation-puzzle__primary" onClick={next}>Continue</button>
            : <button type="button" className="situation-puzzle__primary" onClick={retry}>Retry</button>}
        </div>
      )}
      {(state.phase === "unavailable" || state.phase === "exited") &&
        <p>This puzzle is unavailable. Return to the route to continue.</p>}
      <p className="situation-puzzle__notice" role="status" aria-live="polite">{pending ? "Checking answer." : notice}</p>
      <button type="button" disabled={pending} onClick={exit}>Return to route</button>
    </section>
  );
}
