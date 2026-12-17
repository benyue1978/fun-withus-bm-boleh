/** Pure v1.3 response evaluation. Inputs are JSON data from the validated pack pipeline. */
export type TypedResponse =
  | { kind: "situation-register-choice"; optionId: string }
  | { kind: "word-form-meaning"; formId: string; meaningId: string }
  | { kind: "sentence-ordering"; orderedItemIds: readonly string[] }
  | { kind: "context-expression-matching"; pairs: readonly { leftItemId: string; rightItemId: string }[] };

export type EvaluationResult =
  | { outcome: "accepted" | "rejected"; feedbackRefId: string }
  | { outcome: "unmatched" };

export interface ContentRef {
  schemaVersion: "1.3.0";
  packId: string;
  packVersion: string;
  checksum: string;
}

export interface EvaluationRequest {
  contentRef: ContentRef;
  puzzleId: string;
  stepId: string;
  templateRef: { id: string; version: number };
  response: unknown;
}

const templates: Readonly<Record<string, string>> = Object.freeze({
  "situation-register.v1": "situation-register-choice",
  "word-form-meaning.v1": "word-form-meaning",
  "sentence-ordering.v1": "sentence-ordering",
  "context-expression-matching.v1": "context-expression-matching",
});
const id = (value: unknown): value is string => typeof value === "string" && /^[a-z0-9][a-z0-9._-]*$/.test(value);
const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)
  && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

function exact(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const own = Reflect.ownKeys(value);
  return own.length === keys.length && keys.every((key) => {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    return descriptor !== undefined && descriptor.enumerable && Object.hasOwn(descriptor, "value");
  });
}

function denseArray(value: unknown, min: number, max: number): value is unknown[] {
  if (!Array.isArray(value) || value.length < min || value.length > max
    || Reflect.ownKeys(value).length !== value.length + 1) return false;
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !descriptor.enumerable || !Object.hasOwn(descriptor, "value")) return false;
  }
  return true;
}

/** Stable identity for complete, well-formed response shapes. Membership is checked at binding. */
export function typedResponseIdentity(value: unknown): string | null {
  if (!record(value) || !Object.getOwnPropertyDescriptor(value, "kind")
    || !Object.hasOwn(Object.getOwnPropertyDescriptor(value, "kind")!, "value")) return null;
  switch (value.kind) {
    case "situation-register-choice":
      return exact(value, ["kind", "optionId"]) && id(value.optionId)
        ? JSON.stringify([value.kind, value.optionId]) : null;
    case "word-form-meaning":
      return exact(value, ["kind", "formId", "meaningId"]) && id(value.formId) && id(value.meaningId)
        ? JSON.stringify([value.kind, value.formId, value.meaningId]) : null;
    case "sentence-ordering": {
      const items = value.orderedItemIds;
      return exact(value, ["kind", "orderedItemIds"]) && denseArray(items, 1, 10)
        && items.every(id) && new Set(items).size === items.length
        ? JSON.stringify([value.kind, items]) : null;
    }
    case "context-expression-matching": {
      const pairs = value.pairs;
      if (!exact(value, ["kind", "pairs"]) || !denseArray(pairs, 1, 5)) return null;
      const normalized: [string, string][] = [];
      for (const pair of pairs) {
        if (!record(pair) || !exact(pair, ["leftItemId", "rightItemId"])
          || !id(pair.leftItemId) || !id(pair.rightItemId)) return null;
        normalized.push([pair.leftItemId, pair.rightItemId]);
      }
      if (new Set(normalized.map(([left]) => left)).size !== normalized.length
        || new Set(normalized.map(([, right]) => right)).size !== normalized.length) return null;
      normalized.sort(([a, b], [c, d]) => a < c ? -1 : a > c ? 1 : b < d ? -1 : b > d ? 1 : 0);
      return JSON.stringify([value.kind, normalized]);
    }
    default: return null;
  }
}

type Route = Readonly<{ outcome: "accepted" | "rejected"; feedbackRefId: string }>;
type BoundStep = Readonly<{ id: string; routes: Readonly<Record<string, Route>> }>;
type BoundPuzzle = Readonly<{ id: string; templateRef: Readonly<{ id: string; version: number }>; steps: readonly BoundStep[] }>;
const binding = Symbol("validated-evaluation-manifest");
export interface BoundEvaluationManifest {
  readonly [binding]: true;
  readonly contentRef: Readonly<ContentRef>;
  readonly puzzles: readonly BoundPuzzle[];
}

