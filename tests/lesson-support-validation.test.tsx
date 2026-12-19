import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { validateLessonSupport } from "../scripts/validate-lesson-support";
import { LessonHint } from "../src/components/LessonHint";
import { RuntimeFeedback } from "../src/components/RuntimeFeedback";
import type { ContentRef } from "../src/domain/response-evaluator-v13";

const data = JSON.parse(readFileSync("content/learner-copy/lesson-support.v1.json", "utf8"));
const binding: ContentRef = { schemaVersion: "1.3.0", packId: "unknown", packVersion: "1", checksum: "0".repeat(64) };

describe("lesson support validation and fallback", () => {
  it("validates authored support and rejects malformed locale and outcome data", () => {
    expect(() => validateLessonSupport(data)).not.toThrow();
    expect(() => validateLessonSupport({ ...data, hints: { source: { instruction: "Look", example: { text: "word", locale: "!" } } } })).toThrow(/hint example/);
    expect(() => validateLessonSupport({ ...data, feedback: { source: "unknown" } })).toThrow(/feedback/);
    expect(() => validateLessonSupport({ ...data, scaffolds: { step: { clue: "Look", form: "word", formLocale: "ms", meaning: "word", meaningLocale: "ms", words: 1 } } })).toThrow(/scaffold/);
  });
  it("labels unknown learning text and retains English authored guidance", () => {
    const hint = renderToStaticMarkup(<LessonHint binding={binding} message={{ locale: "ms-MY", text: "Teks baharu." }} />);
    expect(hint).toContain("Use the lesson text");
    expect(hint).toContain('lang="ms-MY"');
    const feedback = renderToStaticMarkup(<RuntimeFeedback binding={binding} message={{ locale: "ms-MY", text: "Teks baharu." }} accepted={false} guidance="Try another answer." />);
    expect(feedback).toContain("Try another answer.");
    expect(feedback).toContain("Lesson text");
    const english = renderToStaticMarkup(<RuntimeFeedback binding={binding} message={{ locale: "en-GB", text: "Check the tense." }} accepted={false} guidance="Try again." />);
    expect(english).toContain("Check the tense.");
    expect(english).not.toContain("Lesson text");
  });
});
