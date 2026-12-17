import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { JourneyArchive, JourneyTodayDetails } from "../src/components/JourneyOverview";
import type { DailyJourney } from "../src/domain/daily-journey";

it("offers a path to revisit a completed single lesson", () => {
  const stop = { id: "edition-01", ordinal: 1, releaseLocalDate: "2026-12-01", puzzleId: "puzzle-01",
    sparkId: "spark-01", status: "complete" as const, completedSteps: 5, totalSteps: 5, earlierVersions: 0 };
  const journey: DailyJourney = { localDate: "2026-12-17", deviceLocalDate: "2026-12-17", clockMovedBackward: false,
    timeZone: "Asia/Kuala_Lumpur", effectiveNowUtc: "2026-12-17T00:00:00Z", stops: [stop], current: null,
    catchUp: null, packComplete: true, dueCount: 0 };
  const onArchive = vi.fn(), onReadStory = vi.fn();
  const { rerender } = render(<JourneyTodayDetails journey={journey} onArchive={onArchive}
    onSelect={() => {}} onReadStory={onReadStory} onReview={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Revisit lessons" }));
  expect(onArchive).toHaveBeenCalledOnce();
  rerender(<JourneyArchive journey={journey} onSelect={() => {}} onReadStory={onReadStory} onToday={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: "Read story Lesson 01" }));
  expect(onReadStory).toHaveBeenCalledWith("edition-01");
});
