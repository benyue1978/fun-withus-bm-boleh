import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));

describe("agent editorial successor", () => {
  it("reproduces the pinned candidate without changing historical content", () => {
    execFileSync(process.execPath, ["scripts/build-agent-edit-01.mjs", "--check"], { timeout: 60_000 });
    execFileSync(process.execPath, ["scripts/summarize-agent-edit-01.mjs", "--check"]);
    const original = read("artifacts/LANG-FIX-04-BUILD/candidate/pack.json");
    const successor = read("artifacts/AGENT-EDIT-01/candidate/pack.json");
    const step = (pack: typeof original) => pack.puzzleInstances.find((p: { id: string }) => p.id === "l43-puzzle")
      .steps.find((s: { id: string }) => s.id === "l43-step-7");
    expect(step(original).prompt).toBe("Invite someone to attend the cleanup.");
    expect(step(successor).prompt).toBe("Choose the Malay word for attend.");
    expect(step(successor).answerVariants).toEqual(step(original).answerVariants);
    expect(successor.packVersion).toBe("1.3.5");
    expect(read("artifacts/AGENT-EDIT-01/candidate/audit.json").structuralStatus).toBe("pass");
    const summary = read("artifacts/AGENT-EDIT-01/editorial-summary.json");
    expect(summary.decisions).toHaveLength(successor.editions.length);
    expect(summary.decisions.every((d: { decision: string }) => d.decision === "accepted")).toBe(true);
  }, 60_000);
});
