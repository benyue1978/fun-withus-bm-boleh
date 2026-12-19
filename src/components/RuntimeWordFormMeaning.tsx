import { LessonHint } from "./LessonHint";
import { LessonBackButton } from "./LessonBackButton";
import { RuntimeFeedback } from "./RuntimeFeedback";
import { PuzzleScene } from "./PuzzleScene";
import { WordChallengeContext } from "../learner/word-challenge-context";
import { WordFormPractice } from "./WordFormPractice";
import { useContext, useEffect, useId, useRef, useState } from "react";
import { initialAttempt, resumeAttempt, transitionAttempt, type AttemptContext, type AttemptEffect, type AttemptState } from "../domain/runtime-puzzle-attempt";
import type { Attempt } from "../domain/progress";
import { typedResponseIdentity } from "../domain/response-evaluator-v13";
import type { SituationPuzzleProps } from "./RuntimeSituationPuzzle";
import "./SituationPuzzle.css";

export type WordFormMeaningProps = SituationPuzzleProps;
type Message = { id: string; text: string; locale: string };
type View = { prompt: string; question: string; form: { id: string; text: string }; meanings: { id: string; text: string }[];
  gloss?: string; hints: Message[]; feedback: Message[]; locale: string; authoringLocale: string; step: number; total: number };
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === "string" && !!v.trim();

/** Resolve only allowlisted learner fields from the exact bound snapshot. */
export function wordFormView(context: AttemptContext | null, projection: unknown): View | null {
  if (!context || context.ref.template.id !== "word-form-meaning.v1" || context.ref.template.version !== 1
    || context.interactionKind !== "word-form-meaning" || !record(projection)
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
    || step.interaction.kind !== "word-form-meaning") return null;
  const items = (v: unknown, min: number, max: number): v is { id: string; text: string }[] =>
    Array.isArray(v) && v.length >= min && v.length <= max && v.every(i => record(i) && text(i.id) && text(i.text))
    && new Set(v.map(i => i.id)).size === v.length;
  const messages = (v: unknown): v is Message[] => Array.isArray(v) && v.every(m =>
    record(m) && text(m.id) && text(m.text) && m.locale === puzzle.learningLocale)
    && new Set(v.map(m => m.id)).size === v.length;
  const { forms, meanings } = step.interaction;
  if (!items(forms, 1, 1) || !items(meanings, 2, 6) || !messages(step.hints) || step.hints.length !== 2
    || !step.hints.every((h, i) => "level" in h && h.level === i + 1) || !messages(step.feedbackMessages)) return null;
  const targets = Array.isArray(projection.targets) ? projection.targets : [];
  const matchingTargets = targets.filter(t => record(t) && t.id === step.targetId);
  const target = matchingTargets.length === 1 && record(matchingTargets[0]) ? matchingTargets[0] : null;
  const gloss = target && Array.isArray(target.glosses) ? target.glosses.find(
    g => record(g) && g.locale === "en" && text(g.text)) : null;
  return { gloss: record(gloss) && text(gloss.text) ? gloss.text : undefined, prompt: puzzle.prompt, question: step.prompt, form: { id: forms[0].id, text: forms[0].text },
    meanings: meanings.map(({ id, text: label }) => ({ id, text: label })), hints: step.hints,
    feedback: step.feedbackMessages, locale: puzzle.learningLocale, authoringLocale: puzzle.authoringLocale,
    step: step.sequence as number, total: puzzle.steps.length };
}

export function WordFormMeaning(props: WordFormMeaningProps) {
  return <WordFormSession key={JSON.stringify(props.context?.ref ?? null)} {...props} />;
}

