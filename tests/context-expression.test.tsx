import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ContextExpressionPuzzle, contextExpressionView } from "../src/components/ContextExpressionPuzzle";
import { openAttemptContext } from "../src/domain/puzzle-attempt";
import { attemptVariantId } from "../src/domain/puzzle-progress";
import { contextScenario, type ContextScenario } from "./fixtures/context-expression";

const source: unknown = JSON.parse(readFileSync("public/content/offline-example-v1.json", "utf8"));
const manifest: unknown = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json", "utf8"));
function setup(scenario: ContextScenario = "kopitiam") {
  const data = contextScenario(source, scenario);
  const context = openAttemptContext(manifest, data.projection, data.puzzleId, data.stepId);
  if (!context) throw new Error("Fixture binding failed");
  const props = { context, projection: data.projection, profileId: "local-profile", onRecordAttempt: vi.fn(),
    onCheckpoint: vi.fn(), onContinue: vi.fn(), onExit: vi.fn(),
    createSubmission: () => ({ id: "attempt-1", submittedAtUtc: "2027-02-01T00:00:00.000Z" }) };
  return { ...data, context, props };
}
afterEach(cleanup);
describe("context expression matching", () => {
  it("keeps stable response identities across pair order and rejects malformed responses", () => {
    const pairs = [{ leftItemId: "a", rightItemId: "b" }, { leftItemId: "c", rightItemId: "d" }];
    expect(attemptVariantId({ kind: "context-expression-matching", pairs }))
      .toBe(attemptVariantId({ kind: "context-expression-matching", pairs: [...pairs].reverse() }));
    expect(attemptVariantId({ kind: "context-expression-matching", pairs: [pairs[0], pairs[0]] })).toBeNull();
    expect(attemptVariantId({ kind: "situation-register-choice", optionId: "option-a" })).toBe("option-a");
  });
  it("binds separate scenes and rejects mismatched versions, malformed hints and duplicate items", () => {
    const a = setup(), b = setup("office");
    expect(contextExpressionView(a.context, a.projection)?.scene).toContain("kopitiam");
    expect(contextExpressionView(b.context, b.projection)?.scene).toContain("office");
    const bad = structuredClone(a.projection);
    bad.puzzles.find(p => p.id === a.puzzleId)!.steps[0].hints[0].locale = "en";
    expect(contextExpressionView(a.context, bad)).toBeNull();
    const duplicate = structuredClone(a.projection);
    const left = duplicate.puzzles.find(p => p.id === a.puzzleId)!.steps[0].interaction.leftItems;
    left[1].id = left[0].id;
    expect(contextExpressionView(a.context, duplicate)).toBeNull();
  });
  it("keeps pairs, hints and targeted feedback through rejection, retry and acceptance", async () => {
    const { props, edition } = setup();
    let count = 0;
    props.createSubmission = () => ({ id: "attempt-" + ++count, submittedAtUtc: "2027-02-01T00:00:00.000Z" });
    render(<ContextExpressionPuzzle {...props} />);
    const selects = screen.getAllByRole("combobox") as HTMLSelectElement[];
    const prefix = `edition-${edition}-step-1-expression-`;
    expect(screen.getByRole("button", { name: "Check answer" })).toBeDisabled();
    fireEvent.change(selects[0], { target: { value: prefix + "2" } });
    await waitFor(() => expect(selects[1]).toBeEnabled());
    expect(selects[1].querySelector(`option[value="${prefix}2"]`)).toBeDisabled();
    fireEvent.change(selects[1], { target: { value: prefix + "1" } });
    await waitFor(() => expect(screen.getByRole("button", { name: "Check answer" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Show hint" }));
    await screen.findByText(/Perhatikan tujuan/);
    fireEvent.click(screen.getByRole("button", { name: "Reveal a little more" }));
    await screen.findByText(/Satu permintaan/);
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByRole("heading", { name: "Try again" });
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    const resumed = await screen.findAllByRole("combobox") as HTMLSelectElement[];
    fireEvent.change(resumed[0], { target: { value: "" } });
    await waitFor(() => expect(resumed[1]).toBeEnabled());
    fireEvent.change(resumed[1], { target: { value: "" } });
    await waitFor(() => expect(resumed[0]).toBeEnabled());
    fireEvent.change(resumed[0], { target: { value: prefix + "1" } });
    await waitFor(() => expect(resumed[1]).toBeEnabled());
    fireEvent.change(resumed[1], { target: { value: prefix + "2" } });
    await waitFor(() => expect(screen.getByRole("button", { name: "Check answer" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await screen.findByRole("heading", { name: "That fits the contexts" });
    expect(props.onRecordAttempt).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(props.onContinue).toHaveBeenCalledWith(expect.objectContaining({ phase: "debrief-or-exit" })));
  });
  it("retries a failed checkpoint without losing the selection", async () => {
    const { props } = setup("office");
    props.onCheckpoint.mockRejectedValueOnce(new Error("unavailable")).mockResolvedValue(undefined);
    render(<ContextExpressionPuzzle {...props} />);
    const select = screen.getAllByRole("combobox")[0] as HTMLSelectElement;
    fireEvent.change(select, { target: { value: "edition-08-step-1-expression-1" } });
    await screen.findByRole("button", { name: "Retry saving progress" });
    expect(select).toHaveValue("edition-08-step-1-expression-1");
    fireEvent.click(screen.getByRole("button", { name: "Retry saving progress" }));
    await waitFor(() => expect(select).toBeEnabled());
    expect(props.onCheckpoint.mock.calls[0][0]).toEqual(props.onCheckpoint.mock.calls[1][0]);
  });
});
