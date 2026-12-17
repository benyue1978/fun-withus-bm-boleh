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

export function JourneyTodayDetails({ journey, onSelect, onReadStory, onReview, onArchive }: {
  journey: DailyJourney; onSelect: (id: string) => void; onReadStory: (id: string) => void; onReview: () => void; onArchive: () => void;
}) {
  const { current, catchUp } = journey;
  const start = Math.max(0, Math.min((current?.ordinal ?? 1) - 2, journey.stops.length - 3));
  const nearby = journey.stops.slice(start, start + 3);
  return <>
    <p className="eyebrow">Learn · {current ? day(current.ordinal) + " / " + journey.stops.length : "Learning path"}</p>
    <h1 tabIndex={-1}>{journey.packComplete ? "Route complete" : current ? "Your learning path" : "No lessons available"}</h1>
    <p className="page-intro">Start at your own pace. Continue whenever you are ready.</p>
    {journey.clockMovedBackward && <p role="status">Device date {journey.deviceLocalDate}. The route keeps the last observed date.</p>}
    {!current && !journey.packComplete && <div className="today-grid">
      <section className="route-track" aria-label="Route stops"><div className="route-line">
        {nearby.map(stop => <div className="route-stop" key={stop.id}><span className="stop-dot" aria-hidden="true" />
          <span>{day(stop.ordinal)} · Unavailable</span></div>)}
      </div></section>
      <section className="mission"><p className="eyebrow">Route preview</p><h2>First stop</h2>
        <p>No lessons are available.</p>
      </section>
    </div>}
    {journey.packComplete && <section className="route-note"><p role="status">All lessons are complete.</p>
      <button className="primary-action" onClick={onArchive}>Revisit lessons</button></section>}
    {current && <div className="today-grid">
      <section className="route-track" aria-label="Route stops">
        <div className="route-line">{nearby.map(stop => <div key={stop.id}
          className={stop.id === current.id ? "route-stop current-stop" : "route-stop"}>
          <span className="stop-dot" aria-hidden="true" />
          <span>{day(stop.ordinal)}{stop.id === current.id ? " · Current" : stop.status === "upcoming" ? " · Unavailable" : ""}</span>
        </div>)}</div>
      </section>
      <section className="mission">
        <p className="eyebrow">Current lesson</p><h2>{day(current.ordinal)}</h2>
        <p>{labels[current.status]} · {current.completedSteps} / {current.totalSteps} steps</p>
        <p>Complete the language steps and open the linked story.</p>
        {current.status === "revised" && <p role="status">Earlier progress is preserved. Start this version to continue.</p>}
        <button className="primary-action" disabled={current.status === "unavailable"} onClick={() => current.completedSteps === current.totalSteps
          ? onReadStory(current.id) : onSelect(current.id)}>
          {current.completedSteps === current.totalSteps ? "Open lesson story" : current.status === "in-progress" ? "Resume lesson"
            : current.status === "revised" ? "Start current version" : "Start lesson"}
        </button>
      </section>
    </div>}
    {catchUp && <section className="route-note"><h2>Catch up · {day(catchUp.ordinal)}</h2>
      <p>Your oldest incomplete stop remains available.</p>
      {catchUp.status === "unavailable" && <p role="status">This stop’s content is unavailable.</p>}
      <button disabled={catchUp.status === "unavailable"} onClick={() => onSelect(catchUp.id)}>Open catch-up stop</button></section>}
    <section className="route-note"><h2>Due review</h2><p role="status">{journey.dueCount} due</p>
      <button onClick={onReview}>Review due words</button></section>
  </>;
}
