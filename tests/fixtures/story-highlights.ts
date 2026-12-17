import { sparkFixture } from "./spark-reading";

export function storyHighlights() {
  const projection = structuredClone(sparkFixture);
  const start = [...projection.sparks[0].body.split("Penjual")[0]].length;
  projection.sparks[0].highlightRefIds.push("highlight-02");
  projection.highlightRefs.push({ ...projection.highlightRefs[0], id: "highlight-02", targetId: "target-02",
    startOffset: start, endOffset: start + 7 });
  projection.puzzles[0].steps.push({ targetId: "target-02" });
  projection.targets.push({ id: "target-02", glosses: [{ locale: "en", text: "seller" }] });
  return projection;
}
