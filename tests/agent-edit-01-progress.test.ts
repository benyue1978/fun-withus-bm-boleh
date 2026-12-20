// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { initialAttempt, openAttemptContext, resumeAttempt } from "../src/domain/runtime-puzzle-attempt";
import { validateProgressFile, serializeProgressFile } from "../src/domain/progress-transfer";
import { puzzleSessionId } from "../src/domain/puzzle-progress";
import { currentBasicProgressFixture } from "./current-progress-fixture";

const read = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const context = (directory: string) => openAttemptContext(
  read(directory + "/evaluator.json"), read(directory + "/reviewed-projection.json"), "l01-puzzle", "l01-step-1");

describe("1.3.5 progress binding", () => {
  it("resumes a same-version session and rejects a prior content session", () => {
    const current = context("artifacts/AGENT-EDIT-01/candidate");
    const prior = context("artifacts/LANG-FIX-04-BUILD/candidate");
    expect(current).not.toBeNull();
    expect(prior).not.toBeNull();
    if (!current || !prior) throw new Error("Missing fixture context");
    const state = initialAttempt(current);
    expect(resumeAttempt(current, JSON.parse(JSON.stringify(state))).kind).toBe("resumed");
    expect(resumeAttempt(current, initialAttempt(prior)).kind).toBe("unavailable");
    expect(resumeAttempt(prior, state).kind).toBe("unavailable");
  });
  it("retains current portable format without migrating unsupported versions", () => {
    const file = currentBasicProgressFixture();
    const ctx = context("artifacts/AGENT-EDIT-01/candidate");
    if (!ctx) throw new Error("Missing candidate context");
    const state = initialAttempt(ctx);
    const profileId = file.profile.id;
    file.puzzleSessions = [{ id: puzzleSessionId(profileId, state.ref), profileId,
      revision: 1, scheduleAnchorUtc: null, state }];
    const roundTrip = validateProgressFile(serializeProgressFile(file));
    expect(roundTrip).toEqual(file);
    expect(resumeAttempt(ctx, roundTrip.puzzleSessions![0].state).kind).toBe("resumed");
    expect(() => validateProgressFile({ ...file, formatVersion: "1.5.0" })).toThrow();
  });
});
