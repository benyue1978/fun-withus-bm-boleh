import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LearnerJourney } from "../src/App";

const start = Date.parse("2026-12-19T12:00:00.000Z");
vi.mock("../src/learner/journey-overview", () => ({
  loadJourneyOverview: async () => {
    const now = Date.now();
    const deadlines = [start + 1000, start + 2000];
    const future = deadlines.find(at => at > now);
    const stop = { id: "edition-01", ordinal: 1, releaseLocalDate: "2026-12-01", puzzleId: "puzzle-01",
      sparkId: "spark-01", status: "not-started", completedSteps: 0, totalSteps: 8, earlierVersions: 0 };
    return { nextDueAtUtc: future ? new Date(future).toISOString() : null,
      journey: { current: stop, stops: [stop], catchUp: null, packComplete: false,
        dueCount: deadlines.filter(at => at <= now).length, localDate: "2026-12-19",
        timeZone: "Asia/Kuala_Lumpur", clockMovedBackward: false }, projection: {} };
  },
}));
vi.mock("../src/learner/ChallengeRoute", () => ({
  ChallengeRoute: () => <label>Unfinished reply<input /></label>,
}));

afterEach(() => {
  cleanup(); vi.useRealTimers(); window.history.replaceState({}, "", "/");
});

async function openJourney() {
  vi.useFakeTimers();
  vi.setSystemTime(start);
  window.history.replaceState({}, "", "/learn");
  await act(async () => {
    render(<LearnerJourney journeySource={{ loadBundle: async () => ({ projection: {}, manifest: {} }) }} />);
  });
}

it("refreshes the idle Today count at successive due and deferred deadlines", async () => {
  await openJourney();
  expect(screen.getByText("0 due")).toBeVisible();
  await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  expect(screen.getByText("1 due")).toBeVisible();
  await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  expect(screen.getByText("2 due")).toBeVisible();
  expect(vi.getTimerCount()).toBe(0);
});

it("keeps an unfinished answer mounted when a review becomes due", async () => {
  await openJourney();
  await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Start lesson" })); });
  const reply = screen.getByRole("textbox", { name: "Unfinished reply" });
  fireEvent.change(reply, { target: { value: "selamat" } });
  await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
  expect(screen.getByRole("textbox", { name: "Unfinished reply" })).toBe(reply);
  expect(reply).toHaveValue("selamat");
});

it("rearms an existing deadline when the device clock moves backward", async () => {
  await openJourney();
  vi.setSystemTime(start - 1000);
  await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  expect(screen.getByText("0 due")).toBeVisible();
  await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  expect(screen.getByText("1 due")).toBeVisible();
});

it("refreshes after focus and visibility changes when a tab was suspended", async () => {
  await openJourney();
  vi.setSystemTime(start + 1000);
  await act(async () => { fireEvent(window, new Event("focus")); });
  expect(screen.getByText("1 due")).toBeVisible();
  vi.setSystemTime(start + 2000);
  await act(async () => { fireEvent(document, new Event("visibilitychange")); });
  expect(screen.getByText("2 due")).toBeVisible();
});
