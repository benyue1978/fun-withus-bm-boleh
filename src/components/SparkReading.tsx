import { useCallback, useEffect, useRef, useState } from "react";
import type { LocalAction, ProgressRepository, SavedTarget, WriteOutcome } from "../domain/progress";
import { EditionOpenPending, type EditionOpen } from "../domain/edition-progress";
import "./SparkReading.css";
import { LessonProductivePractice } from "./LessonProductivePractice";
import { storyTitleLocale } from "../domain/content-locale";

type SaveAction = Extract<LocalAction, { kind: "save-target" | "unsave-target" }>;
type SavePort = Pick<ProgressRepository, "saveTarget" | "unsaveTarget" | "retryAction" | "readSavedTargets" | "recoverPendingActions">;

export interface SparkReadingProps {
  /** Validated learner projection with a matching immutable content version. */
  projection: unknown;
  editionId: string;
  targetId: string;
  profileId: string;
  repository: SavePort;
  createId: () => string;
  nowUtc: () => string;
  onPendingChange?: (pending: boolean) => void;
  onOpened?: (reference: Pick<EditionOpen, "editionId" | "sparkId" | "contentVersionId" | "packChecksum">) => Promise<void>;
  onSaved?: (targetId: string) => void;
  onFinish: () => void;
  onExit: () => void;
}

const record = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
type SparkView = { title: string; titleLocale?: string; bodyLocale?: string; body: string[]; start: number; end: number; gloss: string; glossLocale?: string; versionId: string; packChecksum: string; sparkId: string; highlightId: string; locale: string };

async function sparkView(projection: unknown, editionId: string, targetId: string, highlightId?: string): Promise<SparkView | null> {
  if (!record(projection) || !record(projection.contentVersionRef) || !text(projection.contentVersionRef.id)
    || typeof projection.contentVersionRef.checksum !== "string" || !/^[a-f0-9]{64}$/.test(projection.contentVersionRef.checksum)
    || !Array.isArray(projection.editions) || !Array.isArray(projection.sparks)
    || !Array.isArray(projection.highlightRefs) || !Array.isArray(projection.targets) || !Array.isArray(projection.puzzles)) return null;
  const editions = projection.editions.filter(e => record(e) && e.id === editionId);
  if (editions.length !== 1 || !record(editions[0])) return null;
  const puzzles = projection.puzzles.filter(p => record(p) && p.id === editions[0].puzzleInstanceId && p.editionId === editionId);
  if (puzzles.length !== 1 || !record(puzzles[0]) || !Array.isArray(puzzles[0].steps)) return null;
  const sparks = projection.sparks.filter(s => record(s) && s.id === editions[0].sparkId && s.editionId === editionId);
  const targets = projection.targets.filter(t => record(t) && t.id === targetId);
  if (sparks.length !== 1 || targets.length !== 1 || !record(sparks[0]) || !record(targets[0])) return null;
  const spark = sparks[0], target = targets[0];
  if (!text(spark.id) || !text(spark.title) || !text(spark.body) || !Array.isArray(spark.highlightRefIds)
    || !Array.isArray(target.glosses)) return null;
  const highlightRefIds = spark.highlightRefIds;
  const refs = projection.highlightRefs.filter(r => record(r) && r.sparkId === spark.id
    && r.targetId === targetId && (!highlightId || r.id === highlightId) && highlightRefIds.includes(r.id));
  if ((highlightId ? refs.length !== 1 : refs.length === 0) || !record(refs[0])) return null;
  const ref = refs[0];
  if (!text(ref.id) || !text(ref.locale) || !text(ref.bodyChecksum) || !Number.isSafeInteger(ref.startOffset)
    || !Number.isSafeInteger(ref.endOffset) || spark.body.normalize("NFC") !== spark.body) return null;
  const start = ref.startOffset as number, end = ref.endOffset as number, body = [...spark.body];
  if (start < 0 || end <= start || end > body.length) return null;
  const glosses = target.glosses.filter(g => record(g) && g.locale === ref.locale && text(g.text));
  // A gloss can use the authoring locale while the highlighted expression uses the learning locale.
  const gloss = (glosses[0] ?? target.glosses.find(g => record(g) && text(g.text))) as unknown;
  if (!record(gloss) || !text(gloss.text)) return null;
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(spark.body));
  const checksum = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
  if (checksum !== ref.bodyChecksum) return null;
  const puzzle = puzzles[0];
  const learningLocale = text(puzzle.learningLocale) ? puzzle.learningLocale : undefined;
  return { title: spark.title, titleLocale: storyTitleLocale(projection.contentVersionRef.checksum, editionId),
    bodyLocale: learningLocale, body, start, end, gloss: gloss.text, glossLocale: text(gloss.locale) ? gloss.locale : undefined, versionId: projection.contentVersionRef.id,
    packChecksum: projection.contentVersionRef.checksum,
    sparkId: spark.id, highlightId: ref.id, locale: ref.locale };
}

