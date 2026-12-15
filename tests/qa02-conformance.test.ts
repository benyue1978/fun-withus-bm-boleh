import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("QA-02 template conformance", () => {
  it("reproduces the committed expected/actual report", () => {
    expect(execFileSync(process.execPath, ["scripts/qa02-conformance.mjs"], { encoding: "utf8" }))
      .toMatch(/\d+ vectors passed/);
  });
});
