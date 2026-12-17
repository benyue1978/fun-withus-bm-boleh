import { expect, it, vi } from "vitest";
import { localResearch } from "../src/adapters/local-research";
import { afterConfirmedResearchTransition } from "../src/learner/research-instrumentation";

vi.mock("../src/learner/research-study", () => ({ studyPlanCurrent: () => true }));

it("emits an opening only after the story transition succeeds", async () => {
  const epoch = vi.spyOn(localResearch, "captureEpoch").mockReturnValue("epoch-1");
  const record = vi.spyOn(localResearch, "record").mockResolvedValue(undefined);
  await expect(afterConfirmedResearchTransition(async () => { throw new Error("Story unavailable"); },
    { type: "spark-open", editionId: "edition-1" })).rejects.toThrow("Story unavailable");
  expect(record).not.toHaveBeenCalled();
  await afterConfirmedResearchTransition(async () => "opened", { type: "spark-open", editionId: "edition-1" });
  await vi.waitFor(() => expect(record).toHaveBeenCalledExactlyOnceWith({ type: "spark-open", editionId: "edition-1" }, "epoch-1"));
  record.mockRestore(); epoch.mockRestore();
});
