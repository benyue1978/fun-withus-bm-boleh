import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("Production pack gate", () => {
  it("passes the Node build-gate checks", () => {
    const output = execFileSync(process.execPath, ["--test", "tests/production-pack.test.mjs"], { encoding: "utf8" });
    expect(output).toMatch(/pass 2/);
  });
});
