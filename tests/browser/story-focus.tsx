import { createRoot } from "react-dom/client";
import { useState } from "react";
import { SparkReading } from "../../src/components/SparkReading";
import { IndexedDBProgressRepository } from "../../src/adapters/indexeddb-progress";
import type { LocalAction } from "../../src/domain/progress";
import { storyHighlights } from "../fixtures/story-highlights";
import "../../src/app.css";

const delay = () => new Promise<void>(resolve => setTimeout(resolve, 450));
class DelayedRepository extends IndexedDBProgressRepository {
  private first = true;
  private deferred: Extract<LocalAction, { kind: "save-target" }> | null = null;
  override async saveTarget(action: Extract<LocalAction, { kind: "save-target" }>) {
    await delay();
    if (this.first) {
      this.first = false;
      this.deferred = action;
      return { kind: "memory-only-pending" as const, actionId: action.id, reason: "Synthetic failure", lossWarning: "Synthetic only" };
    }
    return super.saveTarget(action);
  }
  override async retryAction(id: string) {
    await delay();
    if (this.deferred?.id === id) {
      const action = this.deferred;
      this.deferred = null;
      return super.saveTarget(action);
    }
    return super.retryAction(id);
  }
}
const projection = storyHighlights();
let firstOpen = true;
async function onOpened() {
  await delay();
  if (firstOpen) { firstOpen = false; throw new Error("Synthetic failure"); }
}
function Harness() {
  const [repository] = useState(() => new DelayedRepository({ databaseName: "story-focus-test" }));
  return <main className="learner-main"><SparkReading projection={projection} editionId="edition-01"
    targetId="target-01" profileId="test" repository={repository} createId={() => crypto.randomUUID()}
    nowUtc={() => new Date().toISOString()} onOpened={onOpened} onFinish={() => {}} onExit={() => {}} /></main>;
}
createRoot(document.getElementById("root")!).render(<Harness />);
