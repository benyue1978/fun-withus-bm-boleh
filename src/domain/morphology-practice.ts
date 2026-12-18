type WordChallengeKind = "root-affix" | "reduplication";

export type MorphologyExample = {
  form: string; base: string; affix?: string; meaning: string; distractor?: string; context?: string; references: { label: string; url: string }[];
};
export type MorphologyLesson = {
  editionId: string; kind: WordChallengeKind; theme: string; examples: MorphologyExample[];
};
export type MorphologyPracticeData = { packChecksum: string; lessons: MorphologyLesson[] };
