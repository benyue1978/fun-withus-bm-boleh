import { useEffect, useRef, useState } from "react";
import { localDateTimeAt } from "../domain/calendar";
import { matchesReviewModel } from "../domain/review-response";
import { deferReview, listDueReviews, type ReviewClockV1, type ReviewScheduleV1 } from "../domain/review-scheduling";
import "./DueReview.css";

/** The subset of the validated learner projection used by the review view. */
export interface ReviewProjection {
  contentVersionRef: { id: string };
  editions: readonly { id: string }[];
  reviewPrompts: readonly {
    id: string;
    targetId: string;
    transferContext: string;
    introducedByEditionId: string;
    answerModel?: string;
  }[];
}
export interface DueReviewProps {
  schedules: readonly ReviewScheduleV1[];
  clock: ReviewClockV1;
  profileId: string;
  projection: ReviewProjection;
  /** Evaluate and commit through the caller's progress adapter before returning feedback. */
  onAnswer: (request: { schedule: ReviewScheduleV1; response: string; assessment?: "correct" | "wrong" }) => { feedback: string } | Promise<{ feedback: string }>;
  /** Commit the review-v1 deferral through the caller's progress adapter. */
  onDefer: (schedule: ReviewScheduleV1) => void | { untilUtc: string; clock: ReviewClockV1 }
    | Promise<void | { untilUtc: string; clock: ReviewClockV1 }>;
  onOffered?: (schedule: ReviewScheduleV1) => void;
  onExit: () => void;
  exitBlocked?: boolean;
  /** Offer a learner self-check for replies that differ from the model. */
  selfCheck?: boolean;
  compatibleScheduleIds?: readonly string[];
}

function localLabel(instant: string, clock: ReviewClockV1) {
  const local = localDateTimeAt(instant, clock.profileTimezone, clock.timezoneRulesVersion);
  const [year, month, day] = local.localDate.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const offset = local.offsetMinutesEast;
  const absolute = Math.abs(offset);
  const utc = `UTC${offset < 0 ? "−" : "+"}${String(Math.floor(absolute / 60)).padStart(2, "0")}:${String(absolute % 60).padStart(2, "0")}`;
  const zone = clock.profileTimezone === "Asia/Kuala_Lumpur" ? "MYT" : `${clock.profileTimezone} (${utc})`;
  return `${Number(day)} ${months[Number(month) - 1]} ${year} at ${local.localTime.slice(0, 5)} ${zone}`;
}

type Receipt = { scheduleId: string; position: number; total: number } &
  ({ kind: "answered"; feedback: string } | { kind: "deferred"; until: string });

/** A profile or content change starts a new review session. */
export function DueReview(props: DueReviewProps) {
  return <ReviewSession key={`${props.profileId}:${props.projection.contentVersionRef.id}`} {...props} />;
}

function Offered({ schedule, onOffered }: { schedule: ReviewScheduleV1; onOffered?: DueReviewProps["onOffered"] }) {
  const sent = useRef(false);
  useEffect(() => {
    if (!sent.current) { sent.current = true; onOffered?.(schedule); }
  }, [schedule, onOffered]);
  return null;
}

