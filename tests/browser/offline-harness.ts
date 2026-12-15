// Test-only adapter. The accepted evaluator runs locally against a private manifest.
// The learner projection contains the choices and feedback copy, never the routes.
import { evaluateResponse } from "../../scripts/evaluation-manifest.mjs";

type Step = {
  id: string;
  interaction: { kind: string; options?: { id: string; label: string }[] };
  feedbackMessages: { id: string; text: string }[];
};

type LearnerPack = { puzzles: { id: string; steps: Step[] }[] };

export function chooseAndEvaluate(
  pack: LearnerPack, manifest: unknown, puzzleId: string, stepId: string, optionId: string,
) {
  const step = pack.puzzles.find(puzzle => puzzle.id === puzzleId)?.steps.find(item => item.id === stepId);
  if (step?.interaction.kind !== "situation-register-choice" ||
      !step.interaction.options?.some(option => option.id === optionId)) {
    return { outcome: "unmatched", feedback: undefined };
  }
  const result = evaluateResponse(manifest, puzzleId, stepId, {
    kind: "situation-register-choice", optionId,
  });
  return {
    outcome: result.outcome,
    feedback: step.feedbackMessages.find(message => message.id === result.feedbackRefId)?.text,
  };
}
