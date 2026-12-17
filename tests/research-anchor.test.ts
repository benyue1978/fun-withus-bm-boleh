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

it("retains the failed marker across module reloads in the same tab", async () => {
  localStorage.clear(); sessionStorage.clear();
  const write = vi.spyOn(Storage.prototype, "setItem");
  write.mockImplementation(function (this: Storage, key: string, value: string) {
    if (this === localStorage) throw new Error("Quota");
    throw new Error("Synthetic unavailable storage");
  });
  markLearningOpened();
  write.mockRestore();
  // Simulate the durable session marker left by the fallback store.
  sessionStorage.setItem("bm-boleh-anchor-unavailable", "1");
  vi.resetModules();
  const reloaded = await import("../src/learner/research-study");
  expect(reloaded.mayAnchorFirstOpen()).toBe(false);
  sessionStorage.clear();
});
