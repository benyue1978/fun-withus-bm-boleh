/** Shared deterministic context selection for the learner and study handoff. */
export type ReviewContextSchedule = {
  promptContentVersionId: string;
  reviewPromptId: string;
  targetId: string;
  editionOrdinal: number;
};
export type ReviewContextProjection = {
  contentVersionRef: { id: string };
  editions: readonly { id: string; puzzleInstanceId: string }[];
  puzzles: readonly { id: string; steps: readonly { id: string; targetId: string; prompt: string }[] }[];
  reviewPrompts: readonly { id: string; targetId: string; introducedByEditionId: string; answerModel: string; transferContext: string }[];
};

const contextKey = (value: string) => value.trim().replace(/\s+/g, " ").toLowerCase();

export function primaryReviewPrompt(projection: ReviewContextProjection, puzzleId: string, stepId: string) {
  const puzzle = projection.puzzles.find(p => p.id === puzzleId);
  const step = puzzle?.steps.find(s => s.id === stepId);
  const edition = projection.editions.find(e => e.puzzleInstanceId === puzzleId);
  if (!step || !edition) throw new Error("Review content unavailable");
  const ordinal = projection.editions.findIndex(e => e.id === edition.id) + 1;
  const prompts = projection.reviewPrompts.filter(p => p.targetId === step.targetId
    && projection.editions.some((e, index) => e.id === p.introducedByEditionId && index < ordinal));
  const current = prompts.filter(p => p.introducedByEditionId === edition.id);
  const matches = current.length ? current : prompts;
  if (!matches.length || new Set(matches.map(p => p.id)).size !== matches.length)
    throw new Error("Review content unavailable");
  const ordered = [...matches].sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const primary = ordered.find(p => p.transferContext && step.prompt
    && contextKey(p.transferContext) === contextKey(step.prompt)) ?? ordered[0];
  return { step, ordinal, primary };
}

/** Resolve a different context from the same immutable content version. */
export type ReviewPromptProjection = Pick<ReviewContextProjection, "contentVersionRef" | "editions" | "reviewPrompts">;
export function nextReviewPrompt(projection: ReviewPromptProjection, schedule: ReviewContextSchedule): string | undefined {
  if (schedule.promptContentVersionId !== projection.contentVersionRef.id) return undefined;
  const current = projection.reviewPrompts.filter(p => p.id === schedule.reviewPromptId && p.targetId === schedule.targetId);
  if (current.length !== 1 || !current[0].transferContext?.trim()) return undefined;
  const ordinal = schedule.editionOrdinal;
  const eligible = projection.reviewPrompts.filter(p => p.targetId === schedule.targetId
    && projection.editions.some((e, index) => e.id === p.introducedByEditionId && index < ordinal));
  if (new Set(eligible.map(p => p.id)).size !== eligible.length) return undefined;
  return eligible.filter(p => p.transferContext?.trim() && p.answerModel?.trim()
    && contextKey(p.transferContext) !== contextKey(current[0].transferContext))
    .sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0)[0]?.id;
}
