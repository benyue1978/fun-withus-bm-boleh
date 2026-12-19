import { webcrypto } from "node:crypto";
import { readFileSync } from "node:fs";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SparkReading, type SparkReadingProps } from "../src/components/SparkReading";
import { storyHighlights } from "./fixtures/story-highlights";
import { sparkFixture } from "./fixtures/spark-reading";
import type { SavedTarget } from "../src/domain/progress";
import { EditionOpenPending } from "../src/domain/edition-progress";

vi.stubGlobal("crypto", webcrypto);
afterEach(cleanup);
function setup() {
  let saved: SavedTarget[] = [];
  const repository: SparkReadingProps["repository"] = {
    readSavedTargets: vi.fn(async () => saved),
    recoverPendingActions: vi.fn(async () => []),
    saveTarget: vi.fn(async action => { saved = [action.savedTarget]; return { kind: "persisted", actionId: action.id }; }),
    unsaveTarget: vi.fn(async action => { saved = []; return { kind: "persisted", actionId: action.id }; }),
    retryAction: vi.fn(async id => ({ kind: "persisted", actionId: id })),
  };
  let id = 0;
  const props: SparkReadingProps = { projection: sparkFixture, editionId: "edition-01", targetId: "target-01",
    profileId: "profile", repository, createId: () => String(++id), nowUtc: () => "2027-02-01T00:00:00Z",
    onFinish: vi.fn(), onExit: vi.fn() };
  return props;
}
describe("Spark reading", () => {
  it.each([
    { editionId: "l01", titleLocale: "ms-MY" },
    { editionId: "l57", titleLocale: "en-MY" },
  ])("labels actual $editionId story and gloss languages", async ({ editionId, titleLocale }) => {
    const projection = JSON.parse(readFileSync("artifacts/LANG-FIX-04-BUILD/candidate/projection.json", "utf8")) as {
      sparks: { id: string; editionId: string; title: string; highlightRefIds: string[] }[];
      highlightRefs: { id: string; targetId: string }[];
      targets: { id: string; glosses: { text: string; locale: string }[] }[];
    };
    const spark = projection.sparks.find(s => s.editionId === editionId)!;
    const highlight = projection.highlightRefs.find(h => h.id === spark.highlightRefIds[0])!;
    const gloss = projection.targets.find(t => t.id === highlight.targetId)!.glosses[0];
    render(<SparkReading {...setup()} projection={projection} editionId={editionId} targetId={highlight.targetId} />);
    expect(await screen.findByRole("heading", { name: spark.title })).toHaveAttribute("lang", titleLocale);
    const word = await waitFor(() => {
      const button = document.querySelector<HTMLButtonElement>(".spark-reading__highlight");
      expect(button).toBeTruthy();
      return button!;
    });
    expect(word.closest("p")).toHaveAttribute("lang", "ms-MY");
    fireEvent.click(word);
    expect(screen.getByText(gloss.text, { exact: true })).toHaveAttribute("lang", gloss.locale);
  });

  it("does not present a legacy or differently pinned save as this story", async () => {
    const props = setup();
    vi.mocked(props.repository.readSavedTargets).mockResolvedValue([{
      id: "old", profileId: "profile", targetId: "target-01", contextRef: "highlight-01",
      contentVersionId: "pack-test", packChecksum: "b".repeat(64), createdAt: "2027-02-01T00:00:00Z",
    }]);
    render(<SparkReading {...props} />);
    await screen.findByText(/saved record belongs to another context or version/);
    expect(screen.getByRole("button", { name: "Save to Pocket" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "Save to Pocket" }));
    expect(screen.queryByRole("button", { name: "Undo save" })).toBeNull();
  });
  it("records only a verified opening and retries an unconfirmed opening before finishing", async () => {
    const props = setup();
    const projection = { ...sparkFixture, contentVersionRef: { ...sparkFixture.contentVersionRef, checksum: "a".repeat(64) } };
    const onOpened = vi.fn().mockRejectedValueOnce(new EditionOpenPending("memory-only")).mockResolvedValueOnce(undefined);
    const { rerender } = render(<SparkReading {...props} projection={projection} targetId="other" onOpened={onOpened} />);
    await screen.findByRole("heading", { name: "Spark unavailable" });
    expect(onOpened).not.toHaveBeenCalled();
    rerender(<SparkReading {...props} projection={projection} onOpened={onOpened} />);
    await screen.findByText(/only in this session/);
    expect(screen.getByRole("button", { name: "Finish edition" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Retry story progress" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Finish edition" })).toBeEnabled());
    expect(onOpened).toHaveBeenCalledTimes(2);
    expect(onOpened).toHaveBeenLastCalledWith({ editionId: "edition-01", sparkId: "spark-01",
      contentVersionId: "pack-test", packChecksum: "a".repeat(64) });
  });
  it("links the Unicode-scalar highlight to its target gloss and confirms save and undo", async () => {
    const props = setup();
    render(<SparkReading {...props} />);
    const highlight = await screen.findByRole("button", { name: "dibungkus" });
    fireEvent.click(highlight);
    expect(screen.getByText("to be wrapped for takeaway")).toBeVisible();
    await waitFor(() => expect(screen.getByRole("button", { name: "Save to Pocket" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Save to Pocket" }));
    await screen.findByText("Saved to Pocket.");
    expect(props.repository.saveTarget).toHaveBeenCalledWith(expect.objectContaining({
      kind: "save-target", savedTarget: expect.objectContaining({ targetId: "target-01", contextRef: "highlight-01" }),
    }));
    fireEvent.click(screen.getByRole("button", { name: "Undo save" }));
    await screen.findByText("Not saved to Pocket.");
    expect(props.repository.unsaveTarget).toHaveBeenCalledOnce();
  });
  it("keeps an unconfirmed save pending and retries the same action", async () => {
    const props = setup();
    const originalSave = vi.mocked(props.repository.saveTarget).getMockImplementation()!;
    let pendingAction: Parameters<typeof props.repository.saveTarget>[0];
    vi.mocked(props.repository.saveTarget).mockImplementationOnce(async action => {
      pendingAction = action;
      return { kind: "memory-only-pending", actionId: action.id, reason: "Unavailable", lossWarning: "May be lost" };
    });
    vi.mocked(props.repository.retryAction).mockImplementationOnce(async id => {
      await originalSave(pendingAction);
      return { kind: "persisted", actionId: id };
    });
    render(<SparkReading {...props} />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Save to Pocket" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Save to Pocket" }));
    await screen.findByText(/only in this session/);
    expect(screen.queryByText("Saved to Pocket.")).toBeNull();
    expect(screen.getByRole("button", { name: "Finish edition" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Retry save" }));
    await screen.findByText("Saved to Pocket.");
    const action = vi.mocked(props.repository.saveTarget).mock.calls[0][0];
    expect(props.repository.retryAction).toHaveBeenCalledWith(action.id);
  });
  it("keeps the last confirmed save visible until an undo is acknowledged", async () => {
    const props = setup();
    vi.mocked(props.repository.unsaveTarget).mockResolvedValueOnce({
      kind: "journaled-pending", actionId: "undo", reason: "Commit pending",
    });
    render(<SparkReading {...props} />);
    await waitFor(() => expect(screen.getByRole("button", { name: "Save to Pocket" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Save to Pocket" }));
    await screen.findByText("Saved to Pocket.");
    fireEvent.click(screen.getByRole("button", { name: "Undo save" }));
    await screen.findByText(/pending in the local journal/);
    expect(screen.queryByText("Not saved to Pocket.")).toBeNull();
    expect(screen.getByRole("button", { name: "Retry undo" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Back to today" })).toBeDisabled();
  });
  it("explores and revisits independent highlights with version-bound saves", async () => {
    const props = setup();
    const projection = storyHighlights();
    projection.highlightRefs.push({ ...projection.highlightRefs[0], id: "undeclared", targetId: "missing" });
    render(<SparkReading {...props} projection={projection} />);
    await screen.findByRole("button", { name: "dibungkus" });
    const second = screen.getByRole("button", { name: "Penjual" });
    fireEvent.click(second);
    await screen.findByText("seller");
    await waitFor(() => expect(screen.getByRole("button", { name: "Save to Pocket" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Save to Pocket" }));
    await screen.findByText("Saved to Pocket.");
    expect(props.repository.saveTarget).toHaveBeenCalledWith(expect.objectContaining({
      savedTarget: expect.objectContaining({ targetId: "target-02", contextRef: "highlight-02",
        contentVersionId: "pack-test", packChecksum: "a".repeat(64) }),
    }));
    await waitFor(() => expect(screen.getByRole("button", { name: "dibungkus" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "dibungkus" }));
    await screen.findByText("to be wrapped for takeaway");
    await screen.findByText("Not saved to Pocket.");
    fireEvent.click(screen.getByRole("button", { name: "Penjual" }));
    await screen.findByText("Saved to Pocket.");
  });
  it("resolves repeated targets and earlier-edition highlights by reference", async () => {
    const props = setup();
    const projection = storyHighlights();
    projection.puzzles[0].steps = projection.puzzles[0].steps.filter(step => step.targetId !== "target-02");
    projection.sparks[0].highlightRefIds.push("highlight-03");
    projection.highlightRefs.push({ ...projection.highlightRefs[1], id: "highlight-03", targetId: "target-01",
      startOffset: projection.highlightRefs[1].endOffset + 1, endOffset: projection.highlightRefs[1].endOffset + 5 });
    render(<SparkReading {...props} projection={projection} />);
    await screen.findByRole("button", { name: "dibungkus" });
    fireEvent.click(screen.getByRole("button", { name: "Penjual" }));
    await screen.findByText("seller");
    fireEvent.click(screen.getByRole("button", { name: "itu", exact: true }));
    await screen.findByText("to be wrapped for takeaway");
    await waitFor(() => expect(screen.getByRole("button", { name: "Save to Pocket" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "Save to Pocket" }));
    await screen.findByText("Saved to Pocket.");
    expect(props.repository.saveTarget).toHaveBeenCalledWith(expect.objectContaining({
      savedTarget: expect.objectContaining({ targetId: "target-01", contextRef: "highlight-03" }),
    }));
    await waitFor(() => expect(screen.getByRole("button", { name: "dibungkus" })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "dibungkus" }));
    await screen.findByText(/saved record belongs to another context or version/);
    expect(screen.getByRole("button", { name: "Save to Pocket" })).toHaveAttribute("aria-disabled", "true");
    fireEvent.click(screen.getByRole("button", { name: "Save to Pocket" }));
    expect(screen.queryByRole("button", { name: "Undo save" })).toBeNull();
    expect(props.repository.saveTarget).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.getByRole("button", { name: "itu", exact: true })).toBeEnabled());
    fireEvent.click(screen.getByRole("button", { name: "itu", exact: true }));
    await screen.findByText("Saved to Pocket.");
  });
  it("rejects a mismatched target or altered body", async () => {
    const props = setup();
    const { rerender } = render(<SparkReading {...props} targetId="other" />);
    await screen.findByRole("heading", { name: "Spark unavailable" });
    const altered = structuredClone(sparkFixture);
    altered.sparks[0].body += " Changed.";
    rerender(<SparkReading {...props} projection={altered} />);
    await screen.findByRole("heading", { name: "Spark unavailable" });
    expect(props.repository.saveTarget).not.toHaveBeenCalled();
  });
});
