import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DueReview, type DueReviewProps } from "../src/components/DueReview";
import { TIME_ZONE_RULES_VERSION } from "../src/domain/calendar";
import type { ReviewScheduleV1 } from "../src/domain/review-scheduling";

const clock: DueReviewProps["clock"] = {
  version: "1.0.0", algorithm: "review-v1", nowUtc: "2026-01-04T21:00:00Z",
  lastObservedNowUtc: "2026-01-04T21:00:00Z", profileTimezone: "America/New_York",
  timezoneRulesVersion: TIME_ZONE_RULES_VERSION,
};
const schedules: ReviewScheduleV1[] = [1, 2, 3, 4, 5].map(n => ({
  version: "1.0.0", algorithm: "review-v1", scheduleId: "schedule-" + n, profileId: "profile",
  targetId: "target-00" + n, reviewPromptId: "review-" + n, promptContentVersionId: "pack-1",
  editionOrdinal: n, scheduledAtUtc: "2026-01-03T02:00:00Z", stage: 1,
  dueAtUtc: "2026-01-04T21:00:00Z", deferUntilUtc: null,
}));
const projection: DueReviewProps["projection"] = {
  contentVersionRef: { id: "pack-1" },
  editions: [{ id: "edition-01" }],
  reviewPrompts: schedules.map(s => ({ id: s.reviewPromptId, targetId: s.targetId,
    transferContext: "New situation " + s.editionOrdinal, introducedByEditionId: "edition-01" })),
};
function props(overrides: Partial<DueReviewProps> = {}): DueReviewProps {
  return { schedules, clock, profileId: "profile", projection,
    onAnswer: vi.fn().mockResolvedValue({ feedback: "Response recorded." }),
    onDefer: vi.fn().mockResolvedValue(undefined), onExit: vi.fn(), ...overrides };
}
afterEach(cleanup);
describe("due review", () => {
  it("uses the inclusive boundary and profile zone, including rollback", () => {
    const p = props({ schedules: schedules.slice(0, 1),
      clock: { ...clock, nowUtc: "2026-01-04T20:59:59Z", lastObservedNowUtc: "2026-01-04T20:59:59Z" } });
    const { rerender } = render(<DueReview {...p} />);
    expect(screen.getByRole("heading", { name: "No reviews due" })).toBeVisible();
    rerender(<DueReview {...p} clock={clock} />);
    expect(screen.getByText(/Due 4 Jan 2026 at 16:00 America\/New_York \(UTC−05:00\)/)).toBeVisible();
    rerender(<DueReview {...p} clock={{ ...clock, nowUtc: "2026-01-04T12:00:00Z" }} />);
    expect(screen.getByText("New situation 1")).toBeVisible();
  });
  it("shows one item, preserves position, and reaches empty after the final answer", async () => {
    const p = props();
    render(<DueReview {...p} />);
    expect(screen.getByText("Position 1 of 5 · 5 due")).toBeVisible();
    expect(screen.getByText(/first practiced this word in Day 01/)).toBeVisible();
    expect(screen.queryByText("New situation 2")).toBeNull();
    expect(screen.getByRole("button", { name: "Check answer" })).toBeDisabled();
    for (let n = 1; n <= 5; n++) {
      fireEvent.change(screen.getByLabelText("Your reply"), { target: { value: "A response" } });
      fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
      await screen.findByRole("heading", { name: "Review feedback" });
      expect(p.onAnswer).toHaveBeenLastCalledWith({ schedule: schedules[n - 1], response: "A response" });
      fireEvent.click(screen.getByRole("button", { name: "Continue" }));
      if (n < 5) expect(screen.getByText(`Position ${n + 1} of 5 · ${5 - n} due`)).toBeVisible();
    }
    expect(screen.getByRole("heading", { name: "No reviews due" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Back to today" }));
    expect(p.onExit).toHaveBeenCalledOnce();
  });
  it("defers without answering and confirms the profile-local next availability", async () => {
    const p = props({ schedules: schedules.slice(0, 1) });
    render(<DueReview {...p} />);
    fireEvent.click(screen.getByRole("button", { name: "Defer today" }));
    await screen.findByRole("heading", { name: "Review deferred" });
    expect(p.onDefer).toHaveBeenCalledWith(schedules[0]);
    expect(p.onAnswer).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("4 Jan 2026 at 20:00 America/New_York");
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("heading", { name: "No reviews due" })).toBeVisible();
  });
  it("keeps a failed submission available for retry", async () => {
    const onAnswer = vi.fn().mockRejectedValueOnce(new Error("write failed")).mockResolvedValue({ feedback: "Done" });
    render(<DueReview {...props({ onAnswer })} />);
    fireEvent.change(screen.getByLabelText("Your reply"), { target: { value: "reply" } });
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("could not be confirmed");
    expect(screen.getByLabelText("Your reply")).toHaveValue("reply");
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Review feedback" })).toBeVisible());
  });
  it("does not substitute a missing or different content version", () => {
    render(<DueReview {...props({ projection: { ...projection, contentVersionRef: { id: "new-pack" } } })} />);
    expect(screen.getByRole("heading", { name: "Review unavailable" })).toBeVisible();
    expect(screen.queryByLabelText("Your reply")).toBeNull();
  });
});

it("does not let an unavailable older version block a current due review", () => {
  render(<DueReview {...props({ schedules: [{ ...schedules[0], promptContentVersionId: "old-pack" }, schedules[1]] })} />);
  expect(screen.getByText("New situation 2")).toBeVisible();
  expect(screen.getByText(/older review\(s\) are unavailable/)).toBeVisible();
});
