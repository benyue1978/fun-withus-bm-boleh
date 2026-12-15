import { useState } from "react";
import { createRoot } from "react-dom/client";
import { DueReview, type ReviewProjection } from "../../src/components/DueReview";
import { TIME_ZONE_RULES_VERSION } from "../../src/domain/calendar";
import { answerReview, deferReview, type ReviewClockV1, type ReviewScheduleV1 } from "../../src/domain/review-scheduling";

const params = new URLSearchParams(location.search);
const source = await (await fetch("/content/offline-example-v1.json")).json() as ReviewProjection;
const scenarios = [
  "At a snack stall, you want a kuih packed for the bus. What would you say?",
  "At a station kiosk, you want your drink to take onto the train. What would you say?",
  "At a market, you need a snack packed for the journey. What would you say?",
  "At a café, you want to take your order home. What would you say?",
  "At a food counter, you need your order wrapped for later. What would you say?",
];
// Synthetic learner-safe scenarios for the visual study.
const projection: ReviewProjection = { ...source, contentVersionRef: { id: "vs05-preview-v1" }, reviewPrompts: source.reviewPrompts.map((prompt, index) => ({
  ...prompt, transferContext: scenarios[index] ?? prompt.transferContext,
})) };
const now = params.has("before") ? "2026-01-04T20:59:59Z" : "2026-01-04T21:00:00Z";
const clock: ReviewClockV1 = { version: "1.0.0", algorithm: "review-v1", nowUtc: now, lastObservedNowUtc: now,
  profileTimezone: "America/New_York", timezoneRulesVersion: TIME_ZONE_RULES_VERSION };
const initial: ReviewScheduleV1[] = projection.reviewPrompts.slice(0, params.has("single") ? 1 : 5).map((prompt, index) => ({
  version: "1.0.0", algorithm: "review-v1", scheduleId: "schedule-" + index, profileId: "preview",
  targetId: prompt.targetId, reviewPromptId: prompt.id, promptContentVersionId: projection.contentVersionRef.id,
  editionOrdinal: 1, scheduledAtUtc: "2026-01-03T02:00:00Z", stage: 1,
  dueAtUtc: "2026-01-04T21:00:00Z", deferUntilUtc: null,
}));
function Preview() {
  const [schedules, setSchedules] = useState(initial);
  const [exited, setExited] = useState(false);
  function replace(next: ReviewScheduleV1) {
    setSchedules(previous => previous.map(item => item.scheduleId === next.scheduleId ? next : item));
  }
  if (exited) return <main><h1>Today</h1><button onClick={() => setExited(false)}>Return to review</button></main>;
  return <main><DueReview schedules={schedules} clock={clock} profileId="preview" projection={projection}
    onAnswer={({ schedule }) => {
      // The synthetic preview demonstrates the handoff, with no language evaluation.
      replace(answerReview({ clock, schedule, eventId: "preview-answer-" + schedule.scheduleId,
        answer: "correct", hintUsed: false }).schedule);
      return { feedback: "Your reply was recorded. Continue when you are ready." };
    }}
    onDefer={schedule => replace(deferReview({ clock, schedule, eventId: "preview-defer-" + schedule.scheduleId }).schedule)}
    onExit={() => setExited(true)} /></main>;
}
createRoot(document.getElementById("preview")!).render(<Preview />);
