import { useState } from "react";
import type { DailyJourney } from "../domain/daily-journey";

export interface StoryTopic {
  editionId: string;
  title: string;
  topics: string[];
  versionId: string;
  checksum: string;
  searchText?: string;
}

/** Topics use the linked lesson's target labels within the current projection. */
export function storyTopics(projection: unknown, journey: DailyJourney, topicTitles: Record<string, string> = {}): StoryTopic[] {
  const p = projection as {
    contentVersionRef: { id: string; checksum: string };
    editions: { id: string; sparkId: string; puzzleInstanceId: string; arcId?: string | null }[];
    sparks: { id: string; editionId: string; title: string; body?: string; highlightRefIds?: string[] }[];
    puzzles: { id: string; editionId: string; steps: { targetId: string }[] }[];
    targets: { id: string; forms?: string[]; glosses?: { text: string }[] }[];
    highlightRefs?: { id: string; sparkId: string; targetId: string }[];
  };
  if (!p?.contentVersionRef || !Array.isArray(p.editions) || !Array.isArray(p.sparks)
    || !Array.isArray(p.puzzles) || !Array.isArray(p.targets)
    || ![p.editions, p.sparks, p.puzzles, p.targets].every(items => items.every(item => item && typeof item === "object"))
    || typeof p.contentVersionRef.id !== "string" || typeof p.contentVersionRef.checksum !== "string") return [];
  return journey.stops.filter(s => s.status === "complete").flatMap(stop => {
    const editions = p.editions.filter(e => e.id === stop.id);
    if (editions.length !== 1) return [];
    const edition = editions[0];
    const sparks = p.sparks.filter(s => s.id === edition.sparkId && s.editionId === edition.id);
    const puzzles = p.puzzles.filter(x => x.id === edition.puzzleInstanceId && x.editionId === edition.id);
    if (sparks.length !== 1 || puzzles.length !== 1 || !sparks[0].title) return [];
    const title = edition.arcId && Object.hasOwn(topicTitles, edition.arcId) ? topicTitles[edition.arcId] : undefined;
    const topics = title ? [title] : [];
    const spark = sparks[0];
    const labels: string[] = [];
    // Only index labels explicitly linked to this story in the learner projection.
    if (spark.highlightRefIds !== undefined) {
      if (!Array.isArray(spark.highlightRefIds) || !Array.isArray(p.highlightRefs)
        || new Set(spark.highlightRefIds).size !== spark.highlightRefIds.length) return [];
      for (const id of spark.highlightRefIds) {
        const refs = p.highlightRefs.filter(r => r && r.id === id && r.sparkId === spark.id);
        if (refs.length !== 1) return [];
        const targets = p.targets.filter(t => t && t.id === refs[0].targetId);
        if (targets.length !== 1) return [];
        const target = targets[0];
        if (target.forms !== undefined && !Array.isArray(target.forms)
          || target.glosses !== undefined && !Array.isArray(target.glosses)) return [];
        labels.push(...(target.forms ?? []).filter((v): v is string => typeof v === "string"),
          ...(target.glosses ?? []).flatMap(g => g && typeof g.text === "string" ? [g.text] : []));
      }
    }
    const searchText = [typeof spark.body === "string" ? spark.body : "", ...labels].join(" ");
    return [{ editionId: edition.id, title: spark.title, topics,
      ...(searchText.trim() ? { searchText } : {}),
      versionId: p.contentVersionRef.id, checksum: p.contentVersionRef.checksum }];
  });
}

/** Fold accents and compatibility forms consistently across input and content. */
export function normalizeStorySearch(value: string): string {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/gu, " ").trim();
}

export function StoryDiscovery({ stories, onRead, onPocket, offline, failed, onRetry }: {
  stories: StoryTopic[]; onRead: (story: StoryTopic) => void; onPocket: () => void;
  offline: boolean; failed: boolean; onRetry: () => void;
}) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const topics = [...new Set(stories.flatMap(s => s.topics))].sort();
  const terms = normalizeStorySearch(query).split(" ").filter(Boolean);
  const matches = stories.filter(s => (!topic || s.topics.includes(topic))
    && terms.every(term => normalizeStorySearch([s.title, ...s.topics, s.searchText ?? ""].join(" ")).includes(term)));
  return <section className="story-discovery">
    <p className="eyebrow">Reading library</p>
    <h1 tabIndex={-1}>Explore stories</h1>
    <p>Browse stories from completed lessons and find words to save in Pocket.</p>
    {offline && <p role="status">You are offline. Available downloaded stories can still be read.</p>}
    {failed ? <><p role="alert">Stories could not be loaded. Your saved phrases are preserved.</p>
      <button onClick={onRetry}>Try again</button></> : <>
      <label>Search stories<input type="search" aria-describedby="story-search-help" value={query} onChange={e => setQuery(e.target.value)} /></label>
      <p id="story-search-help">Search titles, story text, linked words or meanings.</p>
      <label>Topic<select value={topic} onChange={e => setTopic(e.target.value)}>
        <option value="">All topics</option>{topics.map(t => <option key={t}>{t}</option>)}
      </select></label>
      <p role="status">{matches.length} {matches.length === 1 ? "story" : "stories"} found</p>
      {matches.length ? <ul className="archive-list">{matches.map(s => <li key={s.editionId}>
        <div><strong lang="ms">{s.title}</strong>{s.topics.length > 0 && <span className="archive-status">{s.topics.join(" · ")}</span>}</div>
        <button aria-label={"Read story: " + s.title} onClick={() => onRead(s)}>Read story</button>
      </li>)}</ul> : <p>{stories.length ? "No stories match your search." : "Complete a lesson to unlock its story."}</p>}
      {(query || topic) && <button onClick={() => { setQuery(""); setTopic(""); }}>Clear filters</button>}
    </>}
    <button onClick={onPocket}>Open saved phrases</button>
  </section>;
}
