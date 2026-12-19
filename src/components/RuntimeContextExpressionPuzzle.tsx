import { LessonHint } from "./LessonHint";
import { LessonBackButton } from "./LessonBackButton";
import { RuntimeFeedback } from "./RuntimeFeedback";
import { PuzzleScene } from "./PuzzleScene";
import { useEffect, useId, useRef, useState } from "react";
import { initialAttempt, resumeAttempt, transitionAttempt, type AttemptEffect, type AttemptState } from "../domain/runtime-puzzle-attempt";
import { attemptVariantId } from "../domain/puzzle-progress";
import { situationPresentation } from "./RuntimeSituationPuzzle";
import type { SituationPuzzleProps } from "./RuntimeSituationPuzzle";
import "./ContextExpressionPuzzle.css";

type Props = SituationPuzzleProps;
type Message = { id: string; text: string; locale: string };
type Item = { id: string; text: string };
type View = { scene: string; question: string; locale: string; authoringLocale: string; step: number; total: number;
  left: Item[]; right: Item[]; hints: Message[]; feedback: Message[] };
type Pair = { leftItemId: string; rightItemId: string };
type RecordEffect = Extract<AttemptEffect, { kind: "record-attempt" }>;
const record = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const text = (x: unknown): x is string => typeof x === "string" && x.trim().length > 0;
const items = (x: unknown): x is Item[] => Array.isArray(x) && x.length >= 2 && x.length <= 5
  && x.every(item => record(item) && text(item.id) && text(item.text)) && new Set(x.map(item => item.id)).size === x.length;

/** Render only the learner fields of the exact bound puzzle and step. */
export function contextExpressionView(context: Props["context"], projection: unknown): View | null {
  if (!context || context.ref.template.id !== "context-expression-matching.v1" || context.ref.template.version !== 1
    || context.interactionKind !== "context-expression-matching" || !record(projection)
    || projection.schemaVersion !== context.ref.pack.schemaVersion || projection.packId !== context.ref.pack.packId
    || projection.packVersion !== context.ref.pack.packVersion || !record(projection.contentVersionRef)
    || projection.contentVersionRef.id !== context.ref.pack.contentVersionId
    || projection.contentVersionRef.checksum !== context.ref.pack.checksum || !Array.isArray(projection.puzzles)) return null;
  const matches = projection.puzzles.filter(p => record(p) && p.id === context.ref.puzzle.id);
  if (matches.length !== 1 || !record(matches[0])) return null;
  const puzzle = matches[0];
  if (!record(puzzle.contentVersionRef) || puzzle.contentVersionRef.id !== context.ref.puzzle.contentVersionId
    || puzzle.contentVersionRef.checksum !== context.ref.puzzle.checksum || !record(puzzle.templateRef)
    || puzzle.templateRef.id !== context.ref.template.id || puzzle.templateRef.version !== 1
    || !text(puzzle.prompt) || !text(puzzle.learningLocale) || !text(puzzle.authoringLocale) || !Array.isArray(puzzle.steps)) return null;
  const steps = puzzle.steps.filter(s => record(s) && s.id === context.ref.stepId);
  if (steps.length !== 1 || !record(steps[0])) return null;
  const step = steps[0], interaction = step.interaction;
  if (!text(step.prompt) || !Number.isSafeInteger(step.sequence) || !record(interaction)
    || interaction.kind !== "context-expression-matching" || !items(interaction.leftItems) || !items(interaction.rightItems)
    || interaction.leftItems.length !== interaction.rightItems.length) return null;
  const messages = (x: unknown): x is Message[] => Array.isArray(x) && x.every(m => record(m)
    && text(m.id) && text(m.text) && m.locale === puzzle.learningLocale) && new Set(x.map(m => m.id)).size === x.length;
  if (!messages(step.hints) || step.hints.length !== 2 || !step.hints.every((h, i) => "level" in h && h.level === i + 1)
    || !messages(step.feedbackMessages)) return null;
  const copy = (list: Item[]) => list.map(({ id, text: label }) => ({ id, text: label }));
  return { scene: puzzle.prompt, question: step.prompt, locale: puzzle.learningLocale, authoringLocale: puzzle.authoringLocale,
    step: step.sequence as number, total: puzzle.steps.length, left: copy(interaction.leftItems), right: copy(interaction.rightItems),
    hints: step.hints.map(({ id, text: label, locale }) => ({ id, text: label, locale })),
    feedback: step.feedbackMessages.map(({ id, text: label, locale }) => ({ id, text: label, locale })) };
}

export function ContextExpressionPuzzle(props: Props) {
  return <Session key={props.context ? JSON.stringify(props.context.ref) : "unavailable"} {...props} />;
}