function contentRef(value: unknown): value is ContentRef {
  return record(value) && exact(value, ["schemaVersion", "packId", "packVersion", "checksum"])
    && value.schemaVersion === "1.3.0" && id(value.packId)
    && typeof value.packVersion === "string" && /^\d+\.\d+\.\d+$/.test(value.packVersion)
    && typeof value.checksum === "string" && /^[a-f0-9]{64}$/.test(value.checksum);
}

function sameContent(a: ContentRef, b: ContentRef): boolean {
  return a.schemaVersion === b.schemaVersion && a.packId === b.packId
    && a.packVersion === b.packVersion && a.checksum === b.checksum;
}

function itemIds(value: unknown): Set<string> | null {
  if (!denseArray(value, 1, 10)) return null;
  const ids = new Set<string>();
  for (const item of value) {
    if (!record(item) || !id(item.id) || ids.has(item.id)) return null;
    ids.add(item.id);
  }
  return ids;
}

function covers(values: readonly string[], offered: Set<string>): boolean {
  return values.length === offered.size && new Set(values).size === values.length && values.every((value) => offered.has(value));
}

/** Bind route membership to the same validated learner projection, including full ordering/pair coverage. */
function belongs(response: unknown, interaction: Record<string, unknown>, complete: boolean): boolean {
  if (!record(response) || response.kind !== interaction.kind || typedResponseIdentity(response) === null) return false;
  switch (response.kind) {
    case "situation-register-choice":
      return typeof response.optionId === "string" && !!itemIds(interaction.options)?.has(response.optionId);
    case "word-form-meaning":
      return typeof response.formId === "string" && typeof response.meaningId === "string"
        && !!itemIds(interaction.forms)?.has(response.formId) && !!itemIds(interaction.meanings)?.has(response.meaningId);
    case "sentence-ordering": {
      const ids = itemIds(interaction.items);
      return !!ids && Array.isArray(response.orderedItemIds)
        && (complete ? covers(response.orderedItemIds as string[], ids) : response.orderedItemIds.every((item) => ids.has(item as string)));
    }
    case "context-expression-matching": {
      const left = itemIds(interaction.leftItems), right = itemIds(interaction.rightItems);
      if (!left || !right || !Array.isArray(response.pairs)) return false;
      const pairs = response.pairs as { leftItemId: string; rightItemId: string }[];
      return complete
        ? covers(pairs.map((pair) => pair.leftItemId), left) && covers(pairs.map((pair) => pair.rightItemId), right)
        : pairs.every((pair) => left.has(pair.leftItemId) && right.has(pair.rightItemId));
    }
    default: return false;
  }
}

/**
 * Bind schema-validated v1.3 manifest and projection from the same verified source pack.
 * Returns null for inconsistent identities, ambiguous routes or incomplete routes.
 * Copies all retained data so later changes to either input cannot alter evaluation.
 */
