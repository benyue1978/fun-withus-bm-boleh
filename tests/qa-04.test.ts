import { execFileSync } from "node:child_process";
import process from "node:process";
import { describe, expect, it } from "vitest";

describe("Final candidate content audit", () => {
  it("reproduces the pinned QA-04 report", () => {
    const output = execFileSync(process.execPath, [
      "--experimental-strip-types", "artifacts/QA-04/audit.mjs",
    ], { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
    expect(output).toContain("QA-04 passed");
  }, 30_000);
});
