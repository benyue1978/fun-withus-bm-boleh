import { IndexedDBProgressRepository } from "../../src/adapters/indexeddb-progress";
import { attemptAction, saveAction } from "../progress-fixtures";
import { PuzzleSessionStore } from "../../src/learner/puzzle-session";
import { ReviewSessionStore } from "../../src/learner/review-session";
import { canUseLangFixReview } from "../../src/domain/lang-fix-compatibility";
import type { AttemptRef } from "../../src/domain/runtime-puzzle-attempt";
import type { ReviewScheduleV1 } from "../../src/domain/review-scheduling";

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
    async loadLangFix(ref: AttemptRef, steps: string[]) {
      const store = new PuzzleSessionStore(this.repo);
      const loaded = await store.load(ref, steps);
      if (!loaded.session) throw new Error("Missing compatible session");
      await store.save({ ...loaded.session.state, phase: "input-in-progress",
        draft: { kind: "situation-register-choice", optionId: loaded.session.state.ref.stepId + "-option-a" } }, null);
      return loaded;
    },
    async useLangFixReview(schedule: ReviewScheduleV1, projection: Parameters<typeof canUseLangFixReview>[1], now: string) {
      const sessions = await this.repo.readPuzzleSessions(schedule.profileId);
      if (!canUseLangFixReview(schedule, projection, sessions)) throw new Error("Incompatible review");
      const store = new ReviewSessionStore(this.repo, () => now, () => "synthetic-review-answer");
      return store.answer(schedule, "Synthetic", "Synthetic", "correct");
    },
    async useLangFixPractice(projection: Parameters<ReviewSessionStore["practiceError"]>[0], target: string, prompt: string, now: string) {
      return new ReviewSessionStore(this.repo, () => now, () => "synthetic-practice-error").practiceError(projection, target, prompt);
    },
  };
}

declare global {
  interface Window { progressHarness: ReturnType<typeof createHarness> }
}
window.progressHarness = createHarness();
