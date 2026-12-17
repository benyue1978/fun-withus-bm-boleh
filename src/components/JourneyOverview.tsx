import type { DailyJourney, JourneyStop } from "../domain/daily-journey";

const day = (n: number) => "Lesson " + String(n).padStart(2, "0");
const labels: Record<JourneyStop["status"], string> = {
  upcoming: "Unavailable", "not-started": "Not started", "in-progress": "In progress",
  complete: "Complete", revised: "Earlier version available in history", unavailable: "Content unavailable",
};

export function JourneyArchive({ journey, onSelect, onReadStory, onToday }: {
  journey: DailyJourney; onSelect: (id: string) => void; onReadStory: (id: string) => void; onToday: () => void;
}) {
  return <section className="journey-archive">
    <p className="eyebrow">Learning history</p>
    <h1 tabIndex={-1}>Archive</h1>
    <p>Choose any lesson to start or revisit. Your progress stays with its content version.</p>
    <ol className="archive-list">
      {journey.stops.filter(s => s.status !== "upcoming").map(stop => <li key={stop.id}>
        <div><strong>{day(stop.ordinal)}</strong>
          <span className="archive-status">{labels[stop.status]} · {stop.completedSteps} / {stop.totalSteps} steps</span>
          {stop.earlierVersions > 0 && <span className="archive-status">{stop.earlierVersions} earlier version(s) retained</span>}</div>
        <button disabled={stop.status === "unavailable"} onClick={() => stop.status === "complete" ? onReadStory(stop.id) : onSelect(stop.id)}>
          {stop.status === "complete" ? "Read story" : stop.status === "in-progress" ? "Resume" : stop.status === "revised" ? "View new version" : "Open"} {day(stop.ordinal)}
        </button>
      </li>)}
    </ol>
    {!journey.stops.some(s => s.status !== "upcoming") && <p role="status">No editions have opened yet.</p>}
    <button onClick={onToday}>Back to today</button>
  </section>;
}

function WovenRoute() {
  return <svg className="woven-route" viewBox="0 0 280 240" preserveAspectRatio="xMidYMid slice"
    aria-hidden="true" focusable="false">
    <defs>
      <pattern id="weave-grid" width="8" height="8" patternUnits="userSpaceOnUse">
        <path d="M0 0H8 M0 4H8" stroke="#77a5a0" strokeWidth="0.7" opacity=".25" />
      </pattern>
      <pattern id="weave-diamonds" width="112" height="112" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
        <path d="M56 0L112 56 56 112 0 56Z" fill="none" stroke="#e8b84a" strokeWidth="8" />
        <path d="M56 18L94 56 56 94 18 56Z" fill="none" stroke="#82b4a8" strokeWidth="4" />
        <path d="M56 34L78 56 56 78 34 56Z" fill="#e8b84a" />
        <path d="M0 0L20 20 M92 92L112 112 M112 0L92 20 M20 92L0 112" stroke="#82b4a8" strokeWidth="5" />
      </pattern>
    </defs>
    <rect width="280" height="240" fill="#164852" />
    <rect width="280" height="240" fill="url(#weave-diamonds)" />
    <rect width="280" height="240" fill="url(#weave-grid)" />
  </svg>;
}

export function JourneyTodayDetails({ journey, onSelect, onReadStory, onReview, onArchive, onPractice }: {
  journey: DailyJourney; onSelect: (id: string) => void; onReadStory: (id: string) => void; onReview: () => void; onArchive: () => void;
  onPractice?: () => void;
}) {
  const { current, catchUp } = journey;
  const completed = journey.stops.filter(stop => stop.status === "complete").length;
  const start = Math.max(0, Math.min((current?.ordinal ?? 1) - 2, journey.stops.length - 3));
  const nearby = journey.stops.slice(start, start + 3);
  return <div className="learning-entry">
    <p className="entry-kicker">Malay learning game</p>
    <h1 tabIndex={-1}>{journey.packComplete ? "Route complete" : current ? "Your learning path" : "No lessons available"}</h1>
    <p className="entry-intro">Practice Malay in context, read a story and revisit words at your own pace.</p>
    {journey.clockMovedBackward && <p role="status">Device date {journey.deviceLocalDate}. The route keeps the last observed date.</p>}
    {!current && !journey.packComplete && <section className="route-note">
      <h2>No lessons available</h2><p>No lessons are available in this content pack.</p>
    </section>}
    {journey.packComplete && <section className="entry-complete"><p role="status">All lessons are complete.</p>
      <button className="primary-action" onClick={onArchive}>Revisit lessons</button>
      {onPractice && <button onClick={onPractice}>Practice by topic</button>}</section>}
    {current && <section className="entry-hero" aria-label="Current lesson">
      <div className="entry-hero-copy">
        <p className="entry-label">Current lesson</p><h2>{day(current.ordinal)}</h2>
        {current.storyTitle && <p className="entry-story">Story · <span lang="ms">{current.storyTitle}</span></p>}
        <p className="entry-status">{labels[current.status]} · {current.completedSteps} / {current.totalSteps} steps</p>
        {current.status === "revised" && <p role="status">Earlier progress is preserved. Start this version to continue.</p>}
        <button className="primary-action" disabled={current.status === "unavailable"} onClick={() => current.completedSteps === current.totalSteps
          ? onReadStory(current.id) : onSelect(current.id)}>
          {current.completedSteps === current.totalSteps ? "Open lesson story" : current.status === "in-progress" ? "Resume lesson"
            : current.status === "revised" ? "Start current version" : "Start lesson"}
        </button>
      </div>
      <WovenRoute />
    </section>}
    {current && <details className="entry-guide">
      <summary>How a lesson works</summary>
      <ol><li>Practice the language steps with hints and feedback.</li>
        <li>Open the linked story and select highlighted words for their meanings.</li>
        <li>Save words to Pocket and return to them in review.</li></ol>
    </details>}
    {current && <div className="entry-support">
      <section className="entry-sequence" aria-label="Route stops">
        <div className="entry-section-heading"><h2>Learning route</h2><span>{completed} / {journey.stops.length} complete</span></div>
        <div className="route-line">{nearby.map(stop => <div key={stop.id}
          className={stop.id === current.id ? "route-stop current-stop" : "route-stop"}>
          <span className="stop-dot" aria-hidden="true" />
          <span>{day(stop.ordinal)}{stop.id === current.id ? " · Current" : stop.status === "complete" ? " · Complete" : ""}</span>
        </div>)}</div>
        <button className="entry-link" onClick={onArchive}>View all lessons</button>
      </section>
      <section className="entry-review"><h2>Word review</h2><p role="status">{journey.dueCount} due</p>
        <button onClick={onReview}>Review due words</button></section>
    </div>}
    {!current && <section className="route-note"><h2>Due review</h2><p role="status">{journey.dueCount} due</p>
      <button onClick={onReview}>Review due words</button></section>}
    {catchUp && <section className="route-note"><h2>Catch up · {day(catchUp.ordinal)}</h2>
      <p>Your oldest incomplete stop remains available.</p>
      <button disabled={catchUp.status === "unavailable"} onClick={() => onSelect(catchUp.id)}>Open catch-up stop</button></section>}
  </div>;
}
