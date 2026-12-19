import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StoryDiscovery, storyTopics } from "../src/components/StoryDiscovery";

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
    fireEvent.click(screen.getByRole("button", { name: "Read story: First story" }));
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

it("uses authored arc titles for completed stories in the matching projection", () => {
  const projection = {
    contentVersionRef: { id: "v1", checksum: "hash" },
    editions: [{ id: "one", arcId: "arc-01", sparkId: "s", puzzleInstanceId: "p" }],
    sparks: [{ id: "s", editionId: "one", title: "A story" }],
    puzzles: [{ id: "p", editionId: "one", steps: [] }], targets: []
  };
  const journey = { stops: [{ id: "one", status: "complete" }] } as unknown as import("../src/domain/daily-journey").DailyJourney;
  expect(storyTopics(projection, journey, { "arc-01": "Food and markets" })).toEqual([
    { editionId: "one", title: "A story", topics: ["Food and markets"], versionId: "v1", checksum: "hash" }
  ]);
  expect(storyTopics(projection, journey)[0].topics).toEqual([]);
});

it("searches normalized story text and linked labels while preserving topic and offline state", () => {
  const projection = {
    contentVersionRef: { id: "v1", checksum: "hash" },
    editions: [{ id: "one", arcId: "arc", sparkId: "s", puzzleInstanceId: "p" }],
    sparks: [{ id: "s", editionId: "one", title: "A story", body: "Mereka berjalan ke café.", highlightRefIds: ["h"] }],
    puzzles: [{ id: "p", editionId: "one", steps: [] }],
    highlightRefs: [{ id: "h", sparkId: "s", targetId: "t" }],
    targets: [{ id: "t", forms: ["berjalan"], glosses: [{ text: "walk" }], editorialNote: "privateword" }]
  };
  const journey = { stops: [{ id: "one", status: "complete" }] } as unknown as import("../src/domain/daily-journey").DailyJourney;
  const results = storyTopics(projection, journey, { arc: "Travel" });
  const onRead = vi.fn();
  render(<StoryDiscovery stories={results} onRead={onRead} onPocket={vi.fn()} offline failed={false} onRetry={vi.fn()} />);
  const search = screen.getByLabelText("Search stories");
  fireEvent.change(search, { target: { value: "CAFE\u0301 walk" } });
  expect(screen.getByText("1 story found")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "Travel" } });
  fireEvent.click(screen.getByRole("button", { name: "Read story: A story" }));
  expect(onRead).toHaveBeenCalledWith(results[0]);
  fireEvent.change(search, { target: { value: "privateword" } });
  expect(screen.getByText("0 stories found")).toBeTruthy();
  projection.highlightRefs[0].sparkId = "other";
  expect(storyTopics(projection, journey)).toEqual([]);
});

it("renders original Unicode and safe highlights for multiple terms and labels", () => {
  const story = { ...stories[0], searchText: "Cafe\u0301 <script>alert</script> café walk slowly", searchParts: ["Cafe\u0301 <script>alert</script> café", "walk slowly"] };
  render(<StoryDiscovery stories={[story]} onRead={vi.fn()} onPocket={vi.fn()} offline failed={false} onRetry={vi.fn()} />);
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "CAFÉ walk" } });
  expect([...document.querySelectorAll("mark")].map(m => m.textContent)).toEqual(["Cafe\u0301", "café", "walk"]);
  expect(document.querySelector("script")).toBeNull();
  fireEvent.change(search, { target: { value: "absent" } });
  expect(screen.getByText("No stories match your search.")).toBeTruthy();
  expect(document.querySelectorAll("mark")).toHaveLength(0);
});

it("labels matching snippets with the language of each source part", () => {
  const projection = {
    contentVersionRef: { id: "v1", checksum: "hash" },
    editions: [{ id: "one", sparkId: "s", puzzleInstanceId: "p" }],
    sparks: [{ id: "s", editionId: "one", title: "A story", body: "Mereka pulang.", highlightRefIds: ["h"] }],
    puzzles: [{ id: "p", editionId: "one", learningLocale: "ms-MY", steps: [] }],
    highlightRefs: [{ id: "h", sparkId: "s", targetId: "t" }],
    targets: [{ id: "t", forms: ["berjalan"], glosses: [{ text: "walk", locale: "en-MY" }] }]
  };
  const journey = { stops: [{ id: "one", status: "complete" }] } as unknown as import("../src/domain/daily-journey").DailyJourney;
  render(<StoryDiscovery stories={storyTopics(projection, journey)} onRead={vi.fn()} onPocket={vi.fn()}
    offline={false} failed={false} onRetry={vi.fn()} />);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "berjalan walk" } });
  expect(screen.getByText("berjalan").closest("p")).toHaveAttribute("lang", "ms-MY");
  expect(screen.getByText("walk").closest("p")).toHaveAttribute("lang", "en-MY");
});

it("highlights Greek final sigma consistently with search folding", () => {
  render(<StoryDiscovery stories={[{ ...stories[0], title: "ΟΣ" }]} onRead={vi.fn()} onPocket={vi.fn()} offline={false} failed={false} onRetry={vi.fn()} />);
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "ΟΣ" } });
  expect(document.querySelector("mark")?.textContent).toBe("ΟΣ");
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "ος" } });
  expect(document.querySelector("mark")?.textContent).toBe("ΟΣ");
});
