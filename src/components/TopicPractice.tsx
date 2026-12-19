import { useEffect, useRef, useState } from "react";
import type { DailyJourney } from "../domain/daily-journey";
import { matchesReviewModel } from "../domain/review-response";
import { samePracticeLesson, topicPracticeLessons, type TopicPracticeLesson, type PracticeRotation } from "../domain/topic-practice";
import { reviewSessionStore, type ReviewSourceProjection } from "../learner/review-session";
import type { JourneyBundleLoader } from "../learner/journey-overview";

type PracticeProjection = ReviewSourceProjection & { contentVersionRef: { id: string; checksum: string } };

export function TopicPractice({ projection, journey, titles, loadBundle, onExit, onReview, onPendingChange,
  recordPracticeError = (p, target, prompt) => reviewSessionStore.practiceError(p, target, prompt) }: {
  projection: unknown; journey: DailyJourney; titles?: Record<string, string>; loadBundle: JourneyBundleLoader;
  onExit: () => void; onReview: () => void; onPendingChange?: (pending: boolean) => void;
  recordPracticeError?: (projection: PracticeProjection, targetId: string, promptId: string) => Promise<void>;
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
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  // Replays rotate during this visit. Calendar rotation also works after reload.
  const replays = useRef(new Map<string, number>());
  const rotation = useRef<PracticeRotation | undefined>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { heading.current?.focus(); }, [active, index, phase]);
  const topics = [...new Map(lessons.map(l => [l.topicId, { title: l.topic, locale: l.topicLocale }])).entries()];
  const selectedTopic = topics.some(([id]) => id === topic) ? topic : topics[0]?.[0] ?? "";
  const prompt = active?.prompts[index];
  const reset = () => { setActive(null); setIndex(0); setReply(""); setPhase("answer"); setResult(""); setError(""); };
  const start = (lesson: TopicPracticeLesson) => {
    const key = JSON.stringify([journey.localDate, lesson.editionId]);
    const replay = replays.current.get(key) ?? 0;
    const selection = { localDate: journey.localDate, replay };
    const selected = topicPracticeLessons(projection, journey, titles, selection).find(l => l.editionId === lesson.editionId);
    if (!selected) { setError("This lesson is unavailable."); return; }
    replays.current.set(key, replay + 1);
    rotation.current = selection;
    setActive(selected); setIndex(0); setReply(""); setPhase("answer"); setResult(""); setError("");
  };
  const check = async () => {
    if (!active || !prompt || !reply.trim() || lock.current) return;
    lock.current = true; setBusy(true); setError("");
    try {
      const latest = await loadBundle();
      if (!mounted.current) return;
      const matching = topicPracticeLessons(latest.projection, journey, titles, rotation.current).find(l => l.editionId === active.editionId);
      if (!samePracticeLesson(active, matching)) {
        reset(); setError("This content version changed. Choose a lesson again."); return;
      }
      if (matchesReviewModel(reply, prompt.model)) {
        setResult("Your reply matches the model."); setPhase("feedback");
      } else setPhase("compare");
    } catch { if (mounted.current) setError("Practice could not be checked. Your progress is unchanged. Try again."); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  useEffect(() => {
    if (!busy && !pending) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy, pending]);
  const assess = async (fits: boolean) => {
    if (!active || !prompt || lock.current || (pending && fits)) return;
    if (fits) {
      setResult("You marked your reply as fitting the model."); setPhase("feedback"); return;
    }
    lock.current = true; setBusy(true); setError(""); onPendingChange?.(true);
    try {
      const latest = await loadBundle();
      if (!mounted.current) return;
      const matching = topicPracticeLessons(latest.projection, journey, titles, rotation.current).find(l => l.editionId === active.editionId);
      if (!samePracticeLesson(active, matching)) {
        if (reviewSessionStore.hasPending()) throw new Error("A review change is awaiting confirmation");
        reset(); setError("This content version changed. Choose a lesson again."); return;
      }
      await recordPracticeError(latest.projection as PracticeProjection, prompt.targetId, prompt.id);
      if (!mounted.current) return;
      setResult("You marked this for more practice. Review is scheduled for the next local day."); setPhase("feedback");
      setPending(false); onPendingChange?.(false);
    } catch {
      if (mounted.current) {
        const unresolved = reviewSessionStore.hasPending();
        setPending(unresolved); onPendingChange?.(unresolved);
        setError("The review change could not be confirmed. Try again.");
      }
    } finally { lock.current = false; if (mounted.current) { setBusy(false); onPendingChange?.(reviewSessionStore.hasPending()); } }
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
        <p>Try a new situation from a completed lesson. Errors schedule a review for the next local day.</p></div>
      {topics.length ? <>
        <label>Topic<select value={selectedTopic} onChange={e => setTopic(e.target.value)}>
          {topics.map(([id, topic]) => <option key={id} value={id} lang={topic.locale}>{topic.title}</option>)}
        </select></label>
        <ul className="archive-list">{lessons.filter(l => l.topicId === selectedTopic).map(l => <li key={l.editionId}>
          <strong lang={l.titleLocale}>{l.title}</strong><button className="practice-secondary" aria-label={"Start challenge: " + l.title} onClick={() => start(l)}>Start challenge</button>
        </li>)}</ul>
      </> : <p role="status">Complete a lesson to unlock topic challenges.</p>}
      {error && <p role="alert">{error}</p>}
    </> : phase === "complete" ? <>
      <h1 ref={heading} tabIndex={-1}>Challenge complete</h1>
      <p role="status">You practiced {active.prompts.length} situations. Errors have been scheduled for review.</p>
      <button className="primary-action" onClick={() => start(active)}>Replay challenge</button>
      <button onClick={reset}>Choose another challenge</button>
    </> : prompt && <>
      <h1 ref={heading} tabIndex={-1}>{phase === "compare" ? "Compare your reply" : phase === "feedback" ? "Practice feedback" : "A new situation"}</h1>
      <p><span lang={active.topicLocale}>{active.topic}</span> · {index + 1} / {active.prompts.length}</p>
      <div className="practice-progress" aria-hidden="true">{active.prompts.map((p, i) =>
        <span key={p.id} className={i <= index ? "is-filled" : ""} />)}</div>
      <div className="practice-card"><p className="practice-context" lang={active.authoringLocale}>{prompt.context}</p>
      {phase === "answer" && <form onSubmit={e => { e.preventDefault(); void check(); }}>
        <label>Your reply<textarea lang={active.learningLocale} value={reply} onChange={e => setReply(e.target.value)} disabled={busy} /></label>
        <button className="primary-action" disabled={busy || !reply.trim()}>Check answer</button>
      </form>}
      {phase === "compare" && <>
        <p>Your reply</p><p lang={active.learningLocale}>{reply}</p><p>Model reply</p><p lang={active.learningLocale}>{prompt.model}</p>
        <p>Does your reply fit the situation?</p>
        <button disabled={busy || pending} onClick={() => void assess(true)}>It fits</button> <button disabled={busy} onClick={() => void assess(false)}>{pending ? "Retry review change" : "Needs practice"}</button>
        <button disabled={busy || pending} onClick={() => setPhase("answer")}>Edit reply</button>
      </>}
      {phase === "feedback" && <>
        <p role="status">{result}</p><p lang={active.learningLocale}>{prompt.model}</p>
        <button className="primary-action" onClick={next}>Continue</button>
      </>}
      </div>
      {error && <p role="alert">{error}</p>}
      <button className="practice-secondary" disabled={busy || pending} onClick={reset}>Choose another challenge</button>
    </>}
    <div className="practice-actions">
      <button className="practice-secondary" disabled={busy || pending} onClick={onReview}>Review due words</button>
      <button className="practice-secondary" disabled={busy || pending} onClick={onExit}>Back to today</button>
    </div>
  </section>;
}
