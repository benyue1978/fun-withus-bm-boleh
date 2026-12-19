import { IndexedDBProgressRepository } from "../../src/adapters/indexeddb-progress";
import { attemptAction, saveAction } from "../progress-fixtures";

function createHarness() {
  let repository: IndexedDBProgressRepository | undefined;
  return {
    async open(name: string, faults: string[] = []) {
      await repository?.close();
      repository = new IndexedDBProgressRepository({
        databaseName: name,
        fault: point => {
          const index = faults.indexOf(point);
          if (index >= 0) { faults.splice(index, 1); throw new Error(`Synthetic ${point}`); }
        },
      });
    },
    get repo() {
      if (!repository) throw new Error("Open the test repository first");
      return repository;
    },
    attemptAction,
    saveAction,

  };
}

declare global {
  interface Window { progressHarness: ReturnType<typeof createHarness> }
}
window.progressHarness = createHarness();
