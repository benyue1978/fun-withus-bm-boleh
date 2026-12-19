import type { DailyJourney, JourneyStop } from "../domain/daily-journey";
import missionStreet from "../assets/mission-street.svg";

const day = (n: number) => "Lesson " + String(n).padStart(2, "0");
const labels: Record<JourneyStop["status"], string> = {
  upcoming: "Not yet available", "not-started": "Not started", "in-progress": "In progress",
  complete: "Complete", revised: "Earlier version available in history", unavailable: "Content unavailable",
};

export function JourneyArchive({ journey, onSelect, onReadStory, onToday, topicTitles = {} }: {
  journey: DailyJourney; onSelect: (id: string) => void; onReadStory: (id: string) => void; onToday: () => void;
  topicTitles?: Record<string, string>;
}) {
  const groups = new Map<string, { title: string; stops: JourneyStop[] }>();
  for (const stop of journey.stops.filter(s => s.status !== "upcoming")) {
    const arc = stop.arcId && Object.hasOwn(topicTitles, stop.arcId) ? stop.arcId : "";
    const synthesis = !stop.arcId && stop.editionType === "synthesis";
    const key = synthesis ? "synthesis" : arc ? "arc:" + arc : "other";
    const group = groups.get(key) ?? { title: synthesis ? "Synthesis" : arc ? topicTitles[arc] : "Other lessons", stops: [] };
    group.stops.push(stop);
    groups.set(key, group);
  }
  const firstGroup = groups.keys().next().value;
  return <section className="journey-archive">
    <p className="eyebrow">Learning history</p>
    <h1 tabIndex={-1}>Archive</h1>
    <p>Choose any lesson to start or revisit. Your progress stays with its content version.</p>
    <div className="archive-groups">
      {[...groups.entries()].map(([key, group]) => {
        const hasCurrent = group.stops.some(stop => stop.id === journey.current?.id);
        const currentGroupExists = [...groups.values()].some(g => g.stops.some(stop => stop.id === journey.current?.id));
        const completed = group.stops.filter(stop => stop.status === "complete").length;
        return <details className="archive-group" key={key} open={hasCurrent || (!currentGroupExists && key === firstGroup) || undefined}>
          <summary><strong>{group.title}</strong><span>{completed} / {group.stops.length} complete{hasCurrent ? " · Current lesson" : ""}</span></summary>
          <ol className="archive-list">
            {group.stops.map(stop => <li key={stop.id} value={stop.ordinal}>
              <div><strong>{day(stop.ordinal)}</strong>
                <span className="archive-status">{labels[stop.status]} · {stop.completedSteps} / {stop.totalSteps} steps</span>
                {stop.id === journey.current?.id && <span className="archive-status">Current lesson</span>}
                {stop.earlierVersions > 0 && <span className="archive-status">{stop.earlierVersions} earlier version(s) retained</span>}</div>
              <button disabled={stop.status === "unavailable"} onClick={() => stop.status === "complete" ? onReadStory(stop.id) : onSelect(stop.id)}>
                {stop.status === "complete" ? "Read story" : stop.status === "in-progress" ? "Resume" : stop.status === "revised" ? "View new version" : "Open"} {day(stop.ordinal)}
              </button>
            </li>)}
          </ol>
        </details>;
      })}
    </div>
    {!groups.size && <p role="status">No editions have opened yet.</p>}
    <button onClick={onToday}>Back to today</button>
  </section>;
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
    <p className="entry-kicker">Language learning game</p>
    <h1 tabIndex={-1}>{journey.packComplete ? "Route complete" : current ? "Your learning path" : "No lessons available"}</h1>
    <p className="entry-intro">Practice the language in context, read a story and revisit words at your own pace.</p>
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
        {current.storyTitle && <p className="entry-story">Story · <span lang={current.storyLocale}>{current.storyTitle}</span></p>}
        <p className="entry-status">{labels[current.status]} · {current.completedSteps} / {current.totalSteps} steps</p>
        {current.status === "revised" && <p role="status">Earlier progress is preserved. Start this version to continue.</p>}
        <button className="primary-action" disabled={current.status === "unavailable"} onClick={() => current.completedSteps === current.totalSteps
          ? onReadStory(current.id) : onSelect(current.id)}>
          {current.status === "unavailable" ? "Content unavailable" : current.completedSteps === current.totalSteps ? "Open lesson story" : current.status === "in-progress" ? "Resume lesson"
            : current.status === "revised" ? "Start current version" : "Start lesson"}
        </button>
      </div>
      <div className="mission-scene" aria-hidden="true">
        <img src={missionStreet} alt="" />
        <span className="mission-scene-index">{String(current.ordinal).padStart(2, "0")}</span>
      </div>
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
          className={stop.id === current.id ? "route-stop current-stop" : stop.status === "complete" ? "route-stop completed-stop" : "route-stop"}
          aria-current={stop.id === current.id ? "step" : undefined}>
          <span className="stop-dot" aria-hidden="true">{stop.status === "complete" ? "✓" : String(stop.ordinal).padStart(2, "0")}</span>
          <span className="route-stop-label"><span>{day(stop.ordinal)}</span>{" "}
            <span>{stop.id === current.id ? "Current" : labels[stop.status]}</span></span>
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
