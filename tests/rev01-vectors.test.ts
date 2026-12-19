import process from "node:process";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("review time vectors", () => {
  it("reproduces the current scheduler and journey contract", () => {
    expect(() => execFileSync(process.execPath, ["scripts/rev01-vectors.mjs", "--check"])).not.toThrow();
  });
});
