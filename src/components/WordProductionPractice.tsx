import { useEffect, useRef, useState } from "react";
import type { MorphologyLesson } from "../domain/morphology-practice";
import { matchesWordForm, normalizeWordForm } from "../domain/word-production";
import "./MorphologyPractice.css";

export function WordProductionPractice({ lesson }: { lesson: MorphologyLesson }) {
  const [index, setIndex] = useState(0);
  const [reply, setReply] = useState("");
  const [phase, setPhase] = useState<"answer" | "match" | "compare" | "model" | "done">("answer");
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const feedbackHeading = useRef<HTMLHeadingElement>(null);
  const focus = useRef<"input" | "heading" | "feedback" | null>(null);
  useEffect(() => {
    if (focus.current === "input") input.current?.focus();
    if (focus.current === "heading") heading.current?.focus();
    if (focus.current === "feedback") feedbackHeading.current?.focus();
    focus.current = null;
  }, [index, phase]);
  if (!lesson.examples.length) return null;
  const example = lesson.examples[index];
  const root = lesson.kind === "root-affix";
  const comparison = !root && normalizeWordForm(reply).replaceAll("-", "") === normalizeWordForm(example.form).replaceAll("-", "")
    ? "Check the hyphen between the repeated words."
    : root && matchesWordForm(reply, example.base)
      ? "You entered the base word. Apply the affix pattern to form the model."
      : root ? "Compare the prefix and suffix with the model and the shown pattern."
        : "Compare both repeated parts with the model.";
  const retry = () => { focus.current = "input"; setReply(""); setPhase("answer"); };
  const next = () => {
    focus.current = "heading"; setReply("");
    if (index + 1 < lesson.examples.length) { setIndex(index + 1); setPhase("answer"); }
    else setPhase("done");
  };
  return <details className="situation-puzzle__scene morphology-practice">
    <summary>Build the word</summary>
    {phase === "done" ? <>
      <h3 ref={heading} tabIndex={-1}>Word building complete</h3>
      <button onClick={() => { focus.current = "heading"; setIndex(0); setPhase("answer"); }}>Practice again</button>
    </> : <>
      <h3 ref={heading} tabIndex={-1}>Word {index + 1} of {lesson.examples.length}</h3>
      <p>Type the Malay form for this meaning.</p>
      <p><strong>{example.meaning}</strong></p>
      <p>Base word · <strong lang="ms">{example.base}</strong></p>
      <p>{root ? <>Affix pattern · <strong>{example.affix}</strong></> : "Repeat the base using a hyphen."}</p>
      {phase === "answer" ? <form onSubmit={event => {
        event.preventDefault();
        if (reply.trim()) { focus.current = "feedback"; setPhase(matchesWordForm(reply, example.form) ? "match" : "compare"); }
      }}>
        <label>Malay word <input ref={input} lang="ms" value={reply} onChange={event => setReply(event.target.value)}
          autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={100} /></label>
        <button disabled={!reply.trim()}>Check word</button>
        <button type="button" onClick={() => { focus.current = "feedback"; setPhase("model"); }}>Show model</button>
      </form> : <>
        <h4 ref={feedbackHeading} tabIndex={-1}>{phase === "compare" ? "Your word differs from the model" : "Model form"}</h4>
        <p><strong lang="ms">{example.form}</strong></p>
        <div className="word-production-actions"><button onClick={retry}>Try again</button>
        <button onClick={next}>{index + 1 < lesson.examples.length ? "Next word" : "Finish word building"}</button></div>
        <p>References: {example.references.map((reference, i) => <span key={reference.url}>
          {i > 0 && " · "}<a href={reference.url} target="_blank" rel="noopener noreferrer">{reference.label}</a>
        </span>)}</p>
      </>}
      {phase !== "answer" && <p role="status" aria-live="polite">{phase === "match" ? "Your word matches the model."
        : phase === "compare" ? comparison : "The model is shown. You can try again."}</p>}
    </>}
  </details>;
}
