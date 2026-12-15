import { useEffect, useRef, useState, type FormEvent } from "react";
import { firstStop, submitFirstStop, type FirstStopChoice, type FirstStopFeedback, type SubmitFirstStop } from "./first-stop";

type Props = {
  onFeedback: (feedback: FirstStopFeedback) => void;
  onExit: () => void;
  submit?: SubmitFirstStop;
};

/** The VS-02 integration point for the situation choice and feedback. */
export function FirstStopPuzzle({ onFeedback, onExit, submit = submitFirstStop }: Props) {
  const [choice, setChoice] = useState<FirstStopChoice | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!choice || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const result = await submit(choice);
      if (mounted.current) onFeedback(result);
    } catch {
      if (mounted.current) setError("Your answer could not be checked. Try again.");
    } finally {
      if (mounted.current) setSubmitting(false);
    }
  }

  return <>
    <button className="text-button" onClick={onExit}>← Back to Today</button>
    <p className="eyebrow">Day 01 · Step 1 of 5</p>
    <h1 tabIndex={-1}>A morning greeting</h1>
    <section className="scenario-slip" aria-label="Situation">
      <span className="eyebrow">Situation</span>
      <p>{firstStop.scenario}</p>
    </section>
    <form onSubmit={handleSubmit}>
      <fieldset disabled={submitting}>
        <legend>{firstStop.question}</legend>
        <div className="choice-list">
          {firstStop.choices.map((option, index) => <label className="choice-row" key={option.id}>
            <input type="radio" name="first-stop-choice" value={option.id} checked={choice === option.id}
              onChange={() => { setChoice(option.id); setError(""); }} />
            <span className="choice-letter" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
            <span lang="ms">{option.label}</span>
          </label>)}
        </div>
      </fieldset>
      {error && <p className="journey-error" role="alert">{error}</p>}
      <button className="primary-action" type="submit" disabled={!choice || submitting}>
        {submitting ? "Checking answer…" : "Check answer"}
      </button>
      <p className="visually-hidden" role="status">{submitting ? "Checking answer." : ""}</p>
    </form>
  </>;
}
