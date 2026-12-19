import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { resolveLessonSupport } from "../src/learner/lesson-support";
import type { ContentRef } from "../src/domain/response-evaluator-v13";

const projection = JSON.parse(readFileSync("artifacts/LANG-FIX-04-BUILD/candidate/projection.json", "utf8")) as {
  packId: string; packVersion: string; contentVersionRef: { checksum: string };
  puzzles: { id: string; steps: { id: string; hints: { text: string }[]; feedbackMessages: { text: string }[] }[] }[];
};
const binding: ContentRef = {
  schemaVersion: "1.3.0", packId: projection.packId, packVersion: projection.packVersion,
  checksum: projection.contentVersionRef.checksum,
};

describe("version-bound lesson support", () => {
  it("covers every current authored hint and feedback message", () => {
    const support = resolveLessonSupport(binding)!;
    const hints = new Set<string>();
    const feedback = new Set<string>();
    for (const puzzle of projection.puzzles) for (const step of puzzle.steps) {
      for (const hint of step.hints) {
        hints.add(hint.text);
        const copy = support.hint(hint.text);
        expect(copy?.instruction).toBeTruthy();
        if (copy?.example) expect(copy.example.locale).toBe("ms-MY");
      }
      for (const message of step.feedbackMessages) {
        feedback.add(message.text);
        expect(["accepted", "rejected"]).toContain(support.feedback(message.text));
      }
    }
    expect(hints.size).toBe(63);
    expect(feedback.size).toBe(4);
  });

  it("fails closed for different revisions and unknown source strings", () => {
    expect(resolveLessonSupport({ ...binding, checksum: "0".repeat(64) })).toBeNull();
    expect(resolveLessonSupport({ ...binding, packVersion: "1.3.5" })).toBeNull();
    expect(resolveLessonSupport({ ...binding, packId: "other" })).toBeNull();
    const support = resolveLessonSupport(binding)!;
    expect(support.hint("__proto__")).toBeNull();
    expect(support.feedback("unknown")).toBeNull();
    expect(support.scaffold("other", "l01-step-1")).toBeNull();
    expect(support.scaffold("l01-puzzle", "l01-step-6")).toMatchObject({
      form: "Terima kasih", formLocale: "ms-MY", meaning: "thank you", meaningLocale: "en",
    });
    for (let step = 1; step <= 8; step++) expect(support.scaffold("l01-puzzle", "l01-step-" + step)).toBeTruthy();
  });
});
