// @vitest-environment node
import { describe, expect, it } from "vitest";
import { canonicalProgressValue, prepareAction } from "../src/domain/progress";
import { attemptAction, saveAction } from "./progress-fixtures";

describe("progress action contract", () => {
  it("fingerprints equivalent JSON regardless of object key order", () => {
    expect(canonicalProgressValue({ b: 2, a: ["x", "y"] })).toBe(canonicalProgressValue({ a: ["x", "y"], b: 2 }));
    expect(canonicalProgressValue(["x", "y"])).not.toBe(canonicalProgressValue(["y", "x"]));
  });
  it("snapshots actions and rejects mismatched profiles", () => {
    const action = attemptAction();
    const entry = prepareAction(action);
    action.attempt.snapshot.options.push("C");
    expect(entry.action).toEqual(attemptAction());
    const save = saveAction();
    save.savedTarget.profileId = "other";
    expect(() => prepareAction(save)).toThrow("matching profile");
    expect(() => canonicalProgressValue(Number.NaN)).toThrow();
  });
});
