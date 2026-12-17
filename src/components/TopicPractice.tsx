import { useEffect, useRef, useState } from "react";
import type { DailyJourney } from "../domain/daily-journey";
import { matchesReviewModel } from "../domain/review-response";
import { samePracticeLesson, topicPracticeLessons, type TopicPracticeLesson } from "../domain/topic-practice";
import type { JourneyBundleLoader } from "../learner/journey-overview";

export function TopicPractice({ projection, journey, titles, loadBundle, onExit, onReview }: {
  projection: unknown; journey: DailyJourney; titles?: Record<string, string>; loadBundle: JourneyBundleLoader;
  onExit: () => void; onReview: () => void;
}) {
  const lessons = topicPracticeLessons(projection, journey, titles);
  const [topic, setTopic] = useState("");
  const [active, setActive] = useState<TopicPracticeLesson | null>(null);
  const [index, setIndex] = useState(0);
  const [reply, setReply] = useState("");
  const [phase, setPhase] = useState<"answer" | "compare" | "feedback" | "complete">("answer");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { heading.current?.focus(); }, [active, index, phase]);
  const topics = [...new Map(lessons.map(l => [l.topicId, l.topic])).entries()];
  const selectedTopic = topics.some(([id]) => id === topic) ? topic : topics[0]?.[0] ?? "";
  const prompt = active?.prompts[index];
  const reset = () => { setActive(null); setIndex(0); setReply(""); setPhase("answer"); setResult(""); setError(""); };
  const start = (lesson: TopicPracticeLesson) => {
    setActive(lesson); setIndex(0); setReply(""); setPhase("answer"); setResult(""); setError("");
  };
  const check = async () => {
    if (!active || !prompt || !reply.trim() || lock.current) return;
    lock.current = true; setBusy(true); setError("");
    try {
      const latest = await loadBundle();
      if (!mounted.current) return;
      const matching = topicPracticeLessons(latest.projection, journey, titles).find(l => l.editionId === active.editionId);
      if (!samePracticeLesson(active, matching)) {
        reset(); setError("This content version changed. Choose a lesson again."); return;
      }
      if (matchesReviewModel(reply, prompt.model)) {
        setResult("Your reply matches the model."); setPhase("feedback");
      } else setPhase("compare");
    } catch { if (mounted.current) setError("Practice could not be checked. Your progress is unchanged. Try again."); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  const assess = (fits: boolean) => {
    setResult(fits ? "You marked your reply as fitting the model." : "You marked this for more practice.");
    setPhase("feedback");
  };
  const next = () => {
    setReply(""); setError(""); setResult("");
    if (active && index + 1 < active.prompts.length) { setIndex(index + 1); setPhase("answer"); }
    else setPhase("complete");
  };
  return <section className="topic-practice">
    <p className="eyebrow">Extra practice</p>
    {!active ? <>
      <div className="practice-intro"><h1 ref={heading} tabIndex={-1}>Practice by topic</h1>
        <p>Try a new situation from a completed lesson. This practice leaves your scheduled reviews unchanged.</p></div>
      {topics.length ? <>
        <label>Topic<select value={selectedTopic} onChange={e => setTopic(e.target.value)}>
          {topics.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
        </select></label>
        <ul className="archive-list">{lessons.filter(l => l.topicId === selectedTopic).map(l => <li key={l.editionId}>
          <strong lang="ms">{l.title}</strong><button className="practice-secondary" onClick={() => start(l)}>Start challenge</button>
        </li>)}</ul>
      </> : <p role="status">Complete a lesson to unlock topic challenges.</p>}
      {error && <p role="alert">{error}</p>}
    </> : phase === "complete" ? <>
      <h1 ref={heading} tabIndex={-1}>Challenge complete</h1>
      <p role="status">You practiced {active.prompts.length} situations. Scheduled reviews are unchanged.</p>
      <button className="primary-action" onClick={reset}>Choose another challenge</button>
    </> : prompt && <>
      <h1 ref={heading} tabIndex={-1}>{phase === "compare" ? "Compare your reply" : phase === "feedback" ? "Practice feedback" : "A new situation"}</h1>
      <p>{active.topic} · {index + 1} / {active.prompts.length}</p>
      <div className="practice-progress" aria-hidden="true">{active.prompts.map((p, i) =>
        <span key={p.id} className={i <= index ? "is-filled" : ""} />)}</div>
      <div className="practice-card"><p className="practice-context">{prompt.context}</p>
      {phase === "answer" && <form onSubmit={e => { e.preventDefault(); void check(); }}>
        <label>Your reply<textarea value={reply} onChange={e => setReply(e.target.value)} disabled={busy} /></label>
        <button className="primary-action" disabled={busy || !reply.trim()}>Check answer</button>
      </form>}
      {phase === "compare" && <>
        <p>Your reply</p><p>{reply}</p><p>Model reply</p><p lang="ms">{prompt.model}</p>
        <p>Does your reply fit the situation?</p>
        <button onClick={() => assess(true)}>It fits</button> <button onClick={() => assess(false)}>Needs practice</button>
        <button onClick={() => setPhase("answer")}>Edit reply</button>
      </>}
      {phase === "feedback" && <>
        <p role="status">{result}</p><p lang="ms">{prompt.model}</p>
        <button className="primary-action" onClick={next}>Continue</button>
      </>}
      </div>
      {error && <p role="alert">{error}</p>}
      <button className="practice-secondary" disabled={busy} onClick={reset}>Choose another challenge</button>
    </>}
    <div className="practice-actions">
      <button className="practice-secondary" disabled={busy} onClick={onReview}>Review due words</button>
      <button className="practice-secondary" disabled={busy} onClick={onExit}>Back to today</button>
    </div>
  </section>;
}
