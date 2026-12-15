// Test-only adapter. The accepted evaluator runs locally against a private manifest.
// The learner projection contains the choices and feedback copy, never the routes.
import { bindEvaluationManifest, evaluateResponse } from "../../src/domain/response-evaluator.ts";

type Step = {
  id: string;
  interaction: { kind: string; options?: { id: string; label: string }[] };
  feedbackMessages: { id: string; text: string }[];
};

type LearnerPack = { puzzles: { id: string; templateRef: { id: string; version: number }; steps: Step[] }[] };

export function chooseAndEvaluate(
  pack: LearnerPack, manifest: unknown, puzzleId: string, stepId: string, optionId: string,
) {
  const puzzle = pack.puzzles.find(item => item.id === puzzleId);
  const step = puzzle?.steps.find(item => item.id === stepId);
  if (step?.interaction.kind !== "situation-register-choice" ||
      !step.interaction.options?.some(option => option.id === optionId)) {
    return { outcome: "unmatched", feedback: undefined };
  }
  const bound = bindEvaluationManifest(manifest, pack);
  const result = evaluateResponse(bound, {
    contentRef: manifest && typeof manifest === "object" && "contentRef" in manifest ? manifest.contentRef : null,
    puzzleId, stepId, templateRef: puzzle?.templateRef,
    response: { kind: "situation-register-choice", optionId },
  });
  return {
    outcome: result.outcome,
    feedback: step.feedbackMessages.find(message => message.id === result.feedbackRefId)?.text,
  };
}
