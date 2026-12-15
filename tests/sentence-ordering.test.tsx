import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, cleanup } from "@testing-library/react";
import { SentenceOrderingPuzzle, orderingView } from "../src/components/SentenceOrderingPuzzle";
import { initialAttempt, openAttemptContext, transitionAttempt, resumeAttempt } from "../src/domain/puzzle-attempt";
// @ts-expect-error Test-only JavaScript fixture builder.
import { sentenceOrderData } from "./browser/fixtures/sentence-order-data.mjs";

const { manifest, projection } = sentenceOrderData();
const context = openAttemptContext(manifest, projection, "edition-03-puzzle", "edition-03-step-1")!;
const response = (order: number[]) => ({ kind: "sentence-ordering", orderedItemIds: order.map(n => "edition-03-step-1-item-" + n) });
const submit = (order: number[]) => {
  const draft = transitionAttempt(context, initialAttempt(context), { kind: "edit", draft: response(order) }).state;
  return transitionAttempt(context, draft, { kind: "submit", id: "attempt-1", submittedAtUtc: "2027-02-01T00:00:00Z" });
};
describe("sentence ordering contract", () => {
  it("routes exact natural variants and rejects invalid or unknown orders", () => {
    expect(context).toBeTruthy();
    expect(submit([1, 2, 3]).state.phase).toBe("accepted");
    expect(submit([3, 1, 2]).state.phase).toBe("accepted");
    expect(submit([2, 1, 3]).state.phase).toBe("rejected");
    expect(submit([1, 1, 3]).state.phase).toBe("unmatched");
    expect(submit([1, 2, 9]).state.phase).toBe("unmatched");
    expect(submit([1, 2]).effects.some(e => e.kind === "record-attempt")).toBe(false);
    const accepted = submit([3, 1, 2]).state;
    const exited = transitionAttempt(context, accepted, { kind: "exit" }).state;
    expect(resumeAttempt(context, exited)).toMatchObject({ kind: "resumed", state: accepted });
  });
  it("rejects mismatched projection and preserves a failed checkpoint for retry", async () => {
    expect(orderingView(context, { ...projection, packVersion: "wrong" })).toBeNull();
    const onCheckpoint = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
    render(<SentenceOrderingPuzzle context={context} projection={projection} onCheckpoint={onCheckpoint}
      createSubmission={() => ({ id: "attempt-1", submittedAtUtc: "2027-02-01T00:00:00Z" })}
      onContinue={() => {}} onExit={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Move pintu itu up" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Retry saving progress" })).toBeVisible());
    fireEvent.click(screen.getByRole("button", { name: "Retry saving progress" }));
    await waitFor(() => expect(onCheckpoint).toHaveBeenCalledTimes(2));
    expect(onCheckpoint.mock.calls[0]).toEqual(onCheckpoint.mock.calls[1]);
    cleanup();
  });
});