function ReviewSession({ schedules, clock, profileId, projection, onAnswer, onDefer, onOffered, onExit, exitBlocked, selfCheck, compatibleScheduleIds }: DueReviewProps) {
  const [completed, setCompleted] = useState<string[]>([]);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [draft, setDraft] = useState({ scheduleId: "", text: "" });
  const [comparisonId, setComparisonId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const comparisonHeading = useRef<HTMLHeadingElement>(null);
  let allDue: ReviewScheduleV1[];
  try {
    allDue = listDueReviews(schedules, clock, profileId).filter(item => !completed.includes(item.scheduleId));
  } catch {
    return <section className="due-review"><h1>Review unavailable</h1>
      <p role="status">The review schedule could not be loaded. Return to today and try again.</p>
      <button type="button" onClick={onExit}>Back to today</button></section>;
  }
  // Keep old schedules intact. An unavailable older version must not block
  // other reviews whose exact content is present in the current pack.
  const versionAvailable = (item: ReviewScheduleV1) => item.promptContentVersionId === projection.contentVersionRef.id
    || !!compatibleScheduleIds?.includes(item.scheduleId);
  const available = (item: ReviewScheduleV1) => {
    const matches = projection.reviewPrompts.filter(p => p.id === item.reviewPromptId && p.targetId === item.targetId);
    return versionAvailable(item) && matches.length === 1
      && projection.editions.filter(e => e.id === matches[0].introducedByEditionId).length === 1
      && (!selfCheck || !!matches[0].answerModel);
  };
  const due = allDue.filter(available);
  const unavailableCount = allDue.length - due.length;
  const item = due[0];
  const matches = item && projection.reviewPrompts.filter(prompt =>
    prompt.id === item.reviewPromptId && prompt.targetId === item.targetId);
  const prompt = matches && matches.length === 1 && versionAvailable(item)
    ? matches[0] : undefined;
  const response = draft.scheduleId === item?.scheduleId ? draft.text : "";
  const introductions = prompt ? projection.editions.flatMap((edition, index) =>
    edition.id === prompt.introducedByEditionId ? [index + 1] : []) : [];
  const introduction = introductions.length === 1 ? introductions[0] : null;
  const position = completed.length + 1;
  const total = completed.length + due.length;
  const focusHeading = () => { requestAnimationFrame(() => heading.current?.focus()); };
  const comparing = !!item && comparisonId === item.scheduleId;
  const act = async (kind: "answered" | "deferred", assessment?: "correct" | "wrong") => {
    if (!item || !prompt || inFlight.current || (kind === "answered" && !response.trim())) return;
    if (kind === "answered" && selfCheck && !assessment && prompt.answerModel
      && !matchesReviewModel(response, prompt.answerModel)) {
      setComparisonId(item.scheduleId);
      requestAnimationFrame(() => comparisonHeading.current?.focus());
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError("");
    try {
      if (kind === "answered") {
        const result = await onAnswer({ schedule: item, response: response.trim(), assessment });
        setReceipt({ kind, scheduleId: item.scheduleId, position, total, feedback: result.feedback });
      } else {
        // The preview uses the same calendar rule as the committed transition.
        const transition = deferReview({ clock, eventId: "defer-preview", schedule: item });
        const result = await onDefer(item);
        const until = result ? localLabel(result.untilUtc, result.clock)
          : localLabel(transition.schedule.deferUntilUtc!, clock);
        setReceipt({ kind, scheduleId: item.scheduleId, position, total, until });
      }
      focusHeading();
    } catch {
      setError("Your review could not be confirmed. Please try again.");
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };
  const next = () => {
    if (!receipt) return;
    setCompleted(previous => [...previous, receipt.scheduleId]);
    setReceipt(null);
    setDraft({ scheduleId: "", text: "" });
    setComparisonId("");
    setError("");
    focusHeading();
  };
  return <section className="due-review" aria-label="Review">
    <p className="due-review__eyebrow">Review</p>
    {receipt ? <>
      <h1 ref={heading} tabIndex={-1}>{receipt.kind === "answered" ? "Review feedback" : "Review deferred"}</h1>
      <p>Position {receipt.position} of {receipt.total}</p>
      <p role="status">{receipt.kind === "answered" ? receipt.feedback : `Available again at ${receipt.until}. Your review stage stays the same.`}</p>
      <button type="button" onClick={next}>Continue</button>
    </> : !item && unavailableCount ? <>
      <h1 ref={heading} tabIndex={-1}>Review unavailable</h1>
      <p role="status">These reviews belong to content versions unavailable on this device. Your history is preserved.</p>
      <button type="button" onClick={onExit}>Back to today</button>
    </> : !item ? <>
      <h1 ref={heading} tabIndex={-1}>No reviews due</h1>
      <p role="status">There are no reviews due right now.</p>
      <button type="button" onClick={onExit}>Back to today</button>
    </> : !prompt || !introduction || (selfCheck && !prompt.answerModel) ? <>
      <h1 ref={heading} tabIndex={-1}>Review unavailable</h1>
      <p role="status">This review’s original content is unavailable. Return to today and try again.</p>
      <button type="button" onClick={onExit}>Back to today</button>
    </> : <>
      <Offered key={item.scheduleId} schedule={item} onOffered={onOffered} />
      <h1 ref={heading} tabIndex={-1}>A word in a new setting</h1>
      <p className="due-review__position">Position {position} of {total} · {due.length} due</p>
      {unavailableCount > 0 && <p role="status">{unavailableCount} older review(s) are unavailable in this content version.</p>}
      <div className="due-review__layout">
      <div className="due-review__card">
        {comparing ? <>
          <h2 ref={comparisonHeading} tabIndex={-1}>Compare your reply</h2>
          <p>{prompt.transferContext}</p>
          <p>Your reply</p><p>{response}</p>
          <p>Model reply</p><p>{prompt.answerModel}</p>
          <p>Does your reply fit the situation?</p>
          <div className="due-review__actions">
            <button type="button" disabled={busy} onClick={() => void act("answered", "correct")}>It fits</button>
            <button type="button" disabled={busy} onClick={() => void act("answered", "wrong")}>Needs practice</button>
            <button type="button" disabled={busy || exitBlocked} onClick={() => {
              setComparisonId("");
              focusHeading();
            }}>Edit reply</button>
          </div>
        </> : <form onSubmit={event => { event.preventDefault(); void act("answered"); }}>
          <p>{prompt.transferContext}</p>
          <label htmlFor="due-review-answer">Your reply</label>
          <textarea id="due-review-answer" value={response} onChange={event => setDraft({ scheduleId: item.scheduleId, text: event.target.value })} disabled={busy} />
          <button className="due-review__primary" type="submit" disabled={busy || !response.trim()}>Check answer</button>
        </form>}
      </div>
      <aside className="due-review__reason">
        <h2>Why this is due</h2>
        <p>You first practiced this word in Day {String(introduction).padStart(2, "0")}. Try it in this new situation.</p>
        <p>Due {localLabel(item.deferUntilUtc ?? item.dueAtUtc, clock)}</p>
        <button type="button" disabled={busy} onClick={() => void act("deferred")}>Defer today</button>
      </aside>
      </div>
      {error && <p role="alert">{error}</p>}
      {busy && <p role="status">Saving your review…</p>}
      {exitBlocked && !busy && <p role="alert">A review change is awaiting confirmation. Retry the same action before leaving.</p>}
      <button type="button" disabled={busy || exitBlocked} onClick={onExit}>Back to today</button>
    </>}
  </section>;
}
