import { useState } from "react";
import originalCredits from "../assets/credits/source-credits.json";
import publicCredits from "../assets/credits/public-credits.json";
import languageBinding02 from "../assets/credits/lang-fix-02-binding.json";
import languageBinding from "../assets/credits/lang-fix-binding.json";
import "./SourceCredits.css";

export type CreditsBinding = { packId: string; packVersion: string; contentChecksum: string };

export function SourceCredits({ binding, onExit }: { binding?: CreditsBinding; onExit: () => void }) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(20);
  const credits = publicCredits.packId === binding?.packId && publicCredits.packVersion === binding.packVersion
    && publicCredits.contentChecksum === binding.contentChecksum
    ? publicCredits as unknown as typeof originalCredits : originalCredits;
  const original = credits.packId === binding?.packId && credits.packVersion === binding.packVersion
    && credits.contentChecksum === binding.contentChecksum;
  const corrected = credits.packId === languageBinding.sourcePackId && credits.packVersion === languageBinding.sourceVersion
    && credits.contentChecksum === languageBinding.sourceChecksum && binding?.packId === languageBinding.sourcePackId
    && binding.packVersion === languageBinding.packVersion && binding.contentChecksum === languageBinding.contentChecksum;
  const corrected02 = credits.packId === languageBinding.sourcePackId && credits.packVersion === languageBinding.sourceVersion
    && credits.contentChecksum === languageBinding.sourceChecksum && binding?.packId === languageBinding02.packId
    && binding.packVersion === languageBinding02.packVersion && binding.contentChecksum === languageBinding02.contentChecksum;
  const matches = original || corrected || corrected02;
  if (!matches) return <section className="source-credits">
    <h1 tabIndex={-1}>Source credits</h1>
    <p role="status">Credits are unavailable for this content version.</p>
    <button onClick={onExit}>Back to today</button>
  </section>;

  const term = query.trim().toLocaleLowerCase("en");
  const entries = credits.entries.filter(entry =>
    [entry.title, entry.creator, entry.publisher, entry.license, entry.attribution].some(value => value.toLocaleLowerCase("en").includes(term)));
  return <section className="source-credits">
    <h1 tabIndex={-1}>Source credits</h1>
    <p>These sources informed vocabulary and grammar. Lesson situations and stories are original. Exercise prompts and choices were adapted to teaching formats.</p>
    <p>Licenses apply to the cited source material. Some sources have specific exclusions. Citations without a verified source link remain available here.</p>
    <details className="credit-changes">
      <summary>Exercise format changes</summary>
      <p>These lessons use a different exercise format from the original plan.</p>
      <ul>{credits.formatChanges.map(change => <li key={change.lesson}>
        Lesson {String(change.lesson).padStart(2, "0")} · {change.from} to {change.to}
      </li>)}</ul>
    </details>
    <label htmlFor="credit-search">Search sources</label>
    <input id="credit-search" type="search" value={query} onChange={event => { setQuery(event.target.value); setLimit(20); }} />
    <p role="status">{entries.length} {entries.length === 1 ? "source" : "sources"} found</p>
    <ul>
      {entries.slice(0, limit).map(entry => <li key={JSON.stringify(entry)}>
        <h2>{entry.title}</h2>
        <p>{entry.creator} · {entry.publisher}</p>
        <p>{entry.attribution}</p>
        <div className="credit-links">
          {entry.sourceUrl && <a href={entry.sourceUrl} target="_blank" rel="noopener noreferrer">Source <span className="visually-hidden">for {entry.title} (opens in a new tab)</span></a>}
          {entry.licenseUrl ? <a href={entry.licenseUrl} target="_blank" rel="noopener noreferrer">{entry.license} <span className="visually-hidden">license or status for {entry.title} (opens in a new tab)</span></a>
            : <span>{entry.license}</span>}
        </div>
        {entry.linkNotice && <p>{entry.linkNotice}</p>}
        {entry.scopeNotice && <p>{entry.scopeNotice}</p>}
        {entry.corroboration && <p>Additional lookup · <a href={entry.corroboration.url} target="_blank" rel="noopener noreferrer">{entry.corroboration.title}</a>
          {" · "}<a href={entry.corroboration.licenseUrl} target="_blank" rel="noopener noreferrer">{entry.corroboration.license}</a></p>}
      </li>)}
    </ul>
    {entries.length > limit && <button onClick={() => setLimit(n => n + 20)}>Show more sources</button>}
    <p>External links require an internet connection.</p>
    <button onClick={onExit}>Back to today</button>
  </section>;
}
