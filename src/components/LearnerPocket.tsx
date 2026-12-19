import { storyTitleLocale } from "../domain/content-locale";
import { useEffect, useRef, useState } from "react";
import { IndexedDBProgressRepository } from "../adapters/indexeddb-progress";
import type { LocalAction, SavedTarget, WriteOutcome } from "../domain/progress";
import type { JourneyBundleLoader } from "../learner/journey-overview";

type SaveAction = Extract<LocalAction, { kind: "save-target" | "unsave-target" }>;
type Entry = { saved: SavedTarget; form: string; gloss: string; editionId: string; title: string; context: string; locale?: string; titleLocale?: string; glossLocale?: string } | { saved: SavedTarget };
type Projection = {
  contentVersionRef: { id: string; checksum: string };
  targets: { id: string; forms: string[]; glosses: { text: string; locale?: string }[] }[];
  highlightRefs: { id: string; targetId: string; sparkId: string; startOffset: number; endOffset: number; bodyChecksum: string }[];
  sparks: { id: string; editionId: string; title: string; body: string; highlightRefIds: string[] }[];
  editions: { id: string; sparkId: string; puzzleInstanceId: string; editionType?: string }[];
  puzzles: { id: string; editionId: string; learningLocale?: string; authoringLocale?: string; steps: { targetId: string }[] }[];
};
const profileId = "local-profile";

/** Resolve only the saved version and exact linked highlight. Never substitute current content. */
export async function resolvePocketEntry(saved: SavedTarget, p: Projection): Promise<Entry> {
  const unavailable = { saved };
  if (saved.contentVersionId !== p.contentVersionRef?.id
    || saved.packChecksum !== p.contentVersionRef?.checksum) return unavailable;
  const targets = p.targets.filter(t => t.id === saved.targetId);
  const refs = p.highlightRefs.filter(r => r.id === saved.contextRef && r.targetId === saved.targetId);
  if (targets.length !== 1 || refs.length !== 1) return unavailable;
  const ref = refs[0], target = targets[0];
  const sparks = p.sparks.filter(s => s.id === ref.sparkId && s.highlightRefIds.includes(ref.id));
  if (sparks.length !== 1) return unavailable;
  const spark = sparks[0], editions = p.editions.filter(e => e.id === spark.editionId && e.sparkId === spark.id);
  if (editions.length !== 1) return unavailable;
  const puzzles = p.puzzles.filter(q => q.id === editions[0].puzzleInstanceId && q.editionId === editions[0].id);
  if (puzzles.length !== 1) return unavailable;
  const body = [...spark.body], form = target.forms[0], gloss = target.glosses[0]?.text;
  if (!form || !gloss || !Number.isSafeInteger(ref.startOffset) || !Number.isSafeInteger(ref.endOffset)
    || ref.startOffset < 0 || ref.endOffset <= ref.startOffset || ref.endOffset > body.length) return unavailable;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(spark.body));
  const checksum = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
  if (checksum !== ref.bodyChecksum) return unavailable;
  const before = body.slice(0, ref.startOffset).join("");
  const after = body.slice(ref.endOffset).join("");
  const context = before.replace(/^.*[.!?]\s+/s, "") + body.slice(ref.startOffset, ref.endOffset).join("")
    + (after.match(/^.*?[.!?](?:\s|$)/s)?.[0].trimEnd() ?? after);
  return { saved, form, gloss, editionId: editions[0].id, title: spark.title, context, locale: puzzles[0].learningLocale, titleLocale: storyTitleLocale(p.contentVersionRef.checksum, editions[0].id), glossLocale: target.glosses[0]?.locale };
}