/** The caller owns the validated projection and the local repository lifetime. */
export function SparkReading(props: SparkReadingProps) {
  const version = record(props.projection) && record(props.projection.contentVersionRef) ? props.projection.contentVersionRef.id : null;
  const checksum = record(props.projection) && record(props.projection.contentVersionRef) ? props.projection.contentVersionRef.checksum : null;
  return <StoryExplorer key={JSON.stringify([props.profileId, version, checksum, props.editionId, props.targetId])} {...props} />;
}

type StoryMark = { targetId: string; view: SparkView };

function StoryExplorer(props: SparkReadingProps) {
  const { projection, editionId, targetId, onPendingChange } = props;
  const [marks, setMarks] = useState<StoryMark[] | null | undefined>(undefined);
  const [selected, setSelected] = useState(targetId);
  const [selectedRef, setSelectedRef] = useState<string | undefined>(undefined);
  const [locked, setLocked] = useState(false);
  const explored = useRef(false);
  const select = (id: string, ref: string) => { explored.current = true; setSelected(id); setSelectedRef(ref); };
  const switching = useCallback((pending: boolean) => {
    setLocked(pending);
    onPendingChange?.(pending);
  }, [onPendingChange]);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!record(projection) || !Array.isArray(projection.highlightRefs)) throw new Error("Missing highlights");
      const first = await sparkView(projection, editionId, targetId);
      if (!first) throw new Error("Invalid initial highlight");
      if (!Array.isArray(projection.sparks)) throw new Error("Missing story");
      const spark = projection.sparks.find(s => record(s) && s.id === first.sparkId);
      if (!record(spark) || !Array.isArray(spark.highlightRefIds)) throw new Error("Missing references");
      const declared = spark.highlightRefIds;
      const refs = projection.highlightRefs.filter(r => record(r) && r.sparkId === first.sparkId
        && declared.includes(r.id) && text(r.targetId));
      const resolved = await Promise.all(refs.map(async ref => ({ targetId: ref.targetId as string, view: await sparkView(projection, editionId, ref.targetId as string, ref.id as string) })));
      if (resolved.some(mark => !mark.view)) throw new Error("Invalid story highlight");
      const ordered = resolved as StoryMark[];
      ordered.sort((a, b) => a.view.start - b.view.start);
      if (ordered.some((mark, index) => index > 0 && ordered[index - 1].view.end > mark.view.start)) throw new Error("Overlapping highlights");
      if (!cancelled) setMarks(ordered);
    };
    void load().catch(() => { if (!cancelled) setMarks(null); });
    return () => { cancelled = true; };
  }, [projection, editionId, targetId]);
  if (marks === undefined) return <p role="status">Loading Spark…</p>;
  if (!marks) return <section className="spark-reading"><h1 tabIndex={-1}>Spark unavailable</h1>
    <p role="alert">The linked story could not be verified.</p><button onClick={props.onExit}>Back to today</button></section>;
  return <>
    <SparkSession key={JSON.stringify([selected, selectedRef])} selectedRef={selectedRef} {...props} targetId={selected} onPendingChange={switching}
      marks={marks} locked={locked} onSelect={select} explored={explored.current} />
    <LessonProductivePractice projection={projection} editionId={editionId} versionId={marks[0].view.versionId}
      checksum={marks[0].view.packChecksum} preferredTargetId={targetId} />
  </>;
}

