import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { lessonProductivePractice } from "../src/domain/lesson-productive-practice";
import { LessonProductivePractice } from "../src/components/LessonProductivePractice";

const projection = JSON.parse(readFileSync("artifacts/PACK-04/candidate/learnerProjection.json", "utf8"));
const expected = { versionId: projection.contentVersionRef.id as string, checksum: projection.contentVersionRef.checksum as string };
afterEach(cleanup);

describe("lesson productive practice", () => {
  it.each(["l01", "l34", "l60"])("binds %s prompts to the lesson's targets and original introductions", edition => {
    const practice = lessonProductivePractice(projection, edition, expected)!;
    const puzzle = projection.puzzles.find((p: { editionId: string }) => p.editionId === edition);
    expect(practice.prompts).toHaveLength(8);
    expect(practice.prompts.map(p => p.targetId)).toEqual(puzzle.steps.map((s: { targetId: string }) => s.targetId));
    for (const prompt of practice.prompts) {
      const source = projection.reviewPrompts.find((r: { id: string }) => r.id === prompt.id);
      expect([prompt.targetId, prompt.context, prompt.model]).toEqual([source.targetId, source.transferContext, source.answerModel]);
      if (edition !== "l60") expect(source.introducedByEditionId).toBe(edition);
      else expect(source.introducedByEditionId).not.toBe(edition);
    }
  });

  it("fails closed on version, checksum, ambiguous or cross-linked references", () => {
    expect(lessonProductivePractice(projection, "l01", { ...expected, versionId: "old" })).toBeNull();
    expect(lessonProductivePractice(projection, "l01", { ...expected, checksum: "a".repeat(64) })).toBeNull();
    const duplicate = structuredClone(projection);
    duplicate.reviewPrompts.push(duplicate.reviewPrompts[0]);
    expect(lessonProductivePractice(duplicate, "l01", expected)).toBeNull();
    const crossLinked = structuredClone(projection);
    crossLinked.reviewPrompts[0].introducedByEditionId = "l02";
    expect(lessonProductivePractice(crossLinked, "l01", expected)).toBeNull();
  });

  it("keeps replies local to the optional session, compares and clears on close", async () => {
    const storage = vi.spyOn(Storage.prototype, "setItem");
    render(<LessonProductivePractice projection={projection} editionId="l01" {...expected} preferredTargetId="l01-t01" />);
    const summary = screen.getByText("Optional writing practice");
    fireEvent.click(summary);
    const reply = await screen.findByLabelText("Your reply");
    expect(screen.queryByText("Model reply")).toBeNull();
    fireEvent.change(reply, { target: { value: "Jawapan peribadi" } });
    fireEvent.click(screen.getByRole("button", { name: "Compare with model" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Compare replies" })).toHaveFocus());
    expect(screen.getByText("Jawapan peribadi")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Needs practice" }));
    expect(screen.getByRole("status")).toHaveTextContent("Marked for your own practice");
    fireEvent.click(summary);
    await waitFor(() => expect(screen.queryByLabelText("Your reply")).toBeNull());
    fireEvent.click(summary);
    expect(await screen.findByLabelText("Your reply")).toHaveValue("");
    expect(storage).not.toHaveBeenCalled();
    storage.mockRestore();
  });

  it("clears a draft when the content version changes and exposes no stale model", async () => {
    const { rerender } = render(<LessonProductivePractice projection={projection} editionId="l01" {...expected} preferredTargetId="l01-t01" />);
    fireEvent.click(screen.getByText("Optional writing practice"));
    fireEvent.change(await screen.findByLabelText("Your reply"), { target: { value: "private" } });
    rerender(<LessonProductivePractice projection={projection} editionId="l01" {...expected} versionId="stale" preferredTargetId="l01-t01" />);
    expect(screen.getByText(/Optional writing practice is unavailable/)).toBeVisible();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.queryByLabelText("Your reply")).toBeNull();
  });
});
