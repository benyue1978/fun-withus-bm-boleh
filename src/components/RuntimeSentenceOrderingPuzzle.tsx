import { LessonHint } from "./LessonHint";
import { LessonBackButton } from "./LessonBackButton";
import type { ReactNode } from "react";
import { RuntimeFeedback } from "./RuntimeFeedback";
import { PuzzleScene } from "./PuzzleScene";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { initialAttempt, resumeAttempt, transitionAttempt, type AttemptContext, type AttemptEffect, type AttemptState } from "../domain/runtime-puzzle-attempt";
import { typedResponseIdentity } from "../domain/response-evaluator-v13";
import "./SentenceOrderingPuzzle.css";

type RecordEffect = Extract<AttemptEffect, { kind: "record-attempt" }> & { answerVariantId: string };
type Props = {
  leadingContent?: ReactNode;
  context: AttemptContext | null;
  projection: unknown;
  savedAttempt?: unknown;
  createSubmission: () => { id: string; submittedAtUtc: string };
  /** Resolve only after the checkpoint and optional submission are acknowledged. */
  onCheckpoint: (state: AttemptState, effect?: RecordEffect) => void | Promise<void>;
  onContinue: (state: AttemptState) => void;
  onExit: (state: AttemptState | null) => void;
};

const record = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const text = (x: unknown): x is string => typeof x === "string" && !!x.trim();
const id = (x: unknown): x is string => typeof x === "string" && /^[a-z0-9][a-z0-9._-]*$/.test(x);
type Message = { id: string; text: string; locale: string };

/** Resolve only fields belonging to the bound snapshot. */
export function orderingView(context: AttemptContext | null, projection: unknown) {
  if (!context || context.ref.template.id !== "sentence-ordering.v1" || context.ref.template.version !== 1
    || context.interactionKind !== "sentence-ordering" || !record(projection)
    || projection.schemaVersion !== context.ref.pack.schemaVersion || projection.packId !== context.ref.pack.packId
    || projection.packVersion !== context.ref.pack.packVersion || !record(projection.contentVersionRef)
    || projection.contentVersionRef.id !== context.ref.pack.contentVersionId
    || projection.contentVersionRef.checksum !== context.ref.pack.checksum || !Array.isArray(projection.puzzles)) return null;
  const puzzle = projection.puzzles.find(p => record(p) && p.id === context.ref.puzzle.id);
  if (!record(puzzle) || !record(puzzle.contentVersionRef) || puzzle.contentVersionRef.id !== context.ref.puzzle.contentVersionId
    || puzzle.contentVersionRef.checksum !== context.ref.puzzle.checksum || !record(puzzle.templateRef)
    || puzzle.templateRef.id !== context.ref.template.id || puzzle.templateRef.version !== 1
    || !text(puzzle.prompt) || !text(puzzle.learningLocale) || !text(puzzle.authoringLocale) || !Array.isArray(puzzle.steps)) return null;
  const step = puzzle.steps.find(s => record(s) && s.id === context.ref.stepId);
  if (!record(step) || !text(step.prompt) || !Number.isSafeInteger(step.sequence) || !record(step.interaction)
    || step.interaction.kind !== "sentence-ordering" || !Array.isArray(step.interaction.items)
    || step.interaction.items.length < 2 || step.interaction.items.length > 10
    || step.interaction.items.length !== context.requiredItems
    || !step.interaction.items.every(i => record(i) && id(i.id) && text(i.text))
    || new Set(step.interaction.items.map(i => i.id)).size !== step.interaction.items.length) return null;
  const messages = (xs: unknown): xs is Message[] => Array.isArray(xs) && xs.every(
    m => record(m) && id(m.id) && text(m.text) && m.locale === puzzle.learningLocale);
  if (!messages(step.hints) || step.hints.length !== 2 || !step.hints.every((h, i) => "level" in h && h.level === i + 1)
    || !messages(step.feedbackMessages) || new Set(step.feedbackMessages.map(m => m.id)).size !== step.feedbackMessages.length) return null;
  return { prompt: puzzle.prompt, question: step.prompt, locale: puzzle.learningLocale, authoringLocale: puzzle.authoringLocale,
    step: step.sequence as number, total: puzzle.steps.length, items: step.interaction.items as { id: string; text: string }[],
    hints: step.hints, feedback: step.feedbackMessages };
}

export function SentenceOrderingPuzzle(props: Props) {
  return <OrderingSession key={JSON.stringify(props.context?.ref ?? null)} {...props} />;
}