function Session(props: Props) {
  const { context } = props;
  const view = contextExpressionView(context, props.projection);
  const [state, setState] = useState<AttemptState | null>(() => {
    if (!context || !view) return null;
    if (props.savedAttempt === undefined) return initialAttempt(context);
    const result = resumeAttempt(context, props.savedAttempt);
    return result.kind === "resumed" ? result.state : null;
  });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [failed, setFailed] = useState(false);
  const [draft, setDraft] = useState<Pair[] | null>(null);
  const [focusRevision, setFocusRevision] = useState(0);
  const operation = useRef<(() => Promise<void>) | null>(null);
  const running = useRef(false);
  const submission = useRef<ReturnType<Props["createSubmission"]> | null>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const first = useRef<HTMLSelectElement>(null);
  const controls = useRef(new Map<string, HTMLSelectElement>());
  const restoreFocus = useRef<string | null>(null);
  const retryControl = useRef<HTMLButtonElement>(null);
  const id = useId();
  useEffect(() => {
    if (busy || failed || !restoreFocus.current) return;
    const control = controls.current.get(restoreFocus.current);
    const active = document.activeElement;
    if (control && (active === document.body || active === control || active === retryControl.current)) control.focus();
    restoreFocus.current = null;
  }, [busy, failed, focusRevision]);
  const run = async (work: () => Promise<void>) => {
    if (running.current) return;
    running.current = true; setBusy(true); setNotice(""); setFailed(false);
    try { await work(); operation.current = null; }
    catch { operation.current = work; setFailed(true); setNotice("Progress could not be confirmed. Retry to keep this change."); }
    finally { running.current = false; setBusy(false); }
  };
  if (!context || !view || !state) return <section className="context-puzzle"><p role="alert">This puzzle is unavailable. Return to the route to continue.</p>
    <LessonBackButton onClick={() => props.onExit(null)} /></section>;
  const presentation = situationPresentation(state);
  const pairs = draft ?? (record(state.draft) && state.draft.kind === "context-expression-matching" && Array.isArray(state.draft.pairs)
    ? state.draft.pairs as Pair[] : []);
  const complete = pairs.length === view.left.length && view.left.every(left => pairs.some(p => p.leftItemId === left.id));
  const checkpoint = async (next: AttemptState) => { await props.onCheckpoint?.(next, null); setState(next); setDraft(null); };
  const choose = (leftItemId: string, rightItemId: string) => {
    submission.current = null;
    restoreFocus.current = leftItemId;
    const nextPairs = pairs.filter(p => p.leftItemId !== leftItemId);
    if (rightItemId) nextPairs.push({ leftItemId, rightItemId });
    setDraft(nextPairs);
    const next = transitionAttempt(context, state, { kind: "edit", draft: { kind: "context-expression-matching", pairs: nextPairs } }).state;
    const position = view.left.findIndex(item => item.id === leftItemId) + 1;
    const remaining = view.left.length - nextPairs.length;
    void run(async () => {
      await checkpoint(next);
      setFocusRevision(n => n + 1);
      setNotice(`Pair ${position} ${rightItemId ? "selected" : "removed"}. ${remaining === 0
        ? "All matches selected." : `${remaining} ${remaining === 1 ? "match" : "matches"} remaining.`}`);
    });
  };
  const hint = () => {
    const next = transitionAttempt(context, state, { kind: "hint" }).state;
    void run(async () => { await checkpoint(next); setNotice(`Hint ${next.hintLevel} of 2 shown.`); });
  };
  const submit = () => {
    if (!complete) return;
    submission.current ??= props.createSubmission();
    const next = transitionAttempt(context, state, { kind: "submit", ...submission.current });
    const effect = next.effects.find((e): e is RecordEffect => e.kind === "record-attempt");
    const message = view.feedback.find(m => m.id === next.state.feedbackRefId);
    if (effect && !message) { setNotice("This puzzle is unavailable. Return to the route to continue."); return; }
    void run(async () => {
      if (effect && message) {
        const answerVariantId = attemptVariantId(effect.snapshot.response);
        if (!answerVariantId) throw new Error("Invalid response");
        await props.onCheckpoint?.(next.state, { id: effect.snapshot.id, profileId: props.profileId ?? "",
          stepId: context.ref.stepId, contentVersionId: context.ref.pack.contentVersionId, answerVariantId,
          outcome: effect.result.outcome === "accepted" ? "correct" : "incorrect", answeredAt: effect.snapshot.submittedAtUtc,
          snapshot: { prompt: view.scene + "\n" + view.question, options: view.right.map(x => x.text), feedback: message.text } });
        await props.onRecordAttempt(effect);
      }
      setState(next.state); setDraft(null); submission.current = null;
      if (next.state.phase === "accepted" || next.state.phase === "rejected" || next.state.phase === "unmatched") {
        props.onFeedback?.(); requestAnimationFrame(() => feedbackHeading.current?.focus());
      } else setNotice("Match each context before continuing.");
    });
  };
  const retry = () => {
    const next = transitionAttempt(context, state, { kind: "retry" }).state;
    void run(async () => { await checkpoint(next); props.onRetry?.(); requestAnimationFrame(() => first.current?.focus()); });
  };
  const next = () => {
    const after = transitionAttempt(context, state, { kind: "continue" }).state;
    void run(async () => { await props.onCheckpoint?.(after, null); await props.onContinue(after); setState(after); });
  };
  const exit = () => {
    const after = transitionAttempt(context, state, { kind: "exit" }).state;
    void run(async () => { await checkpoint(after); props.onExit(after); });
  };
  const feedback = view.feedback.find(m => m.id === state.feedbackRefId);
  return <section className="context-puzzle" aria-label="Context matching puzzle">
    <LessonBackButton disabled={busy || failed} onClick={exit} />
    {props.leadingContent}
    <div className="context-puzzle__progress"><p className="context-puzzle__step">Step {view.step} of {view.total}</p>
      <span className="context-puzzle__track" aria-hidden="true">{Array.from({ length: view.total }, (_, i) =>
        <i key={i} data-state={i + 1 === view.step ? "current" : i + 1 < view.step ? "done" : "upcoming"} />)}</span></div>
    {!presentation.feedback && <h1 tabIndex={-1}>Match context and expression</h1>}
    <PuzzleScene context={context} prompt={view.scene} className="context-puzzle__panel context-puzzle__scene" />
    <h2 id={id + "-question"} lang={view.authoringLocale}>{view.question}</h2>
    {presentation.editable && <>
      <fieldset aria-labelledby={id + "-question"} disabled={busy || failed} className="context-puzzle__matches">
        <legend>Choose one expression for each context</legend>
        {view.left.map((left, index) => <label key={left.id}>
          <span className="context-puzzle__item"><b aria-hidden="true">{String(index + 1).padStart(2, "0")}</b>
            <span lang={view.authoringLocale}>{left.text}</span></span>
          <select ref={element => {
            if (element) { controls.current.set(left.id, element); if (index === 0) first.current = element; }
            else controls.current.delete(left.id);
          }} value={pairs.find(p => p.leftItemId === left.id)?.rightItemId ?? ""}
            onChange={e => choose(left.id, e.target.value)}>
            <option value="">Choose an expression</option>
            {view.right.map(right => <option key={right.id} value={right.id} lang={view.locale}
              disabled={pairs.some(p => p.rightItemId === right.id && p.leftItemId !== left.id)}>{right.text}</option>)}
          </select>
        </label>)}
      </fieldset>
      <div aria-live="polite" className="context-puzzle__panel">{view.hints.slice(0, state.hintLevel).map((h, i) =>
        <p key={h.id}><strong>Hint {i + 1} of 2</strong> · <LessonHint message={h} binding={context.ref.pack} /></p>)}</div>
      <div className="context-puzzle__actions"><button type="button" className="context-puzzle__primary" disabled={!complete || busy || failed} onClick={submit}>Check answer</button>
        {presentation.canRevealHint && <button type="button" disabled={busy || failed} onClick={hint}>{state.hintLevel ? "Reveal a little more" : "Show hint"}</button>}</div>
    </>}
    {presentation.feedback && <div className="context-puzzle__panel">
      <h1 ref={feedbackHeading} tabIndex={-1}>{presentation.outcome === "accepted" ? "That fits the contexts" : presentation.outcome === "rejected" ? "Try again" : "Check your answer"}</h1>
      {feedback && state.phase !== "unmatched" ? <RuntimeFeedback binding={context.ref.pack} message={feedback} accepted={presentation.outcome === "accepted"} guidance="Check each context and reconsider which expression fits it." /> : <p>We couldn’t check this answer. Try again.</p>}
      {state.hintLevel > 0 && <p>Hint used.</p>}
      <button type="button" className="context-puzzle__primary" disabled={busy || failed} onClick={presentation.outcome === "accepted" ? next : retry}>
        {presentation.outcome === "accepted" ? "Continue" : "Retry"}</button>
    </div>}
    <p role="status" aria-live="polite" aria-atomic="true">{busy ? "Saving progress." : notice}</p>
    {failed && <button ref={retryControl} type="button" onClick={() => { if (operation.current) void run(operation.current); }}>Retry saving progress</button>}
  </section>;
}
