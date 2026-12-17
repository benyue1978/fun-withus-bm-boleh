import { afterEach, expect, it, vi } from "vitest";
import { markLearningOpened, mayAnchorFirstOpen } from "../src/learner/research-study";

afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });
it("prevents anchoring after an earlier learning open", () => {
  localStorage.clear();
  expect(mayAnchorFirstOpen()).toBe(true);
  markLearningOpened();
  expect(mayAnchorFirstOpen()).toBe(false);
});
it("fails closed when storage can be read but cannot be written", () => {
  localStorage.clear();
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Quota"); });
  expect(mayAnchorFirstOpen()).toBe(false);
  markLearningOpened();
  expect(mayAnchorFirstOpen()).toBe(false);
});
