import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StoryDiscovery } from "../src/components/StoryDiscovery";

const stories = [
  { editionId: "one", title: "First story", topics: ["Arc 1"], versionId: "v1", checksum: "a" },
  { editionId: "two", title: "Second story", topics: ["Arc 2"], versionId: "v1", checksum: "a" }
];
afterEach(cleanup);
describe("story discovery", () => {
  it("filters by topic and search and passes the version-bound selection", () => {
    const onRead = vi.fn();
    render(<StoryDiscovery stories={stories} onRead={onRead} onPocket={vi.fn()} offline={false} failed={false} onRetry={vi.fn()} />);
    fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "Arc 2" } });
    expect(screen.queryByText("First story")).toBeNull();
    fireEvent.change(screen.getByLabelText("Search stories"), { target: { value: "missing" } });
    expect(screen.getByText("No stories match your search.")).toBeTruthy();
    fireEvent.click(screen.getByText("Clear filters"));
    fireEvent.click(screen.getAllByText("Read story")[0]);
    expect(onRead).toHaveBeenCalledWith(stories[0]);
  });
  it("preserves saved phrase access during offline failure", () => {
    const onPocket = vi.fn();
    render(<StoryDiscovery stories={[]} onRead={vi.fn()} onPocket={onPocket} offline failed onRetry={vi.fn()} />);
    expect(screen.getByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByText("Open saved phrases"));
    expect(onPocket).toHaveBeenCalled();
  });
});
