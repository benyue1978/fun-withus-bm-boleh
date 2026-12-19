import type { ContentRef } from "../domain/response-evaluator-v13";

export type SupportHint = {
  instruction: string;
  example?: { text: string; locale: string };
};
export type SupportScaffold = {
  clue: string;
  form: string;
  formLocale: string;
  meaning: string;
  meaningLocale: string;
  words: number;
};
export type SupportFeedback = "accepted" | "rejected";

declare const __LESSON_SUPPORT_DATA__: {
  schemaVersion: number; packId: string; packVersion: string; contentChecksum: string;
  hints: Record<string, SupportHint>; feedback: Record<string, SupportFeedback>; scaffolds: Record<string, SupportScaffold>;
} | null;

/** Copy is authored for one exact content revision. Unknown revisions fail closed. */
export function resolveLessonSupport(binding: ContentRef | null | undefined) {
  const data = typeof __LESSON_SUPPORT_DATA__ !== "undefined" ? __LESSON_SUPPORT_DATA__ : null;
  if (!data || data.schemaVersion !== 1 || !binding || binding.schemaVersion !== "1.3.0" || binding.packId !== data.packId || binding.packVersion !== data.packVersion
    || binding.checksum !== data.contentChecksum) return null;
  const { hints, feedback, scaffolds } = data;
  return {
    hint: (source: string): SupportHint | null => Object.hasOwn(hints, source) ? hints[source] : null,
    feedback: (source: string): SupportFeedback | null => Object.hasOwn(feedback, source)
      ? feedback[source] as SupportFeedback : null,
    scaffold: (puzzleId: string, stepId: string): SupportScaffold | null =>
      puzzleId === "l01-puzzle" && Object.hasOwn(scaffolds, stepId) ? scaffolds[stepId] : null,
  };
}
