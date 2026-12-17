import { createRoot } from "react-dom/client";
import { useState } from "react";
import { SparkReading } from "../../src/components/SparkReading";
import { IndexedDBProgressRepository } from "../../src/adapters/indexeddb-progress";
import { storyHighlights } from "../fixtures/story-highlights";
import "../../src/app.css";

const projection = storyHighlights();
function Harness() {
  const [repository] = useState(() => new IndexedDBProgressRepository({ databaseName: "story-highlights-test" }));
  return <main className="learner-main"><SparkReading projection={projection} editionId="edition-01"
    targetId="target-01" profileId="test" repository={repository} createId={() => crypto.randomUUID()}
    nowUtc={() => new Date().toISOString()} onFinish={() => {}} onExit={() => {}} /></main>;
}
createRoot(document.getElementById("root")!).render(<Harness />);
