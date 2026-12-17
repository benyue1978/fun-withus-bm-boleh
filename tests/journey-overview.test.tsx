import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { JourneyArchive, JourneyTodayDetails } from "../src/components/JourneyOverview";
import type { DailyJourney } from "../src/domain/daily-journey";

afterEach(cleanup);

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

it("shows the bound story and resumes the current lesson with an accessible action", () => {
  const stop = { id: "edition-02", ordinal: 2, releaseLocalDate: "2026-12-02", puzzleId: "puzzle-02",
    sparkId: "spark-02", storyTitle: "Di pasar", status: "in-progress" as const,
    completedSteps: 2, totalSteps: 5, earlierVersions: 0 };
  const journey: DailyJourney = { localDate: "2026-12-17", deviceLocalDate: "2026-12-17", clockMovedBackward: false,
    timeZone: "Asia/Kuala_Lumpur", effectiveNowUtc: "2026-12-17T00:00:00Z", stops: [stop], current: stop,
    catchUp: null, packComplete: false, dueCount: 3 };
  const onSelect = vi.fn(), onReview = vi.fn(), onArchive = vi.fn(), onReadStory = vi.fn();
  const props = { onSelect, onReview, onArchive, onReadStory };
  const { rerender } = render(<JourneyTodayDetails journey={journey} {...props} />);
  expect(screen.getByText("Di pasar")).toHaveAttribute("lang", "ms");
  expect(screen.getByRole("status")).toHaveTextContent("3 due");
  fireEvent.click(screen.getByRole("button", { name: "Resume lesson" }));
  expect(onSelect).toHaveBeenCalledWith("edition-02");
  fireEvent.click(screen.getByRole("button", { name: "Review due words" }));
  expect(onReview).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "View all lessons" }));
  expect(onArchive).toHaveBeenCalledOnce();
  const story = { ...stop, completedSteps: 5 };
  rerender(<JourneyTodayDetails journey={{ ...journey, current: story, stops: [story] }} {...props} />);
  fireEvent.click(screen.getByRole("button", { name: "Open lesson story" }));
  expect(onReadStory).toHaveBeenCalledWith("edition-02");
});

it("provides optional first-use guidance without blocking the start action", () => {
  const stop = { id: "edition-01", ordinal: 1, releaseLocalDate: "2026-12-01", puzzleId: "puzzle-01",
    sparkId: "spark-01", status: "not-started" as const, completedSteps: 0, totalSteps: 5, earlierVersions: 0 };
  const journey: DailyJourney = { localDate: "2026-12-17", deviceLocalDate: "2026-12-17", clockMovedBackward: false,
    timeZone: "Asia/Kuala_Lumpur", effectiveNowUtc: "2026-12-17T00:00:00Z", stops: [stop], current: stop,
    catchUp: null, packComplete: false, dueCount: 0 };
  const onSelect = vi.fn();
  render(<JourneyTodayDetails journey={journey} onSelect={onSelect} onReview={() => {}} onArchive={() => {}} onReadStory={() => {}} />);
  const guide = screen.getByText("How a lesson works").closest("details");
  expect(guide).not.toHaveAttribute("open");
  fireEvent.click(screen.getByText("How a lesson works"));
  expect(guide).toHaveAttribute("open");
  fireEvent.click(screen.getByRole("button", { name: "Start lesson" }));
  expect(onSelect).toHaveBeenCalledWith("edition-01");
});

it("marks the active and completed route stops without implying progress from the illustration", () => {
  const first = { id: "edition-01", ordinal: 1, releaseLocalDate: "2026-12-01", puzzleId: "puzzle-01",
    sparkId: "spark-01", status: "complete" as const, completedSteps: 5, totalSteps: 5, earlierVersions: 0 };
  const second = { ...first, id: "edition-02", ordinal: 2, status: "in-progress" as const, completedSteps: 2 };
  const third = { ...first, id: "edition-03", ordinal: 3, status: "not-started" as const, completedSteps: 0 };
  const journey: DailyJourney = { localDate: "2026-12-17", deviceLocalDate: "2026-12-17", clockMovedBackward: false,
    timeZone: "Asia/Kuala_Lumpur", effectiveNowUtc: "2026-12-17T00:00:00Z",
    stops: [first, second, third], current: second, catchUp: null, packComplete: false, dueCount: 0 };
  const { container, rerender } = render(<JourneyTodayDetails journey={journey}
    onSelect={() => {}} onReview={() => {}} onArchive={() => {}} onReadStory={() => {}} />);
  expect(container.querySelector('[aria-current="step"]')).toHaveTextContent("Lesson 02");
  expect(screen.getByText("Lesson 01 · Complete")).toBeVisible();
  expect(screen.getByText("Lesson 03 · Not started")).toBeVisible();
  expect(screen.getByText("1 / 3 complete")).toBeVisible();
  expect(container.querySelector(".mission-scene")).toHaveAttribute("aria-hidden", "true");
  rerender(<JourneyTodayDetails journey={{ ...journey, current: null, packComplete: true }}
    onSelect={() => {}} onReview={() => {}} onArchive={() => {}} onReadStory={() => {}} />);
  expect(container.querySelector(".mission-scene")).toBeNull();
  expect(screen.getByRole("button", { name: "Revisit lessons" })).toBeVisible();
});

it("explains revised and unavailable stops and disables unavailable actions", () => {
  const revised = { id: "edition-01", ordinal: 1, releaseLocalDate: "2026-12-01", puzzleId: "puzzle-01",
    sparkId: "spark-01", status: "revised" as const, completedSteps: 0, totalSteps: 5, earlierVersions: 1 };
  const unavailable = { ...revised, id: "edition-02", ordinal: 2, status: "unavailable" as const };
  const upcoming = { ...revised, id: "edition-03", ordinal: 3, status: "upcoming" as const };
  const journey: DailyJourney = { localDate: "2026-12-17", deviceLocalDate: "2026-12-17", clockMovedBackward: false,
    timeZone: "Asia/Kuala_Lumpur", effectiveNowUtc: "2026-12-17T00:00:00Z",
    stops: [revised, unavailable, upcoming], current: revised, catchUp: null, packComplete: false, dueCount: 0 };
  const props = { onSelect: vi.fn(), onReview: vi.fn(), onArchive: vi.fn(), onReadStory: vi.fn() };
  const { rerender } = render(<JourneyTodayDetails journey={journey} {...props} />);
  expect(screen.getByText("Lesson 01 · Current · Earlier version available in history")).toBeVisible();
  expect(screen.getByText("Lesson 02 · Content unavailable")).toBeVisible();
  expect(screen.getByText("Lesson 03 · Not yet available")).toBeVisible();
  expect(screen.getByRole("button", { name: "Start current version" })).toBeEnabled();
  rerender(<JourneyTodayDetails journey={{ ...journey, current: unavailable }} {...props} />);
  expect(screen.getByRole("button", { name: "Content unavailable" })).toBeDisabled();
});
