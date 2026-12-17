import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SituationPuzzle, situationPresentation, situationView, type SituationPuzzleProps } from "../src/components/SituationPuzzle";
import { initialAttempt, openAttemptContext, transitionAttempt } from "../src/domain/puzzle-attempt";

const manifest = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json", "utf8"));
const projection = JSON.parse(readFileSync("public/content/offline-example-v1.json", "utf8"));
const context = openAttemptContext(manifest, projection, "edition-01-puzzle", "edition-01-step-1");
if (!context) throw new Error("Fixture binding failed");
const props = (): SituationPuzzleProps => ({
  context, projection,
  createSubmission: () => ({ id: "attempt-one", submittedAtUtc: "2026-12-15T10:00:00Z" }),
  onRecordAttempt: vi.fn(), onContinue: vi.fn(), onExit: vi.fn(),
});
afterEach(cleanup);

describe("situation puzzle", () => {
  it("keeps provisional option register metadata out of the learner view", () => {
    const changed = structuredClone(projection);
    const puzzle = changed.puzzles.find((p: { id: string }) => p.id === context.ref.puzzle.id);
    const step = puzzle.steps.find((s: { id: string }) => s.id === context.ref.stepId);
    step.interaction.options.forEach((o: { register: string }) => { o.register = "formal"; });
    const view = situationView(context, changed);
    expect(view).not.toBeNull();
    expect(view?.options.every(option => Object.keys(option).sort().join(",") === "id,label")).toBe(true);
  });

  it("exposes the shared attempt phases as reusable presentation states", () => {
    const ready = initialAttempt(context);
    expect(situationPresentation(ready)).toMatchObject({ editable: true, feedback: false, canRevealHint: true, hintsShown: 0 });
    const first = transitionAttempt(context, ready, { kind: "hint" }).state;
    const second = transitionAttempt(context, first, { kind: "hint" }).state;
    expect(situationPresentation(second)).toMatchObject({ editable: true, canRevealHint: false, hintsShown: 2 });
    const exited = transitionAttempt(context, second, { kind: "exit" }).state;
    expect(situationPresentation(exited)).toMatchObject({ editable: false, feedback: false, canRevealHint: false });
  });

  it("reveals both hints in order, routes feedback, retries and continues", async () => {
    const input = props();
    let submission = 0;
    input.createSubmission = () => ({ id: "attempt-" + ++submission, submittedAtUtc: "2026-12-15T10:00:00Z" });
    render(<SituationPuzzle {...input} />);
    const check = screen.getByRole("button", { name: "Check answer" });
    expect(check).toBeDisabled();
    expect(screen.getByRole("group", { name: "Synthetic prompt edition-01-step-1" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: /Synthetic distractor/ }));
    expect(check).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Show hint" }));
    expect(screen.getByText("Notice the relationship in the context.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Reveal a little more" }));
    expect(screen.getByText("Compare the register and the intended meaning.")).toBeVisible();
    expect(screen.getByRole("radio", { name: /Synthetic distractor/ })).toBeChecked();
    fireEvent.click(check);
    await screen.findByText("Synthetic rejected feedback for structural testing.");
    expect(input.onRecordAttempt).toHaveBeenCalledWith(expect.objectContaining({
      kind: "record-attempt", result: { outcome: "rejected", feedbackRefId: "edition-01-step-1-feedback-reject" },
      snapshot: expect.objectContaining({ hintLevel: 2 }),
    }));
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    fireEvent.click(screen.getByRole("radio", { name: /Synthetic correct choice/ }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText("Synthetic accepted feedback for structural testing.");
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(input.onContinue).toHaveBeenCalledWith(expect.objectContaining({ phase: "debrief-or-exit", submissionCount: 2 })));
  });

  it("rejects mismatched projections and malformed hints before rendering", () => {
    const changed = structuredClone(projection);
    changed.contentVersionRef.checksum = "0".repeat(64);
    expect(situationView(context, changed)).toBeNull();
    changed.contentVersionRef = projection.contentVersionRef;
    changed.puzzles[0].steps[0].hints[1].locale = "en";
    render(<SituationPuzzle {...props()} projection={changed} />);
    expect(screen.getByRole("alert")).toHaveTextContent("This puzzle is unavailable");
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("retains the selection if recording fails and permits retry", async () => {
    const input = props();
    input.onRecordAttempt = vi.fn().mockRejectedValueOnce(new Error("unavailable")).mockResolvedValueOnce(undefined);
    render(<SituationPuzzle {...input} />);
    fireEvent.click(screen.getByRole("radio", { name: /Synthetic correct choice/ }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText("Your answer could not be saved. Try checking it again.");
    expect(screen.getByRole("radio", { name: /Synthetic correct choice/ })).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText("Synthetic accepted feedback for structural testing.");
    await waitFor(() => expect(input.onRecordAttempt).toHaveBeenCalledTimes(2));
    expect(vi.mocked(input.onRecordAttempt).mock.calls[0][0].snapshot.id)
      .toBe(vi.mocked(input.onRecordAttempt).mock.calls[1][0].snapshot.id);
  });

  it("ignores a completed write after leaving the puzzle", async () => {
    const input = props();
    let resolveWrite!: () => void;
    input.onRecordAttempt = () => new Promise<void>(resolve => { resolveWrite = resolve; });
    input.onFeedback = vi.fn();
    const { unmount } = render(<SituationPuzzle {...input} />);
    fireEvent.click(screen.getByRole("radio", { name: /Synthetic correct choice/ }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(screen.getByRole("button", { name: "Checking answer…" })).toBeDisabled();
    unmount();
    resolveWrite();
    await Promise.resolve();
    expect(input.onFeedback).not.toHaveBeenCalled();
  });

  it("uses the evaluator route for an alternate accepted option", async () => {
    // Synthetic route variation exercises multiple accepted IDs without comparing visible labels.
    const alternate = structuredClone(manifest);
    const route = alternate.puzzles[0].steps[0].responseRoutes[1];
    route.outcome = "accepted";
    route.feedbackRefId = "edition-01-step-1-feedback-accept";
    const bound = openAttemptContext(alternate, projection, "edition-01-puzzle", "edition-01-step-1");
    expect(bound).not.toBeNull();
    render(<SituationPuzzle {...props()} context={bound} />);
    fireEvent.click(screen.getByRole("radio", { name: /Synthetic distractor/ }));
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByText("Synthetic accepted feedback for structural testing.");
  });
});