function WordFormSession(props: WordFormMeaningProps) {
  const challenge = useContext(WordChallengeContext);
  const { context } = props;
  const view = wordFormView(context, props.projection);
  const [state, setState] = useState<AttemptState | null>(() => {
    if (!context || !view) return null;
    if (props.savedAttempt === undefined) return initialAttempt(context);
    const result = resumeAttempt(context, props.savedAttempt);
    return result.kind === "resumed" ? result.state : null;
  });
  const [busy, setBusy] = useState(false);
  const [optimisticMeaning, setOptimisticMeaning] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [retryAction, setRetryAction] = useState<(() => Promise<void>) | null>(null);
  const lock = useRef(false);
  const submission = useRef<ReturnType<WordFormMeaningProps["createSubmission"]> | null>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const first = useRef<HTMLInputElement>(null);
  const focusIntent = useRef<"feedback" | "input" | null>(null);
  useEffect(() => {
    if (busy || !focusIntent.current) return;
    const control = focusIntent.current === "feedback" ? feedbackHeading.current : first.current;
    if (control) { control.focus(); focusIntent.current = null; }
  }, [busy, state?.phase]);
  const id = useId();
  if (!context || !view || !state) return <section className="situation-puzzle" aria-label="Word form">
    <p role="alert">This word exercise is unavailable.</p><LessonBackButton onClick={() => props.onExit(null)} />
  </section>;
  const feedback = ["accepted", "rejected", "unmatched", "debrief-or-exit"].includes(state.phase);
  const selected = optimisticMeaning ?? (record(state.draft) && state.draft.kind === "word-form-meaning" ? state.draft.meaningId : null);
  const accepted = state.phase === "accepted" || state.phase === "debrief-or-exit";
  const message = view.feedback.find(m => m.id === state.feedbackRefId);
  const focus = (target: "feedback" | "input") => { focusIntent.current = target; };
  const run = async (operation: () => Promise<void>) => {
    if (lock.current) return;
    lock.current = true; setBusy(true); setNotice("");
    try { await operation(); setRetryAction(null); }
    catch {
      setNotice("Progress could not be confirmed. Retry saving progress.");
      setRetryAction(() => operation);
    } finally { lock.current = false; setBusy(false); }
  };
  const checkpoint = async (next: AttemptState, after?: () => void) => {
    await props.onCheckpoint?.(next, null);
    setState(next); setOptimisticMeaning(null); after?.();
  };
  const edit = (meaningId: string) => {
    if (lock.current) return;
    setOptimisticMeaning(meaningId);
    submission.current = null;
    const next = transitionAttempt(context, state, { kind: "edit",
      draft: { kind: "word-form-meaning", formId: view.form.id, meaningId } }).state;
    void run(() => checkpoint(next));
  };
  const hint = () => {
    const next = transitionAttempt(context, state, { kind: "hint" }).state;
    void run(() => checkpoint(next, () => setNotice("Hint " + next.hintLevel + " of 2 shown.")));
  };
  const submit = () => {
    if (!selected) return;
    submission.current ??= props.createSubmission();
    const next = transitionAttempt(context, state, { kind: "submit", ...submission.current });
    const effect = next.effects.find((e): e is Extract<AttemptEffect, { kind: "record-attempt" }> => e.kind === "record-attempt");
    void run(async () => {
      if (effect) {
        const copy = view.feedback.find(m => m.id === effect.result.feedbackRefId);
        if (!copy) throw new Error("Missing feedback");
        const answerVariantId = typedResponseIdentity(effect.snapshot.response);
        if (!answerVariantId) throw new Error("Invalid response identity");
        const attempt: Attempt = { id: effect.snapshot.id, profileId: props.profileId ?? "", stepId: context.ref.stepId,
          contentVersionId: context.ref.pack.contentVersionId, answerVariantId,
          outcome: effect.result.outcome === "accepted" ? "correct" : "incorrect", answeredAt: effect.snapshot.submittedAtUtc,
          snapshot: { prompt: view.prompt + "\n" + view.question + "\n" + view.form.text, options: view.meanings.map(m => m.text), feedback: copy.text } };
        await props.onCheckpoint?.(next.state, attempt);
        await props.onRecordAttempt(effect);
      }
      setState(next.state); submission.current = null;
      if (["accepted", "rejected", "unmatched"].includes(next.state.phase)) { props.onFeedback?.(); focus("feedback"); }
      else setNotice("Choose a meaning to continue.");
    });
  };
  const retry = () => {
    const next = transitionAttempt(context, state, { kind: "retry" }).state;
    void run(() => checkpoint(next, () => { props.onRetry?.(); focus("input"); }));
  };
  const proceed = () => {
    const next = transitionAttempt(context, state, { kind: "continue" }).state;
    void run(async () => { await props.onCheckpoint?.(next, null); await props.onContinue(next); setState(next); });
  };
  const exit = () => {
    const next = transitionAttempt(context, state, { kind: "exit" }).state;
    void run(() => checkpoint(next, () => props.onExit(next)));
  };
  return <section className="situation-puzzle word-form-meaning" aria-label="Word form and meaning">
    <LessonBackButton disabled={busy || !!retryAction} onClick={exit} />
    {props.leadingContent}
    <p className="situation-puzzle__step">Step {view.step} of {view.total}</p>
    {!feedback && <h1 tabIndex={-1}>Word form and meaning</h1>}
    <PuzzleScene context={context} prompt={view.prompt} className="situation-puzzle__scene" />
    <h2 id={id + "-question"} lang={view.authoringLocale}>{view.question}</h2>
    <p id={id + "-form"}>Word form · <strong lang={view.locale}>{view.form.text}</strong></p>
    {!feedback && view.step === 1 && challenge && <WordFormPractice kind={challenge.kind} editionId={challenge.editionId} checksum={context.ref.pack.checksum} locale={view.locale} />}
    {!feedback && <>
      <fieldset className="situation-puzzle__choices" aria-labelledby={id + "-question"} aria-describedby={id + "-form"}
        aria-busy={busy} disabled={!!retryAction}>
        {view.meanings.map((m, index) => <label className="situation-puzzle__choice" key={m.id}>
          <input ref={index === 0 ? first : undefined} type="radio" name={id} value={m.id} checked={selected === m.id}
            onClick={event => { if (lock.current) event.preventDefault(); }} onChange={() => edit(m.id)} />
          <span lang={view.authoringLocale}>{String.fromCharCode(65 + index)}. {m.text}</span>
        </label>)}
      </fieldset>
      <div className="situation-puzzle__hints" aria-live="polite" aria-relevant="additions">{view.hints.slice(0, state.hintLevel).map((m, i) =>
        <div key={m.id}><strong>Hint {i + 1} of 2</strong><p><LessonHint message={m} binding={context.ref.pack} /></p></div>)}</div>
      <div className="situation-puzzle__actions">
        <button className="situation-puzzle__primary" disabled={!selected || busy || !!retryAction} onClick={submit}>Check answer</button>
        {state.hintLevel < 2 && <button disabled={busy || !!retryAction} onClick={hint}>{state.hintLevel ? "Reveal a little more" : "Show hint"}</button>}
      </div>
    </>}
    {feedback && <div className="situation-puzzle__feedback">
      <h1 ref={feedbackHeading} tabIndex={-1}>{accepted ? "That meaning fits" : state.phase === "rejected" ? "Try again" : "Check your answer"}</h1>
      {message ? <RuntimeFeedback binding={context.ref.pack} message={message} accepted={accepted} guidance="Think about the word in the situation and compare the meanings." example={{ form: view.form.text, locale: view.locale, meaning: view.gloss, meaningLocale: "en" }} /> : <p>We couldn’t check this answer. Try again or return to the route.</p>}
      <button disabled={busy || !!retryAction} onClick={accepted ? proceed : retry}>{accepted ? "Continue" : "Retry"}</button>
    </div>}
    <p role="status" aria-live="polite">{busy ? "Saving progress." : notice}</p>
    {retryAction && <button disabled={busy} onClick={() => void run(retryAction)}>Retry saving progress</button>}
  </section>;
}
