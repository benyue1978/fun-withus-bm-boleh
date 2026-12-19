import { storyTitleLocale } from "../domain/content-locale";
import { useState } from "react";
import type { DailyJourney } from "../domain/daily-journey";

export interface StoryTopic {
  editionId: string;
  title: string;
  locale?: string;
  topics: string[];
  versionId: string;
  checksum: string;
  searchText?: string;
  searchParts?: string[];
  searchPartLocales?: (string | undefined)[];
}

/** Topics use the linked lesson's target labels within the current projection. */
export function storyTopics(projection: unknown, journey: DailyJourney, topicTitles: Record<string, string> = {}): StoryTopic[] {
  const p = projection as {
    contentVersionRef: { id: string; checksum: string };
    editions: { id: string; sparkId: string; puzzleInstanceId: string; editionType?: string; arcId?: string | null }[];
    sparks: { id: string; editionId: string; title: string; body?: string; highlightRefIds?: string[] }[];
    puzzles: { id: string; editionId: string; learningLocale?: string; authoringLocale?: string; steps: { targetId: string }[] }[];
    targets: { id: string; forms?: string[]; glosses?: { text: string; locale?: string }[] }[];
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
    const labels: { text: string; locale?: string }[] = [];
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
        labels.push(...(target.forms ?? []).filter((v): v is string => typeof v === "string")
          .map(text => ({ text, locale: puzzles[0].learningLocale })),
          ...(target.glosses ?? []).flatMap(g => g && typeof g.text === "string" ? [{ text: g.text, locale: g.locale }] : []));
      }
    }
    const parts = [{ text: typeof spark.body === "string" ? spark.body : "", locale: puzzles[0].learningLocale }, ...labels];
    const searchText = parts.map(part => part.text).join(" ");
    return [{ editionId: edition.id, title: spark.title, ...(storyTitleLocale(p.contentVersionRef.checksum, edition.id) ? { locale: storyTitleLocale(p.contentVersionRef.checksum, edition.id) } : {}), topics,
      ...(searchText.trim() ? { searchText, searchParts: parts.filter(part => Boolean(part.text)).map(part => part.text),
        searchPartLocales: parts.filter(part => Boolean(part.text)).map(part => part.locale) } : {}),
      versionId: p.contentVersionRef.id, checksum: p.contentVersionRef.checksum }];
  });
}

/** Fold accents and compatibility forms consistently across input and content. */
export function normalizeStorySearch(value: string): string {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/ς/gu, "σ").replace(/\s+/gu, " ").trim();
}

/** Map folded search offsets back to whole original characters for safe highlighting. */
function localizedStorySnippets(parts: string[], terms: string[]): { segments: { text: string; marked: boolean }[]; partIndex: number }[] {
  if (!terms.length) return [];
  const snippets: { segments: { text: string; marked: boolean }[]; partIndex: number }[] = [];
  const covered = new Set<string>();
  for (const [partIndex, part] of parts.entries()) {
    const units = [...part.matchAll(/\P{M}\p{M}*|\p{M}+/gu)];
    let folded = "";
    const offsets: { start: number; end: number }[] = [];
    for (const unit of units) {
      const normalized = unit[0].normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/ς/gu, "σ");
      for (const char of normalized.split("")) {
        if (/\s/u.test(char) && folded.endsWith(" ")) continue;
        folded += /\s/u.test(char) ? " " : char;
        offsets.push({ start: unit.index, end: unit.index + unit[0].length });
      }
    }
    const ranges: { start: number; end: number; term: string }[] = [];
    for (const term of terms.filter(Boolean)) {
      let index = folded.indexOf(term);
      while (index >= 0) {
        ranges.push({ start: offsets[index].start, end: offsets[index + term.length - 1].end, term });
        index = folded.indexOf(term, index + term.length);
      }
    }
    ranges.sort((a, b) => a.start - b.start || a.end - b.end);
    let first = ranges.find(r => !covered.has(r.term));
    while (first && snippets.length < 3) {
      const start = Math.max(0, first.start - 36);
      const end = Math.min(part.length, first.end + 60);
      // Expand boundaries to avoid splitting combining sequences or surrogate pairs.
      const left = units.find(u => u.index + u[0].length > start)?.index ?? 0;
      const rightUnit = units.find(u => u.index + u[0].length >= end);
      const right = rightUnit ? rightUnit.index + rightUnit[0].length : part.length;
      const merged: { start: number; end: number }[] = [];
      for (const range of ranges.filter(r => r.start < right && r.end > left)) {
        if (range.start >= left && range.end <= right) covered.add(range.term);
        const last = merged[merged.length - 1];
        if (last && range.start <= last.end) last.end = Math.max(last.end, Math.min(right, range.end));
        else merged.push({ start: Math.max(left, range.start), end: Math.min(right, range.end) });
      }
      const segments: { text: string; marked: boolean }[] = [];
      if (left) segments.push({ text: "…", marked: false });
      let cursor = left;
      for (const range of merged) {
        if (range.start > cursor) segments.push({ text: part.slice(cursor, range.start), marked: false });
        segments.push({ text: part.slice(range.start, range.end), marked: true });
        cursor = range.end;
      }
      if (cursor < right) segments.push({ text: part.slice(cursor, right), marked: false });
      if (right < part.length) segments.push({ text: "…", marked: false });
      snippets.push({ segments, partIndex });
      first = ranges.find(r => !covered.has(r.term));
    }
    if (snippets.length >= 3 || covered.size === terms.length) break;
  }
  return snippets;
}

export function storyMatchSnippets(parts: string[], terms: string[]): { text: string; marked: boolean }[][] {
  return localizedStorySnippets(parts, terms).map(snippet => snippet.segments);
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
        <div><strong lang={s.locale}>{s.title}</strong>{s.topics.length > 0 && <span className="archive-status">{s.topics.join(" · ")}</span>}
          {localizedStorySnippets([s.title, ...(s.searchParts ?? [s.searchText ?? ""]), ...s.topics], terms).map(({ segments, partIndex }, i) =>
            <p className="story-match-snippet" key={i} lang={partIndex === 0 ? s.locale
              : partIndex <= (s.searchParts?.length ?? 1) ? s.searchPartLocales?.[partIndex - 1] : undefined}>{segments.map((segment, j) =>
              segment.marked ? <mark key={j}>{segment.text}</mark> : <span key={j}>{segment.text}</span>)}</p>)}
        </div>
        <button aria-label={"Read story: " + s.title} onClick={() => onRead(s)}>Read story</button>
      </li>)}</ul> : <p>{stories.length ? "No stories match your search." : "Complete a lesson to unlock its story."}</p>}
      {(query || topic) && <button onClick={() => { setQuery(""); setTopic(""); }}>Clear filters</button>}
    </>}
    <button onClick={onPocket}>Open saved phrases</button>
  </section>;
}