function OrderingSession({ leadingContent, context, projection, savedAttempt, createSubmission, onCheckpoint, onContinue, onExit }: Props) {
  const view = orderingView(context, projection);
  const [state, setState] = useState<AttemptState | null>(() => {
    if (!context || !view) return null;
    if (savedAttempt === undefined) return initialAttempt(context);
    const resumed = resumeAttempt(context, savedAttempt);
    return resumed.kind === "resumed" ? resumed.state : null;
  });
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const retryAction = useRef<(() => Promise<void>) | null>(null);
  const submission = useRef<ReturnType<Props["createSubmission"]> | null>(null);
  const controls = useRef(new Map<string, HTMLButtonElement>());
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const focusFeedbackOnCommit = useRef(false);
  useLayoutEffect(() => {
    if (!pending && focusFeedbackOnCommit.current && feedbackHeading.current) {
      feedbackHeading.current.focus();
      focusFeedbackOnCommit.current = false;
    }
  }, [state, pending]);
  const label = useId();
  if (!context || !view || !state) return <section className="ordering-puzzle"><p role="alert">This puzzle is unavailable.</p>
    <LessonBackButton onClick={() => onExit(null)} /></section>;
  const draft = state.draft as { kind?: string; orderedItemIds?: string[] } | null;
  const original = view.items.map(i => i.id);
  // Present a deterministic starting order different from the source sequence.
  [original[0], original[1]] = [original[1], original[0]];
  const candidate = draft?.kind === "sentence-ordering" ? draft.orderedItemIds : undefined;
  const order = candidate && candidate.length === original.length && new Set(candidate).size === original.length
    && candidate.every(i => original.includes(i)) ? candidate : original;
  const phase = state.phase;
  const feedback = ["accepted", "rejected", "unmatched", "debrief-or-exit"].includes(phase);
  const accepted = phase === "accepted" || phase === "debrief-or-exit";
  const persist = async (next: AttemptState, effect?: RecordEffect, done?: () => void) => {
    const perform = async () => {
      setPending(true);
      try {
        await onCheckpoint(next, effect);
        setState(next); setFailed(false); retryAction.current = null;
        done?.();
      } catch {
        retryAction.current = perform;
        setFailed(true); setNotice("Progress could not be confirmed. Retry saving progress.");
      } finally { setPending(false); }
    };
    await perform();
  };
  const move = (item: string, delta: number) => {
    const index = order.indexOf(item), target = index + delta;
    if (target < 0 || target >= order.length) return;
    const nextOrder = [...order];
    [nextOrder[index], nextOrder[target]] = [nextOrder[target], nextOrder[index]];
    const next = transitionAttempt(context, state, { kind: "edit", draft: { kind: "sentence-ordering", orderedItemIds: nextOrder } }).state;
    void persist(next, undefined, () => {
      setNotice(view.items.find(i => i.id === item)!.text + ", position " + (target + 1) + " of " + order.length + ".");
      const direction = target === 0 ? "down" : target === order.length - 1 ? "up" : delta < 0 ? "up" : "down";
      requestAnimationFrame(() => controls.current.get(item + direction)?.focus());
    });
  };
  const submit = () => {
    submission.current ??= createSubmission();
    const current = transitionAttempt(context, state, { kind: "edit", draft: { kind: "sentence-ordering", orderedItemIds: order } }).state;
    const result = transitionAttempt(context, current, { kind: "submit", ...submission.current });
    const recorded = result.effects.find((e): e is Extract<AttemptEffect, { kind: "record-attempt" }> => e.kind === "record-attempt");
    const identity = recorded ? typedResponseIdentity(recorded.snapshot.response) : null;
    if (recorded && !identity) { setNotice("We could not identify this order. Try again."); return; }
    const effect = recorded && identity ? { ...recorded, answerVariantId: identity } : undefined;
    void persist(result.state, effect, () => {
      submission.current = null;
      focusFeedbackOnCommit.current = true;
    });
  };
  return <section className="ordering-puzzle" aria-label="Sentence ordering puzzle">
    <LessonBackButton disabled={pending || failed} onClick={() => {
      const next = transitionAttempt(context, state, { kind: "exit" }).state;
      void persist(next, undefined, () => onExit(next));
    }} />
    {leadingContent}
    <p>Step {view.step} of {view.total}</p>
    <h1>Arrange the sentence</h1>
    <PuzzleScene context={context} prompt={view.prompt} className="ordering-scene" />
    <h2 id={label} lang={view.authoringLocale}>{view.question}</h2>
    {!feedback && <>
      <p>Move each segment up or down to put the sentence in order.</p>
      <ol aria-labelledby={label}>{order.map((item, index) => {
        const name = view.items.find(i => i.id === item)!.text;
        return <li key={item}><span lang={view.locale}>{name}</span><div className="ordering-controls">
          {(["up", "down"] as const).map(direction => <button key={direction} type="button"
            ref={el => { if (el) controls.current.set(item + direction, el); else controls.current.delete(item + direction); }}
            aria-label={`Move ${name} ${direction}`} disabled={pending || failed || (direction === "up" ? index === 0 : index === order.length - 1)}
            onClick={() => move(item, direction === "up" ? -1 : 1)}>Move {direction}</button>)}
        </div></li>;
      })}</ol>
      {state.hintLevel > 0 && <div className="ordering-scene">{view.hints.slice(0, state.hintLevel).map((hint, i) =>
        <p key={hint.id}><strong>Hint {i + 1} of 2</strong> <LessonHint message={hint} binding={context.ref.pack} /></p>)}</div>}
      <button disabled={pending || failed} onClick={submit}>Check answer</button>
      {state.hintLevel < 2 && <button disabled={pending || failed} onClick={() => void persist(transitionAttempt(context, state, { kind: "hint" }).state,
        undefined, () => setNotice("Hint " + (state.hintLevel + 1) + " of 2 shown."))}>Show hint</button>}
    </>}
    {feedback && <div className="ordering-scene"><h2 tabIndex={-1} ref={feedbackHeading}>{accepted ? "That fits the sentence" : "Try again"}</h2>
      <RuntimeFeedback binding={context.ref.pack} message={view.feedback.find(m => m.id === state.feedbackRefId)} accepted={accepted} guidance="Read the sentence in order and reconsider how the words fit together." />
      <button disabled={pending || failed} onClick={() => accepted
        ? void persist(transitionAttempt(context, state, { kind: "continue" }).state, undefined, () => onContinue(transitionAttempt(context, state, { kind: "continue" }).state))
        : void persist(transitionAttempt(context, state, { kind: "retry" }).state, undefined, () => {
            requestAnimationFrame(() => controls.current.get(order[0] + "down")?.focus());
          })}> {accepted ? "Continue" : "Retry"}</button></div>}
    <p role="status" aria-live="polite">{notice}</p>
    {failed && <button onClick={() => void retryAction.current?.()}>Retry saving progress</button>}
  </section>;
}