function SparkSession({ projection, editionId, targetId, profileId, repository, createId, nowUtc, onPendingChange, onOpened, onSaved, onFinish, onExit, marks, locked, onSelect, explored, selectedRef }: SparkReadingProps & {
  marks: StoryMark[]; locked: boolean; explored: boolean; selectedRef?: string; onSelect: (id: string, ref: string) => void;
}) {
  const [view, setView] = useState<SparkView | null | undefined>(undefined);
  const [saved, setSaved] = useState<SavedTarget | null>(null);
  const [otherSaved, setOtherSaved] = useState(false);
  const [pending, setPending] = useState<{ action: SaveAction; outcome: WriteOutcome | null } | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [gloss, setGloss] = useState(explored);
  const [wordListOpen, setWordListOpen] = useState(false);
  const [openStatus, setOpenStatus] = useState<"idle" | "pending" | "saved" | "failed">("idle");
  const [openAttempt, setOpenAttempt] = useState(0);
  const [openWarning, setOpenWarning] = useState("");
  const inFlight = useRef(false);
  const mounted = useRef(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const activeHighlight = useRef<HTMLButtonElement>(null);
  const focused = useRef(false);
  const retryOpenFocus = useRef(false);
  useEffect(() => {
    mounted.current = true;
    let cancelled = false;
    const load = async () => {
      try {
        const resolved = await sparkView(projection, editionId, targetId, selectedRef);
        if (cancelled) return;
        setView(resolved);
        if (!resolved) return;
        const [items, actions] = await Promise.all([
          repository.readSavedTargets(profileId), repository.recoverPendingActions(),
        ]);
        if (cancelled) return;
        const prior = items.find(item => item.targetId === targetId);
        const matches = prior && prior.contentVersionId === resolved.versionId && prior.packChecksum === resolved.packChecksum
          && prior.contextRef === resolved.highlightId;
        setSaved(matches ? prior : null); setOtherSaved(!!prior && !matches);
        const recovered = actions.filter((a): a is SaveAction => (a.kind === "save-target" || a.kind === "unsave-target")
          && a.profileId === profileId && a.savedTarget.targetId === targetId);
        if (recovered.length > 1) throw new Error("Conflicting pending actions");
        if (recovered[0]) setPending({ action: recovered[0], outcome: { kind: "journaled-pending",
          actionId: recovered[0].id, reason: "Recovered local journal" } });
        setReady(true);
      } catch {
        if (!cancelled) {
          setView(current => current === undefined ? null : current);
          setError("Local save status could not be read. Return to the route and try again.");
        }
      }
    };
    void load();
    return () => { cancelled = true; mounted.current = false; };
  }, [projection, editionId, targetId, selectedRef, profileId, repository]);
  useEffect(() => {
    if (!view || focused.current || (explored && locked)) return;
    if (explored) activeHighlight.current?.focus();
    else heading.current?.focus();
    focused.current = true;
  }, [view, explored, locked]);
  useEffect(() => {
    if (!view || !onOpened) return;
    let cancelled = false;
    setOpenStatus("pending");
    setOpenWarning("");
    const open = async () => {
      if (!record(projection) || !record(projection.contentVersionRef) || typeof projection.contentVersionRef.checksum !== "string")
        throw new Error("Story version unavailable");
      await onOpened({ editionId, sparkId: view.sparkId, contentVersionId: view.versionId,
        packChecksum: projection.contentVersionRef.checksum });
      if (!cancelled) setOpenStatus("saved");
    };
    void open().catch((error: unknown) => {
      if (cancelled) return;
      setOpenStatus("failed");
      if (error instanceof EditionOpenPending) setOpenWarning(error.persistence === "memory-only"
        ? "This opening is only in this session and may be lost if you reload or close it."
        : "This opening is in the local journal and is awaiting confirmation.");
    });
    return () => { cancelled = true; };
  }, [view, onOpened, projection, editionId, openAttempt]);
  useEffect(() => {
    if (openStatus === "saved" && retryOpenFocus.current) {
      if (document.activeElement === document.body) heading.current?.focus();
      retryOpenFocus.current = false;
    }
  }, [openStatus]);
  useEffect(() => {
    onPendingChange?.(!!pending || busy || openStatus === "pending" || openStatus === "failed");
    return () => onPendingChange?.(false);
  }, [pending, busy, openStatus, onPendingChange]);
  useEffect(() => {
    if ((!pending || pending.outcome?.kind === "journaled-pending") && openStatus !== "pending" && openStatus !== "failed") return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pending, openStatus]);
  const perform = async (action: SaveAction, retry: boolean) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      const outcome = retry ? await repository.retryAction(action.id)
        : action.kind === "save-target" ? await repository.saveTarget(action) : await repository.unsaveTarget(action);
      if (!mounted.current) return;
      if (outcome.kind !== "persisted") { setPending({ action, outcome }); return; }
      // Read back the actual record, since an existing save may retain a different ID.
      const items = await repository.readSavedTargets(profileId);
      if (!mounted.current) return;
      const current = items.find(item => item.targetId === targetId);
      const matches = current && view && current.contentVersionId === view.versionId && current.packChecksum === view.packChecksum
        && current.contextRef === view.highlightId;
      if (matches && action.kind === "save-target") onSaved?.(targetId);
      setSaved(matches ? current : null); setOtherSaved(!!current && !matches);
      setPending(null);
    } catch {
      if (mounted.current) {
        setPending({ action, outcome: null });
        setError("The change could not be confirmed. Retry to check it again.");
      }
    } finally {
      inFlight.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  const toggleSave = () => {
    if (!view || !ready || otherSaved || inFlight.current || pending) return;
    const instant = nowUtc();
    const item: SavedTarget = saved ?? { id: createId(), profileId, targetId,
      contextRef: view.highlightId, contentVersionId: view.versionId, packChecksum: view.packChecksum, createdAt: instant };
    const action: SaveAction = { id: createId(), profileId, occurredAt: instant,
      kind: saved ? "unsave-target" : "save-target", savedTarget: item };
    void perform(action, false);
  };
  const selectMark = (mark: StoryMark) => {
    if (mark.view.highlightId === view?.highlightId) setGloss(!gloss);
    else { setGloss(true); onSelect(mark.targetId, mark.view.highlightId); }
  };
  if (view === undefined) return <p role="status">Loading Spark…</p>;
  if (!view) return <section className="spark-reading"><h1 tabIndex={-1}>Spark unavailable</h1>
    <p role="alert">The linked story could not be verified.</p><button onClick={onExit}>Back to today</button></section>;
  return <section className="spark-reading" aria-label="Spark reading">
    <p className="spark-reading__eyebrow">Spark · Reading</p>
    <h1 ref={heading} tabIndex={-1} lang={view.titleLocale}>{view.title}</h1>
    <article className="spark-reading__story">
      <p lang={view.bodyLocale}>{marks.map((mark, index) => <span key={mark.view.highlightId}>
        {view.body.slice(index === 0 ? 0 : marks[index - 1].view.end, mark.view.start).join("")}
        <button ref={mark.view.highlightId === view.highlightId ? activeHighlight : undefined} type="button" className="spark-reading__highlight" lang={mark.view.locale}
          aria-expanded={mark.view.highlightId === view.highlightId && gloss} aria-controls="spark-gloss"
          aria-disabled={locked || busy || !!pending}
          onClick={() => { if (!locked && !busy && !pending) selectMark(mark); }}>
          {view.body.slice(mark.view.start, mark.view.end).join("")}</button>
      </span>)}{view.body.slice(marks[marks.length - 1].view.end).join("")}</p>
      <details className="spark-reading__words" onToggle={event => setWordListOpen(event.currentTarget.open)}>
        <summary>Highlighted word list</summary>
        <div hidden={!wordListOpen}>{marks.map(mark => <button key={mark.view.highlightId} type="button" lang={mark.view.locale} aria-disabled={locked || busy || !!pending}
          aria-expanded={mark.view.highlightId === view.highlightId && gloss} aria-controls="spark-gloss"
          onClick={() => { if (!locked && !busy && !pending) selectMark(mark); }}>{mark.view.body.slice(mark.view.start, mark.view.end).join("")}</button>)}</div>
      </details>
      <div id="spark-gloss" hidden={!gloss}><p><strong>In this story</strong></p><p lang={view.glossLocale}>{view.gloss}</p></div>
    </article>
    <div className="spark-reading__actions">
      {openStatus === "failed" && <div><p role="alert">Story progress could not be confirmed. Retry to keep this opening. {openWarning}</p>
        <button type="button" onClick={() => { retryOpenFocus.current = true; setOpenAttempt(n => n + 1); }}>Retry story progress</button></div>}
      {openStatus === "pending" && <p role="status">Saving story progress…</p>}
      <button className="spark-reading__save" type="button"
        aria-disabled={pending ? busy : !ready || busy || otherSaved}
        onClick={() => {
          if (busy || inFlight.current) return;
          if (pending) void perform(pending.action, pending.outcome !== null);
          else toggleSave();
        }}>
        {pending ? `Retry ${pending.action.kind === "save-target" ? "save" : "undo"}` : saved ? "Undo save" : "Save to Pocket"}
      </button>
      <p role="status">{busy ? "Confirming local change…" : pending
        ? pending.outcome?.kind === "journaled-pending" ? "Change pending in the local journal. Retry to confirm."
          : pending.outcome?.kind === "memory-only-pending" ? "Change is only in this session. Reloading or closing may lose it."
            : "Change not confirmed."
        : otherSaved ? "A saved record belongs to another context or version. Manage it in Pocket."
          : saved ? "Saved to Pocket." : ready ? "Not saved to Pocket." : ""}</p>
      {error && <p role="alert">{error}</p>}
      <button type="button" disabled={busy || !!pending || (!!onOpened && openStatus !== "saved")} onClick={onFinish}>Finish edition</button>
      <button type="button" disabled={busy || !!pending || openStatus === "pending" || openStatus === "failed"} onClick={onExit}>Back to today</button>
    </div>
  </section>;
}
