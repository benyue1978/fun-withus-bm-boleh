import { useState } from "react";
import type { DailyJourney } from "../domain/daily-journey";

export interface StoryTopic {
  editionId: string;
  title: string;
  topics: string[];
  versionId: string;
  checksum: string;
}

/** Topics use the linked lesson's target labels within the current projection. */
export function storyTopics(projection: unknown, journey: DailyJourney): StoryTopic[] {
  const p = projection as {
    contentVersionRef: { id: string; checksum: string };
    editions: { id: string; sparkId: string; puzzleInstanceId: string; arcId?: string | null }[];
    sparks: { id: string; editionId: string; title: string }[];
    puzzles: { id: string; editionId: string; steps: { targetId: string }[] }[];
    targets: { id: string; kind?: string; register?: string[] }[];
  };
  if (!p?.contentVersionRef || !Array.isArray(p.editions) || !Array.isArray(p.sparks)
    || !Array.isArray(p.puzzles) || !Array.isArray(p.targets)) return [];
  return journey.stops.filter(s => s.status === "complete").flatMap(stop => {
    const editions = p.editions.filter(e => e.id === stop.id);
    if (editions.length !== 1) return [];
    const edition = editions[0];
    const sparks = p.sparks.filter(s => s.id === edition.sparkId && s.editionId === edition.id);
    const puzzles = p.puzzles.filter(x => x.id === edition.puzzleInstanceId && x.editionId === edition.id);
    if (sparks.length !== 1 || puzzles.length !== 1 || !sparks[0].title) return [];
    const topics = [...new Set(puzzles[0].steps.flatMap(step => {
      const t = p.targets.filter(target => target.id === step.targetId);
      const label = t.length === 1 && t[0].kind;
      return label ? [label] : [];
    }))];
    if (edition.arcId) topics.unshift(edition.arcId.replace(/^arc-/, "Arc "));
    return [{ editionId: edition.id, title: sparks[0].title, topics,
      versionId: p.contentVersionRef.id, checksum: p.contentVersionRef.checksum }];
  });
}

export function StoryDiscovery({ stories, onRead, onPocket, offline, failed, onRetry }: {
  stories: StoryTopic[]; onRead: (story: StoryTopic) => void; onPocket: () => void;
  offline: boolean; failed: boolean; onRetry: () => void;
}) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const topics = [...new Set(stories.flatMap(s => s.topics))].sort();
  const matches = stories.filter(s => (!topic || s.topics.includes(topic))
    && [s.title, ...s.topics].join(" ").toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <section className="story-discovery">
    <p className="eyebrow">Reading library</p>
    <h1 tabIndex={-1}>Explore stories</h1>
    <p>Browse stories from completed lessons and find words to save in Pocket.</p>
    {offline && <p role="status">You are offline. Available downloaded stories can still be read.</p>}
    {failed ? <><p role="alert">Stories could not be loaded. Your saved phrases are preserved.</p>
      <button onClick={onRetry}>Try again</button></> : <>
      <label>Search stories<input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <label>Topic<select value={topic} onChange={e => setTopic(e.target.value)}>
        <option value="">All topics</option>{topics.map(t => <option key={t}>{t}</option>)}
      </select></label>
      <p role="status">{matches.length} stories found</p>
      {matches.length ? <ul className="archive-list">{matches.map(s => <li key={s.editionId}>
        <div><strong lang="ms">{s.title}</strong>{s.topics.length > 0 && <span className="archive-status">{s.topics.join(" · ")}</span>}</div>
        <button onClick={() => onRead(s)}>Read story</button>
      </li>)}</ul> : <p>{stories.length ? "No stories match your search." : "Complete a lesson to unlock its story."}</p>}
      {(query || topic) && <button onClick={() => { setQuery(""); setTopic(""); }}>Clear filters</button>}
    </>}
    <button onClick={onPocket}>Open saved phrases</button>
  </section>;
}
