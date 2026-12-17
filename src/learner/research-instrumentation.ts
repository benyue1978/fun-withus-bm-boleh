import { studyPlanCurrent } from "./research-study";
import { localResearch } from "../adapters/local-research";
import type { ResearchFact } from "../domain/research-events";
let queue: Promise<void> = Promise.resolve();
/** Research failures must never block the learning path. */
export function researchFact(fact: Exclude<ResearchFact, { type: "session-start" | "activation" }>, epoch = localResearch.captureEpoch()) {
  if (!studyPlanCurrent() || !epoch) return;
  queue = queue.then(() => localResearch.record(fact, epoch)).catch(() => undefined);
}
export function observeResearchInteractions() {
  if (!studyPlanCurrent()) return () => undefined;
  void localResearch.interaction().catch(() => undefined);
  let last = 0;
  const interact = () => {
    const at = Date.now();
    if (!studyPlanCurrent() || document.visibilityState === "hidden" || (at >= last && at - last < 1000)) return;
    last = at;
    void localResearch.interaction().catch(() => undefined);
  };
  window.addEventListener("pointerdown", interact);
  window.addEventListener("keydown", interact);
  window.addEventListener("focus", interact);
  document.addEventListener("visibilitychange", interact);
  return () => { window.removeEventListener("pointerdown", interact); window.removeEventListener("keydown", interact);
    window.removeEventListener("focus", interact); document.removeEventListener("visibilitychange", interact); };
}

/** Emit only after the underlying transition succeeds. */
export async function afterConfirmedResearchTransition<T>(operation: () => Promise<T>, fact: Exclude<ResearchFact, { type: "session-start" | "activation" }>) {
  const result = await operation();
  researchFact(fact);
  return result;
}
