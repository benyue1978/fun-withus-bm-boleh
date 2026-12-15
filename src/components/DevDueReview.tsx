import { useCallback, useEffect, useRef, useState } from "react";
import { DueReview, type ReviewProjection } from "./DueReview";
import { localReviewProfile, reviewSessionStore } from "../learner/review-session";
import { cachedDevProjection, rememberDevProjection } from "../learner/dev-projection-cache";
import { openAttemptContext } from "../domain/puzzle-attempt";
import type { ReviewClockV1, ReviewScheduleV1 } from "../domain/review-scheduling";

type Projection = Omit<ReviewProjection, "reviewPrompts"> & {
  reviewPrompts: readonly (ReviewProjection["reviewPrompts"][number] & { answerModel: string })[];
};
type Session = { projection: Projection; clock: ReviewClockV1; schedules: ReviewScheduleV1[] };

function isProjection(value: unknown): value is Projection {
  if (!value || typeof value !== "object") return false;
  const p = value as Partial<Projection>;
  return typeof p.contentVersionRef?.id === "string" && Array.isArray(p.editions)
    && p.editions.every(e => e && typeof e.id === "string") && Array.isArray(p.reviewPrompts)
    && p.reviewPrompts.every(r => r && typeof r.id === "string" && typeof r.targetId === "string"
      && typeof r.introducedByEditionId === "string" && typeof r.transferContext === "string"
      && typeof r.answerModel === "string" && r.answerModel.trim().length > 0);
}

/** Development bridge for the synthetic pack and the local progress adapter. */
export function DevDueReview({ onExit, onPendingChange }: { onExit: () => void; onPendingChange: (pending: boolean) => void }) {
  const [session, setSession] = useState<Session | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const generation = useRef(0);
  const mounted = useRef(true);
  const container = useRef<HTMLDivElement>(null);
  const focused = useRef(false);
  const refresh = useCallback(async (signal?: AbortSignal) => {
    const current = ++generation.current;
    try {
      let projection: unknown;
      try {
        const base = import.meta.env.BASE_URL;
        const [response, manifestResponse] = await Promise.all([
          fetch(base + "content/offline-example-v1.json", { signal }),
          fetch(base + "content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json", { signal }),
        ]);
        if (!response.ok || !manifestResponse.ok) throw new Error("Projection unavailable");
        const [source, manifest] = await Promise.all([response.json(), manifestResponse.json()]);
        if (!openAttemptContext(manifest, source, "edition-01-puzzle", "edition-01-step-1"))
          throw new Error("Projection binding failed");
        projection = source;
      } catch (error) {
        if (signal?.aborted || navigator.onLine || !cachedDevProjection()) throw error;
        projection = cachedDevProjection();
      }
      if (!isProjection(projection)) throw new Error("Invalid projection");
      rememberDevProjection(projection);
      const { clock, heads } = await reviewSessionStore.load();
      if (!mounted.current || current !== generation.current) return;
      setSession({ projection, clock, schedules: heads.map(h => h.schedule) });
      setFailed(false);
    } catch {
      if (mounted.current && current === generation.current && !signal?.aborted) setFailed(true);
    }
  }, []);
  useEffect(() => {
    mounted.current = true;
    const controller = new AbortController();
    void refresh(controller.signal);
    const update = () => { void refresh(); };
    window.addEventListener("focus", update);
    window.addEventListener("online", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      mounted.current = false;
      generation.current++;
      controller.abort();
      window.removeEventListener("focus", update);
      window.removeEventListener("online", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [refresh]);
  useEffect(() => {
    if (!session) return;
    const effective = Math.max(Date.parse(session.clock.nowUtc), Date.parse(session.clock.lastObservedNowUtc));
    const future = session.schedules.map(s => Date.parse(s.deferUntilUtc ?? s.dueAtUtc)).filter(t => t > effective);
    if (!future.length) return;
    const timer = window.setTimeout(() => { void refresh(); }, Math.min(Math.min(...future) - effective, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [session, refresh]);
  useEffect(() => {
    if (session && !focused.current) {
      container.current?.querySelector<HTMLElement>("h1")?.focus();
      focused.current = true;
    }
  }, [session]);
  const perform = async <T,>(operation: () => Promise<T>): Promise<T> => {
    setPending(true);
    onPendingChange(true);
    try {
      const result = await operation();
      void refresh();
      return result;
    } catch (error) {
      if (!reviewSessionStore.hasPending()) void refresh();
      throw error;
    } finally {
      const unresolved = reviewSessionStore.hasPending();
      if (mounted.current) setPending(unresolved);
      onPendingChange(unresolved);
    }
  };
  useEffect(() => {
    if (!pending) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [pending]);
  if (failed) return <section className="due-review"><h1 tabIndex={-1}>Review unavailable</h1>
    <p role="alert">Local review progress could not be loaded.</p>
    <button type="button" onClick={() => void refresh()}>Try again</button>
    <button type="button" disabled={pending} onClick={onExit}>Back to today</button></section>;
  if (!session) return <p role="status">Loading review…</p>;
  return <div ref={container}><DueReview profileId={localReviewProfile} projection={session.projection} clock={session.clock}
    schedules={session.schedules} selfCheck exitBlocked={pending} onExit={() => { if (!pending) onExit(); }}
    onAnswer={({ schedule, response, assessment }) => perform(async () => {
      const prompts = session.projection.reviewPrompts.filter(p => p.id === schedule.reviewPromptId && p.targetId === schedule.targetId);
      if (prompts.length !== 1 || schedule.promptContentVersionId !== session.projection.contentVersionRef.id)
        throw new Error("Review content unavailable");
      return reviewSessionStore.answer(schedule, response, prompts[0].answerModel, assessment);
    })}
    onDefer={schedule => perform(() => reviewSessionStore.defer(schedule))} /></div>;
}