export function LearnerPocket({ loadBundle, onRevisit, onExit, onPendingChange }: {
  loadBundle: JourneyBundleLoader; onRevisit: (editionId: string, targetId: string) => void;
  onExit: () => void; onPendingChange: (pending: boolean) => void;
}) {
  const [repository] = useState(() => new IndexedDBProgressRepository());
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState(false);
  const [contentUnavailable, setContentUnavailable] = useState(false);
  const [retry, setRetry] = useState(0);
  const [pending, setPending] = useState<{ action: SaveAction; outcome: WriteOutcome | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const locked = useRef(false);
  const mounted = useRef(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; void repository.close(); };
  }, [repository]);
  useEffect(() => {
    let cancelled = false;
    void Promise.all([loadBundle().catch(() => null), repository.readSavedTargets(profileId), repository.recoverPendingActions()])
      .then(async ([bundle, saved, actions]) => {
        const resolved = bundle ? await Promise.all(saved.map(s => resolvePocketEntry(s, bundle.projection as Projection)))
          : saved.map(s => ({ saved: s }));
        if (cancelled) return;
        setContentUnavailable(!bundle);
        setEntries(resolved.sort((a, b) => b.saved.createdAt.localeCompare(a.saved.createdAt) || a.saved.id.localeCompare(b.saved.id)));
        const action = actions.find((a): a is SaveAction =>
          (a.kind === "save-target" || a.kind === "unsave-target") && a.profileId === profileId);
        setPending(action ? { action, outcome: { kind: "journaled-pending", actionId: action.id, reason: "Recovered local journal" } } : null);
        setError(false);
      }).catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, [loadBundle, repository, retry]);
  useEffect(() => {
    onPendingChange(!!pending || busy);
    return () => onPendingChange(false);
  }, [pending, busy, onPendingChange]);
  useEffect(() => {
    if (!pending || pending.outcome?.kind === "journaled-pending") return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pending]);

  const perform = async (action: SaveAction, recovering: boolean) => {
    if (locked.current) return;
    locked.current = true; setBusy(true); setNotice("");
    try {
      const outcome = recovering ? await repository.retryAction(action.id)
        : action.kind === "save-target" ? await repository.saveTarget(action) : await repository.unsaveTarget(action);
      if (!mounted.current) return;
      if (outcome.kind !== "persisted") { setPending({ action, outcome }); return; }
      setPending(null);
      setNotice(action.kind === "unsave-target" ? "Removed from Pocket." : "Saved to Pocket.");
      requestAnimationFrame(() => status.current?.focus());
      setRetry(n => n + 1);
    } catch {
      if (mounted.current) setPending({ action, outcome: null });
    } finally { locked.current = false; if (mounted.current) setBusy(false); }
  };
  const undo = (saved: SavedTarget) => {
    const action: SaveAction = { id: crypto.randomUUID(), profileId, occurredAt: new Date().toISOString(),
      kind: "unsave-target", savedTarget: saved };
    void perform(action, false);
  };
  return <section className="learner-pocket" aria-label="Pocket">
    <p className="eyebrow">Saved phrases</p>
    <h1 ref={heading} tabIndex={-1}>Pocket</h1>
    <p>Revisit the phrases you saved from a story.</p>
    {contentUnavailable && <><p role="status">Story content could not be loaded. Saved records are preserved.</p>
      <button disabled={busy || !!pending} onClick={() => setRetry(n => n + 1)}>Retry story content</button></>}
    {error ? <><p role="alert">Pocket could not be loaded. Your saved records are preserved.</p>
      <button onClick={() => { setError(false); setEntries(null); setRetry(n => n + 1); }}>Try again</button></>
      : !entries ? <p role="status">Loading Pocket…</p>
      : entries.length === 0 ? <p role="status">Your Pocket is empty. Save a phrase from a story to find it here.</p>
      : <ul className="pocket-list">{entries.map(entry => <li key={entry.saved.id}>
        {"form" in entry ? <><h2 lang={entry.locale}>{entry.form}</h2><p lang={entry.glossLocale}>{entry.gloss}</p>
          <p className="pocket-context"><span lang={entry.titleLocale}>{entry.title}</span> · <span lang={entry.locale}>{entry.context}</span></p>
          <button disabled={!!pending || busy} onClick={() => onRevisit(entry.editionId, entry.saved.targetId)}>Revisit story</button></>
          : <><h2>Saved phrase unavailable</h2><p>The original story version is unavailable. This saved record is retained.</p></>}
        <button disabled={!!pending || busy} onClick={() => undo(entry.saved)}>Undo save</button>
      </li>)}</ul>}
    {pending && <><p role="alert">{pending.outcome?.kind === "journaled-pending"
      ? "A change is in the local journal. Retry to confirm." : pending.outcome?.kind === "memory-only-pending"
      ? "A change is only in this session. Reloading may lose it." : "The change could not be confirmed."}</p>
      <button disabled={busy} onClick={() => void perform(pending.action, pending.outcome !== null)}>Retry {pending.action.kind === "unsave-target" ? "undo" : "save"}</button></>}
    <p ref={status} role="status" tabIndex={-1}>{busy ? "Confirming local change…" : notice}</p>
    <button disabled={!!pending || busy} onClick={onExit}>Back to today</button>
  </section>;
}
