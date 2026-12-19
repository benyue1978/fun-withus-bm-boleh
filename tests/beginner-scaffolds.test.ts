import { describe, expect, it } from "vitest";
import { beginnerPackChecksum, resolveBeginnerScaffold } from "../src/learner/beginner-scaffolds";

describe("pinned beginner scaffolds", () => {
  it("covers all eight first-lesson steps with clues and examples", () => {
    for (let step = 1; step <= 8; step++) {
      const scaffold = resolveBeginnerScaffold(beginnerPackChecksum, "l01-puzzle", `l01-step-${step}`);
      expect(scaffold?.clue).toBeTruthy();
      expect(scaffold?.example).toBeTruthy();
      expect([1, 2]).toContain(scaffold?.words);
    }
  });
  it("never applies copy to a different pack, puzzle or step", () => {
    expect(resolveBeginnerScaffold("stale", "l01-puzzle", "l01-step-1")).toBeNull();
    expect(resolveBeginnerScaffold(beginnerPackChecksum, "l02-puzzle", "l01-step-1")).toBeNull();
    expect(resolveBeginnerScaffold(beginnerPackChecksum, "l01-puzzle", "__proto__")).toBeNull();
  });
});
