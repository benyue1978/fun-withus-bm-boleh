import { createRoot } from "react-dom/client";
import { useState } from "react";
import { JourneyEditionSpark } from "../../src/components/JourneyEditionSpark";
import { LearnerPocket } from "../../src/components/LearnerPocket";
import { storyHighlights } from "../fixtures/story-highlights";
import "../../src/app.css";

const projection = storyHighlights();
projection.targets = projection.targets.map(t => ({ ...t, forms: [t.id === "target-02" ? "Penjual" : "dibungkus"] }));
// The story retains its earlier highlight while the current puzzle teaches another target.
projection.puzzles[0].steps = [{ targetId: "target-01" }];
const loadBundle = async () => ({ projection, manifest: {} });
function Harness() {
  const [screen, setScreen] = useState<"story" | "pocket">("story");
  const [target, setTarget] = useState("target-01");
  return <main className="learner-main">{screen === "story" ?
    <JourneyEditionSpark key={target} editionId="edition-01" targetId={target} loadBundle={loadBundle}
      onExit={() => setScreen("pocket")} onPendingChange={() => {}} /> :
    <LearnerPocket loadBundle={loadBundle} onRevisit={(_, id) => { setTarget(id); setScreen("story"); }}
      onExit={() => setScreen("story")} onPendingChange={() => {}} />}</main>;
}
createRoot(document.getElementById("root")!).render(<Harness />);