export function bindEvaluationManifest(manifest: unknown, projection: unknown): BoundEvaluationManifest | null {
  if (!record(manifest) || !exact(manifest, ["format", "manifestVersion", "contentRef", "puzzles"])
    || manifest.format !== "bm-boleh-evaluation-manifest" || manifest.manifestVersion !== "1.3.0"
    || !contentRef(manifest.contentRef) || !denseArray(manifest.puzzles, 60, 60)
    || !record(projection) || projection.schemaVersion !== "1.3.0" || projection.packId !== manifest.contentRef.packId
    || projection.packVersion !== manifest.contentRef.packVersion || !record(projection.contentVersionRef)
    || projection.contentVersionRef.checksum !== manifest.contentRef.checksum || !denseArray(projection.puzzles, 60, 60)) return null;

  const projected = new Map<string, Record<string, unknown>>();
  for (const puzzle of projection.puzzles) {
    if (!record(puzzle) || !id(puzzle.id) || projected.has(puzzle.id)) return null;
    projected.set(puzzle.id, puzzle);
  }
  const puzzles: BoundPuzzle[] = [];
  const puzzleIds = new Set<string>();
  for (const puzzle of manifest.puzzles) {
    if (!record(puzzle) || !exact(puzzle, ["id", "templateRef", "steps"]) || !id(puzzle.id)
      || puzzleIds.has(puzzle.id) || !record(puzzle.templateRef) || !exact(puzzle.templateRef, ["id", "version"])
      || typeof puzzle.templateRef.id !== "string" || !Object.hasOwn(templates, puzzle.templateRef.id)
      || puzzle.templateRef.version !== 1 || !denseArray(puzzle.steps, 7, 9)) return null;
    puzzleIds.add(puzzle.id);
    const source = projected.get(puzzle.id);
    if (!source || !record(source.templateRef) || source.templateRef.id !== puzzle.templateRef.id
      || source.templateRef.version !== puzzle.templateRef.version || !denseArray(source.steps, 7, 9) || source.steps.length !== puzzle.steps.length) return null;
    const projectedSteps = new Map<string, Record<string, unknown>>();
    for (const step of source.steps) {
      if (!record(step) || !id(step.id) || projectedSteps.has(step.id)) return null;
      projectedSteps.set(step.id, step);
    }
    const steps: BoundStep[] = [], stepIds = new Set<string>();
    for (const step of puzzle.steps) {
      if (!record(step) || !exact(step, ["id", "responseRoutes"]) || !id(step.id) || stepIds.has(step.id)
        || !denseArray(step.responseRoutes, 1, Number.MAX_SAFE_INTEGER)) return null;
      stepIds.add(step.id);
      const sourceStep = projectedSteps.get(step.id);
      if (!sourceStep || !record(sourceStep.interaction)
        || sourceStep.interaction.kind !== templates[puzzle.templateRef.id]
        || !denseArray(sourceStep.feedbackMessages, 1, Number.MAX_SAFE_INTEGER)) return null;
      const feedbackIds = new Set<string>();
      for (const message of sourceStep.feedbackMessages) {
        if (!record(message) || !id(message.id) || feedbackIds.has(message.id)) return null;
        feedbackIds.add(message.id);
      }
      const routes: Record<string, Route> = Object.create(null) as Record<string, Route>;
      const identities = new Set<string>();
      for (const route of step.responseRoutes) {
        if (!record(route) || !exact(route, ["response", "outcome", "feedbackRefId"])
          || (route.outcome !== "accepted" && route.outcome !== "rejected")
          || !id(route.feedbackRefId) || !feedbackIds.has(route.feedbackRefId)
          || !belongs(route.response, sourceStep.interaction, false)) return null;
        const identity = typedResponseIdentity(route.response);
        if (identity === null || identities.has(identity)) return null;
        identities.add(identity);
        // Source schemas permit partial rejected routes. They remain unreachable to
        // the learner because incomplete input always resolves to unmatched.
        const complete = belongs(route.response, sourceStep.interaction, true);
        if (!complete) {
          if (route.outcome === "accepted") return null;
          continue;
        }
        routes[identity] = Object.freeze({ outcome: route.outcome, feedbackRefId: route.feedbackRefId });
      }
      steps.push(Object.freeze({ id: step.id, routes: Object.freeze(routes) }));
    }
    puzzles.push(Object.freeze({
      id: puzzle.id, templateRef: Object.freeze({ id: puzzle.templateRef.id, version: 1 }), steps: Object.freeze(steps),
    }));
  }
  return Object.freeze({ [binding]: true as const, contentRef: Object.freeze({ ...manifest.contentRef }), puzzles: Object.freeze(puzzles) });
}

/** Return only the result contract. Unknown, stale and malformed requests never carry a feedback ID. */
export function evaluateResponse(bound: BoundEvaluationManifest | null, request: unknown): EvaluationResult {
  const unmatched: EvaluationResult = { outcome: "unmatched" };
  if (!bound || bound[binding] !== true || !record(request)
    || !exact(request, ["contentRef", "puzzleId", "stepId", "templateRef", "response"])
    || !contentRef(request.contentRef) || !sameContent(bound.contentRef, request.contentRef)
    || !id(request.puzzleId) || !id(request.stepId) || !record(request.templateRef)
    || !exact(request.templateRef, ["id", "version"])) return unmatched;
  const puzzle = bound.puzzles.find((item) => item.id === request.puzzleId);
  if (!puzzle || puzzle.templateRef.id !== request.templateRef.id || puzzle.templateRef.version !== request.templateRef.version) return unmatched;
  const identity = typedResponseIdentity(request.response);
  if (identity === null) return unmatched;
  const route = puzzle.steps.find((item) => item.id === request.stepId)?.routes[identity];
  return route ? { outcome: route.outcome, feedbackRefId: route.feedbackRefId } : unmatched;
}
