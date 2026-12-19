import { useCallback, useEffect, useRef, useState } from "react";
import { researchFact } from "../learner/research-instrumentation";
import { matchesReviewModel } from "../domain/review-response";
import { DueReview, type ReviewProjection } from "./DueReview";
import { localReviewProfile, reviewSessionStore } from "../learner/review-session";
import { IndexedDBProgressRepository } from "../adapters/indexeddb-progress";
import type { JourneyBundleLoader } from "../learner/journey-overview";
import type { ReviewClockV1, ReviewScheduleV1 } from "../domain/review-scheduling";
import { canUseLangFixReview } from "../domain/lang-fix-compatibility";

type Projection = Omit<ReviewProjection, "reviewPrompts" | "editions" | "contentVersionRef"> & {
  contentVersionRef: { id: string; checksum: string };
  editions: readonly { id: string; puzzleInstanceId: string }[];
  reviewPrompts: readonly (ReviewProjection["reviewPrompts"][number] & { answerModel: string })[];
};
type Session = { projection: Projection; clock: ReviewClockV1; schedules: ReviewScheduleV1[]; compatibleScheduleIds: string[] };

/** Connect the learner review queue to the same validated journey source. */
export function JourneyDueReview({ loadBundle, onExit, onPendingChange }: {
  loadBundle: JourneyBundleLoader; onExit: () => void; onPendingChange: (pending: boolean) => void;
}) {
  const [session, setSession] = useState<Session | null>(null);
  const [failed, setFailed] = useState(false);
  const [versionConflict, setVersionConflict] = useState(false);
  const [pending, setPending] = useState(false);
  const generation = useRef(0);
  const mounted = useRef(true);
  const container = useRef<HTMLDivElement>(null);
  const focused = useRef(false);
  const refresh = useCallback(async () => {
    const current = ++generation.current;
    try {
      const { projection } = await loadBundle();
      const p = projection as Projection;
      if (!p || typeof p.contentVersionRef?.id !== "string" || !Array.isArray(p.editions)
        || !Array.isArray(p.reviewPrompts) || !p.reviewPrompts.every(r => r && typeof r.id === "string"
          && typeof r.targetId === "string" && typeof r.introducedByEditionId === "string"
          && typeof r.transferContext === "string" && typeof r.answerModel === "string" && r.answerModel.trim()))
        throw new Error("Invalid review content");
      const { clock, heads } = await reviewSessionStore.load();
      const repository = new IndexedDBProgressRepository();
      let conflict: boolean;
      let compatibleScheduleIds: string[];
      try {
        const sessions = await repository.readPuzzleSessions(localReviewProfile);
        compatibleScheduleIds = heads.filter(h => canUseLangFixReview(h.schedule, p, sessions)).map(h => h.schedule.scheduleId);
        const version = (projection as { contentVersionRef: { id: string; checksum?: string } }).contentVersionRef;
        conflict = sessions.some(s => s.state.ref.pack.contentVersionId === version.id
          && s.state.ref.pack.checksum !== version.checksum);
      } finally { await repository.close(); }
      if (mounted.current && current === generation.current) {
        setVersionConflict(conflict);
        setSession({ projection: p, clock, schedules: heads.map(h => h.schedule), compatibleScheduleIds }); setFailed(false);
      }
    } catch { if (mounted.current && current === generation.current) setFailed(true); }
  }, [loadBundle]);
  useEffect(() => {
    mounted.current = true; void refresh();
    const update = () => { void refresh(); };
    window.addEventListener("focus", update); window.addEventListener("online", update);
    document.addEventListener("visibilitychange", update);
    return () => { mounted.current = false; generation.current++; window.removeEventListener("focus", update);
      window.removeEventListener("online", update); document.removeEventListener("visibilitychange", update); };
  }, [refresh]);
  useEffect(() => {
    if (!session) return;
    const now = Math.max(Date.parse(session.clock.nowUtc), Date.parse(session.clock.lastObservedNowUtc));
    const future = session.schedules.map(s => Date.parse(s.deferUntilUtc ?? s.dueAtUtc)).filter(t => t > now);
    if (!future.length) return;
    const timer = window.setTimeout(() => void refresh(), Math.min(Math.min(...future) - now, 2_147_483_647));
    return () => window.clearTimeout(timer);
  }, [session, refresh]);
  useEffect(() => {
    if (session && !focused.current) { container.current?.querySelector<HTMLElement>("h1")?.focus(); focused.current = true; }
  }, [session]);
  useEffect(() => {
    if (!pending) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn);
  }, [pending]);
  const perform = async <T,>(operation: () => Promise<T>): Promise<T> => {
    setPending(true); onPendingChange(true);
    try { const result = await operation(); void refresh(); return result; }
    catch (error) { if (!reviewSessionStore.hasPending()) void refresh(); throw error; }
    finally { const unresolved = reviewSessionStore.hasPending(); if (mounted.current) setPending(unresolved); onPendingChange(unresolved); }
  };
  if (versionConflict) return <section className="due-review"><h1 tabIndex={-1}>Review unavailable</h1>
    <p role="alert">This content version has conflicting checksums. Your history is preserved.</p>
    <button onClick={() => void refresh()}>Try again</button><button onClick={onExit}>Back to today</button></section>;
  if (failed) return <section className="due-review"><h1 tabIndex={-1}>Review unavailable</h1>
    <p role="alert">Local review progress could not be loaded.</p><button onClick={() => void refresh()}>Try again</button>
    <button disabled={pending} onClick={onExit}>Back to today</button></section>;
  if (!session) return <p role="status">Loading review…</p>;
  return <div ref={container}><DueReview profileId={localReviewProfile} projection={session.projection} clock={session.clock}
    compatibleScheduleIds={session.compatibleScheduleIds}
    onOffered={schedule => researchFact({ type: "delayed-transfer", reviewPromptId: schedule.reviewPromptId, stage: schedule.stage, action: "offered" })}
    schedules={session.schedules} selfCheck exitBlocked={pending} onExit={() => { if (!pending) onExit(); }}
    onAnswer={({ schedule, response, assessment }) => perform(async () => {
      const prompts = session.projection.reviewPrompts.filter(p => p.id === schedule.reviewPromptId && p.targetId === schedule.targetId);
      if (prompts.length !== 1 || (schedule.promptContentVersionId !== session.projection.contentVersionRef.id
        && !session.compatibleScheduleIds.includes(schedule.scheduleId)))
        throw new Error("Review content unavailable");
      const result = await reviewSessionStore.answer(schedule, response, prompts[0].answerModel, assessment);
      const acceptable = assessment ? assessment === "correct" : matchesReviewModel(response, prompts[0].answerModel);
      researchFact({ type: "delayed-transfer", reviewPromptId: schedule.reviewPromptId, stage: schedule.stage,
        action: "answered", outcome: acceptable ? "acceptable" : "incorrect" });
      return result;
    })} onDefer={schedule => perform(async () => {
      const result = await reviewSessionStore.defer(schedule);
      researchFact({ type: "delayed-transfer", reviewPromptId: schedule.reviewPromptId, stage: schedule.stage, action: "deferred" });
      return result;
    })} /></div>;
}
