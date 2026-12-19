export interface LessonPracticePrompt {
  id: string;
  targetId: string;
  context: string;
  model: string;
}

export interface LessonProductivePractice {
  editionId: string;
  versionId: string;
  checksum: string;
  locale: string;
  prompts: LessonPracticePrompt[];
}

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const one = (items: unknown[], predicate: (item: Record<string, unknown>) => boolean) => {
  const matches = items.filter(item => record(item) && predicate(item));
  return matches.length === 1 && record(matches[0]) ? matches[0] : null;
};

/** Resolve only prompts belonging to this edition's verified, immutable projection.
 * Synthesis reuses targets and their original introductions.
 */
export function lessonProductivePractice(value: unknown, editionId: string,
  expected: { versionId: string; checksum: string }): LessonProductivePractice | null {
  if (!record(value) || !record(value.contentVersionRef) || !text(expected.versionId)
    || !/^[a-f0-9]{64}$/.test(expected.checksum) || value.contentVersionRef.id !== expected.versionId
    || value.contentVersionRef.checksum !== expected.checksum || !Array.isArray(value.editions)
    || !Array.isArray(value.puzzles) || !Array.isArray(value.sparks) || !Array.isArray(value.targets)
    || !Array.isArray(value.reviewPrompts)) return null;
  const edition = one(value.editions, e => e.id === editionId);
  if (!edition || !text(edition.puzzleInstanceId) || !text(edition.sparkId)
    || (edition.editionType !== "daily" && edition.editionType !== "synthesis")) return null;
  const puzzle = one(value.puzzles, p => p.id === edition.puzzleInstanceId && p.editionId === editionId);
  const spark = one(value.sparks, s => s.id === edition.sparkId && s.editionId === editionId);
  if (!puzzle || !spark || !text(puzzle.learningLocale)
    || !/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(puzzle.learningLocale)
    || !Array.isArray(puzzle.steps) || !puzzle.steps.length) return null;
  const prompts: LessonPracticePrompt[] = [];
  const seenTargets = new Set<string>();
  const seenPrompts = new Set<string>();
  for (const step of puzzle.steps) {
    if (!record(step) || !text(step.targetId) || seenTargets.has(step.targetId)
      || !one(value.targets, t => t.id === step.targetId)) return null;
    const targetId = step.targetId;
    seenTargets.add(targetId);
    const matches = value.reviewPrompts.filter(r => record(r) && r.targetId === targetId);
    if (!matches.length || matches.some(r => !record(r) || !text(r.id) || !text(r.transferContext)
      || !text(r.answerModel) || !text(r.introducedByEditionId)
      || (edition.editionType === "daily" && r.introducedByEditionId !== editionId))
      || new Set(matches.map(r => record(r) ? r.introducedByEditionId : null)).size !== 1) return null;
    for (const item of matches) {
      if (!record(item) || !text(item.id) || !text(item.introducedByEditionId)
        || !one(value.reviewPrompts, r => r.id === item.id)) return null;
      const origin = one(value.editions, e => e.id === item.introducedByEditionId);
      const originPuzzle = origin && one(value.puzzles, p => p.id === origin.puzzleInstanceId && p.editionId === origin.id);
      if (!originPuzzle || !Array.isArray(originPuzzle.steps)
        || !originPuzzle.steps.some(s => record(s) && s.targetId === targetId)) return null;
    }
    const selected = [...matches].sort((a, b) => String(a.id).localeCompare(String(b.id), "en", { numeric: true }))[0];
    if (!record(selected) || !text(selected.id) || !text(selected.transferContext) || !text(selected.answerModel)
      || seenPrompts.has(selected.id)) return null;
    seenPrompts.add(selected.id);
    prompts.push({ id: selected.id, targetId, context: selected.transferContext, model: selected.answerModel });
  }
  return { editionId, versionId: expected.versionId, checksum: expected.checksum, locale: puzzle.learningLocale, prompts };
}
