import * as legacy from "./response-evaluator.ts";
import * as current from "./response-evaluator-v13.ts";

export type ContentRef = legacy.ContentRef | current.ContentRef;
export type BoundEvaluationManifest = legacy.BoundEvaluationManifest | current.BoundEvaluationManifest;
export type EvaluationResult = legacy.EvaluationResult;
export function bindEvaluationManifest(manifest: unknown, projection: unknown): BoundEvaluationManifest | null {
  const version = (projection as { schemaVersion?: unknown } | null)?.schemaVersion;
  if (version === "1.2.0") return legacy.bindEvaluationManifest(manifest, projection);
  if (version === "1.3.0") return current.bindEvaluationManifest(manifest, projection);
  return null;
}
export function evaluateResponse(bound: BoundEvaluationManifest | null, request: unknown): EvaluationResult {
  if (!bound) return { outcome: "unmatched" };
  return bound.contentRef.schemaVersion === "1.2.0"
    ? legacy.evaluateResponse(bound as legacy.BoundEvaluationManifest, request)
    : current.evaluateResponse(bound as current.BoundEvaluationManifest, request);
}
