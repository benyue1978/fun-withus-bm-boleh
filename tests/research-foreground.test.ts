import { expect, it, vi } from "vitest";
import { observeResearchInteractions } from "../src/learner/research-instrumentation";
import { localResearch } from "../src/adapters/local-research";

vi.mock("../src/learner/research-study", () => ({ studyPlanCurrent: () => true }));
vi.mock("../src/adapters/local-research", () => ({
  localResearch: { interaction: vi.fn(async () => undefined), captureEpoch: () => null },
}));
it("observes foreground returns and removes listeners on cleanup", () => {
  const clock = vi.spyOn(Date, "now").mockReturnValue(10000);
  const stop = observeResearchInteractions();
  expect(localResearch.interaction).toHaveBeenCalledTimes(1);
  window.dispatchEvent(new Event("focus"));
  expect(localResearch.interaction).toHaveBeenCalledTimes(2);
  clock.mockReturnValue(40000);
  document.dispatchEvent(new Event("visibilitychange"));
  expect(localResearch.interaction).toHaveBeenCalledTimes(3);
  stop();
  clock.mockReturnValue(80000);
  window.dispatchEvent(new Event("focus"));
  document.dispatchEvent(new Event("visibilitychange"));
  expect(localResearch.interaction).toHaveBeenCalledTimes(3);
  clock.mockRestore();
});
