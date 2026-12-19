import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FirstStopPuzzle } from "../src/learner/FirstStopPuzzle";
import { firstStop, firstStopAvailable } from "../src/learner/first-stop";
import { LearnerJourney } from "../src/App";
import { localDateTimeAt, TIME_ZONE_RULES_VERSION } from "../src/domain/calendar";

vi.mock("../src/learner/journey-overview", () => ({
  loadJourneyOverview: async () => {
    const first = { id: "edition-01", ordinal: 1, releaseLocalDate: "2026-12-01", puzzleId: "puzzle-01",
      sparkId: "spark-01", status: "not-started", completedSteps: 0, totalSteps: 5, earlierVersions: 0 };
    return { journey: { current: first, stops: [first], catchUp: null, packComplete: false, dueCount: 0,
      localDate: "2026-12-01", timeZone: "Asia/Kuala_Lumpur", clockMovedBackward: false } };
  },
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  window.history.replaceState({}, "", "/");
});

describe("first stop release boundary", () => {
  it("uses midnight in the pack zone and rejects invalid clocks", () => {
    const boundary = Date.parse(firstStop.releaseAtUtc);
    expect(localDateTimeAt(firstStop.releaseAtUtc, firstStop.packZone, TIME_ZONE_RULES_VERSION).localDate)
      .toBe(firstStop.releaseLocalDate);
    expect(localDateTimeAt(firstStop.releaseAtUtc, firstStop.packZone, TIME_ZONE_RULES_VERSION).localTime)
      .toBe("00:00:00.000");
    expect(firstStopAvailable(boundary - 1)).toBe(false);
    expect(firstStopAvailable(boundary)).toBe(true);
    expect(firstStopAvailable(NaN)).toBe(false);
  });

  it("opens the personal first lesson before the historical release date", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-31T15:59:59Z"));
    window.history.replaceState({}, "", "/learn");
    render(<LearnerJourney journeySource={{ loadBundle: async () => { throw new Error("Unavailable"); } }} />);
    vi.useRealTimers();
    expect(await screen.findByRole("heading", { name: "Lesson 01" })).toBeVisible();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    expect(window.location.pathname).toBe("/learn");
  });

  it("opens the first task at the boundary", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(firstStop.releaseAtUtc));
    window.history.replaceState({}, "", "/learn");
    render(<LearnerJourney journeySource={{ loadBundle: async () => { throw new Error("Unavailable"); } }} />);
    vi.useRealTimers();
    fireEvent.click(await screen.findByRole("button", { name: "Start lesson" }));
    expect(window.location.pathname).toBe("/learn/puzzle");
    // A failed bundle leaves the learner able to return to the route.
    expect(await screen.findByRole("alert")).toHaveTextContent("This stop cannot be opened with the available content");
    fireEvent.click(screen.getByRole("button", { name: "Return to route" }));
    expect(window.location.pathname).toBe("/learn");
  });
});

it("keeps the selected answer and offers retry when checking fails", async () => {
  const submit = vi.fn().mockRejectedValueOnce(new Error("unavailable"))
    .mockResolvedValueOnce({ outcome: "accepted", message: "Greeting accepted." });
  const onFeedback = vi.fn();
  render(<FirstStopPuzzle onFeedback={onFeedback} onExit={() => {}} submit={submit} />);
  fireEvent.click(screen.getByRole("radio", { name: "Selamat pagi." }));
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Your answer could not be checked");
  expect(screen.getByRole("radio", { name: "Selamat pagi." })).toBeChecked();
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  await waitFor(() => expect(onFeedback).toHaveBeenCalledWith({ outcome: "accepted", message: "Greeting accepted." }));
});

it("announces checking and ignores a result after leaving the task", async () => {
  let resolveCheck!: (value: { outcome: "accepted"; message: string }) => void;
  const pending = new Promise<{ outcome: "accepted"; message: string }>(resolve => { resolveCheck = resolve; });
  const onFeedback = vi.fn();
  const { unmount } = render(<FirstStopPuzzle onFeedback={onFeedback} onExit={() => {}} submit={() => pending} />);
  fireEvent.click(screen.getByRole("radio", { name: "Selamat pagi." }));
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  expect(screen.getByRole("status")).toHaveTextContent("Checking answer");
  expect(screen.getByRole("button", { name: "Checking answer…" })).toBeDisabled();
  unmount();
  resolveCheck({ outcome: "accepted", message: "Greeting accepted." });
  await pending;
  expect(onFeedback).not.toHaveBeenCalled();
});
