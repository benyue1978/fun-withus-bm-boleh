import type { AttemptRef } from "./runtime-puzzle-attempt";
import { validatePuzzleSession, type PuzzleSession } from "./puzzle-progress";
import { typedResponseIdentity } from "./response-evaluator";
import type { Attempt } from "./progress";
import { canonicalProgressValue } from "./progress";
import type { ReviewScheduleV1 } from "./review-scheduling";

type PackRef = AttemptRef["pack"];
type Version = { id: string; checksum: string };
type PuzzleEntry = { versionId: string; source: string; target: string; template: { id: string; version: number }; steps: string[]; safeSteps?: string[]; creditSteps?: string[] };
type RegistryPackRef = Omit<PackRef, "schemaVersion"> & { schemaVersion: string };
type CompatibilityRegistry = { source: RegistryPackRef; target: RegistryPackRef; puzzles: Record<string, PuzzleEntry> };
type Registry02 = { formatVersion: number; sources: (CompatibilityRegistry & { reviewIds: string[] })[];
  routes: Record<string, Record<string, [string, string, string][]>>;
  reviews: Record<string, { targetId: string; introducedByEditionId: string; transferContext: string; answerModel: string }> };
declare const __LANG_FIX_02_COMPATIBILITY__: Registry02 | null;
declare const __LANG_FIX_COMPATIBILITY__: CompatibilityRegistry | null;
// Public builds inject only a mapping derived after authorization, or null.
const registry: CompatibilityRegistry | null = typeof __LANG_FIX_COMPATIBILITY__ === "undefined"
  ? null : __LANG_FIX_COMPATIBILITY__;
const registry02: Registry02 | null = typeof __LANG_FIX_02_COMPATIBILITY__ === "undefined"
  ? null : __LANG_FIX_02_COMPATIBILITY__;
export const langFixHistoricalChecksum = "2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c";

const registries = () => [...(registry02?.sources ?? []), ...(registry ? [registry] : [])];
const matchesVersion = (r: CompatibilityRegistry, version: Version) =>
  version.id === r.target.contentVersionId && version.checksum === r.target.checksum;
const matchesPack = (pack: PackRef, expected: RegistryPackRef) =>
  pack.schemaVersion === expected.schemaVersion && pack.packId === expected.packId
  && pack.packVersion === expected.packVersion && pack.contentVersionId === expected.contentVersionId
  && pack.checksum === expected.checksum;

export function isLangFixTarget(version: Version): boolean {
  return registries().some(r => matchesVersion(r, version));
}

export function matchesLangFixRef(ref: AttemptRef, side: "source" | "target"): boolean {
  return registries().some(r => {
    const entry = Object.hasOwn(r.puzzles, ref.puzzle.id) ? r.puzzles[ref.puzzle.id] : undefined;
    return !!entry && matchesPack(ref.pack, r[side]) && ref.puzzle.contentVersionId === entry.versionId
      && ref.puzzle.checksum === entry[side] && ref.template.id === entry.template.id
      && ref.template.version === entry.template.version && entry.steps.includes(ref.stepId);
  });
}

/** Check stored submissions against the pinned historical routes before carrying
 * progress forward. The generator verifies these routes are unchanged. */
function validHistoricalSession(session: PuzzleSession): boolean {
  try { validatePuzzleSession(session); } catch { return false; }
  const state = session.state;
  const routes = registry02?.routes[state.ref.puzzle.id]?.[state.ref.stepId];
  if (!routes) return false;
  const phase = state.phase === "exited" ? state.exitedFrom : state.phase;
  const last = state.lastSubmission;
  if (phase === "accepted" || phase === "debrief-or-exit" || phase === "rejected") {
    if (!last || canonicalProgressValue(last.ref) !== canonicalProgressValue(state.ref)) return false;
    const route = routes.find(([identity]) => identity === typedResponseIdentity(last.response));
    if (!route || route[1] !== (phase === "rejected" ? "rejected" : "accepted") || route[2] !== state.feedbackRefId) return false;
  }
  return true;
}

function safeDraft(draft: unknown, puzzleId: string, stepId: string): boolean {
  if (draft === null) return true;
  const routes = registry02?.routes[puzzleId]?.[stepId];
  if (!routes) return false;
  const identity = typedResponseIdentity(draft);
  if (identity && routes.some(([key]) => key === identity)) return true;
  if (typeof draft !== "object" || !draft) return false;
  const d = draft as { kind?: string; orderedItemIds?: unknown; pairs?: unknown };
  if (d.kind === "context-expression-matching" && Array.isArray(d.pairs) && d.pairs.length === 0) return true;
  if (d.kind !== "sentence-ordering" || !Array.isArray(d.orderedItemIds)
    || !d.orderedItemIds.every(id => typeof id === "string")
    || new Set(d.orderedItemIds).size !== d.orderedItemIds.length) return false;
  const allowed = new Set<string>();
  for (const [key] of routes) {
    const [kind, items] = JSON.parse(key) as [string, string[]];
    if (kind === "sentence-ordering") for (const item of items) allowed.add(item);
  }
  return (d.orderedItemIds as string[]).every(id => allowed.has(id));
}

export function langFixCreditAttempt(attempt: Attempt, source: PuzzleSession, version: Version): boolean {
  const mapping = registry02?.sources.find(r => matchesVersion(r, version) && matchesPack(source.state.ref.pack, r.source));
  if (!mapping) return true; // LANG-FIX-01 has its existing compatibility contract.
  const entry = mapping.puzzles[source.state.ref.puzzle.id];
  if (!entry?.creditSteps?.includes(attempt.stepId)) return false;
  const routes = registry02?.routes[source.state.ref.puzzle.id]?.[attempt.stepId];
  return !!routes?.some(([key, outcome]) => {
    if (outcome !== "accepted") return false;
    const [kind, value] = JSON.parse(key) as [string, string];
    return (kind === "situation-register-choice" ? value : key) === attempt.answerVariantId;
  });
}

/** All historical checkpoints must match their pinned identities. Conflicts block reuse. */
export function langFixSourceSessions(sessions: readonly PuzzleSession[], profileId: string, puzzleId: string,
  version: Version): PuzzleSession[] {
  const mappings = registries().filter(r => matchesVersion(r, version));
  if (!mappings.length) return [];
  const related = sessions.filter(s => s.profileId === profileId && s.state.ref.puzzle.id === puzzleId);
  if (related.some(s => (s.state.ref.pack.contentVersionId === version.id
    && s.state.ref.pack.checksum !== version.checksum)
    || mappings.some(r => s.state.ref.pack.contentVersionId === r.source.contentVersionId
      && (!matchesPack(s.state.ref.pack, r.source) || !matchesLangFixRef(s.state.ref, "source"))))) return [];
  if (related.some(s => !mappings.some(r => matchesPack(s.state.ref.pack, r.source)
    && matchesLangFixRef(s.state.ref, "source"))
    && !(s.state.ref.pack.contentVersionId === version.id
      && s.state.ref.pack.checksum === version.checksum && matchesLangFixRef(s.state.ref, "target")))) return [];
  const sources = related.filter(s => mappings.some(r => matchesPack(s.state.ref.pack, r.source)));
  if (new Set(sources.map(s => s.state.ref.pack.contentVersionId)).size !== sources.length) return [];
  if (sources.some(s => registry02?.sources.some(r => matchesPack(s.state.ref.pack, r.source)
    && matchesVersion(r, version)) && !validHistoricalSession(s))) return [];
  // The most recent pinned source is preferred for resuming. Each version remains in history.
  return sources.sort((a, b) => b.state.ref.pack.packVersion.localeCompare(a.state.ref.pack.packVersion));
}

export function langFixSourceSession(sessions: readonly PuzzleSession[], profileId: string, puzzleId: string,
  version: Version): PuzzleSession | null {
  return langFixSourceSessions(sessions, profileId, puzzleId, version)[0] ?? null;
}

type ReviewProjection = {
  contentVersionRef: Version;
  editions: readonly { id: string; puzzleInstanceId: string }[];
  reviewPrompts: readonly { id: string; targetId: string; introducedByEditionId: string; transferContext?: string; answerModel?: string }[];
};

/** A schedule retains its original version and due date. Its corrected prompt is used only
 * when the pinned prompt/target/edition identity and historical checkpoint agree. */
export function langFixReviewChecksum(schedule: ReviewScheduleV1, projection: ReviewProjection,
  sessions: readonly PuzzleSession[]): string | null {
  const mapping = registries().find(r => matchesVersion(r, projection.contentVersionRef)
    && r.source.contentVersionId === schedule.promptContentVersionId);
  if (!mapping) return null;
  const reviewIds = (mapping as CompatibilityRegistry & { reviewIds?: string[] }).reviewIds;
  if (reviewIds && !reviewIds.includes(schedule.reviewPromptId)) return null;
  const prompts = projection.reviewPrompts.filter(p => p.id === schedule.reviewPromptId && p.targetId === schedule.targetId);
  if (prompts.length !== 1) return null;
  if (registry02?.sources.includes(mapping as Registry02["sources"][number])) {
    const expected = Object.hasOwn(registry02.reviews, schedule.reviewPromptId) ? registry02.reviews[schedule.reviewPromptId] : null;
    const actual = prompts[0];
    if (!expected || actual.targetId !== expected.targetId || actual.introducedByEditionId !== expected.introducedByEditionId
      || actual.transferContext !== expected.transferContext || actual.answerModel !== expected.answerModel) return null;
  }
  const editions = projection.editions.filter(e => e.id === prompts[0].introducedByEditionId);
  if (editions.length !== 1) return null;
  const source = langFixSourceSessions(sessions, schedule.profileId, editions[0].puzzleInstanceId,
    projection.contentVersionRef).find(s => s.state.ref.pack.contentVersionId === schedule.promptContentVersionId);
  return source ? mapping.source.checksum : null;
}

export function canUseLangFixReview(schedule: ReviewScheduleV1, projection: ReviewProjection,
  sessions: readonly PuzzleSession[]): boolean {
  return langFixReviewChecksum(schedule, projection, sessions) !== null;
}

/** Recover the draft on the next unfinished step without rewriting historical submissions. */
export function langFixResumeState(source: PuzzleSession, target: AttemptRef, steps: readonly string[]) {
  if (!matchesLangFixRef(source.state.ref, "source") || !matchesLangFixRef(target, "target")
    || source.state.ref.puzzle.id !== target.puzzle.id) return null;
  const state = source.state;
  const is02 = registry02?.sources.some(r => matchesPack(source.state.ref.pack, r.source) && matchesPack(target.pack, r.target));
  if (is02 && !validHistoricalSession(source)) return null;
  const mapping = registries().find(r => matchesPack(source.state.ref.pack, r.source)
    && matchesPack(target.pack, r.target));
  const entry = mapping && Object.hasOwn(mapping.puzzles, target.puzzle.id) ? mapping.puzzles[target.puzzle.id] : undefined;
  if (!entry || steps.length !== entry.steps.length || steps.some((step, i) => step !== entry.steps[i])) return null;
  const index = steps.indexOf(state.ref.stepId);
  if (index < 0) return null;
  const phase = state.phase === "exited" ? state.exitedFrom : state.phase;
  const accepted = phase === "accepted" || phase === "debrief-or-exit";
  const firstChanged = entry.creditSteps ? steps.slice(0, index + (accepted ? 1 : 0))
    .findIndex(step => !entry.creditSteps!.includes(step)) : -1;
  const next = firstChanged >= 0 ? steps[firstChanged]
    : accepted ? steps[Math.min(index + 1, steps.length - 1)] : steps[index];
  const keepDraft = firstChanged < 0 && !accepted && phase !== "unavailable"
    && (!entry.safeSteps || (entry.safeSteps.includes(state.ref.stepId)
      && safeDraft(state.draft, target.puzzle.id, state.ref.stepId)));
  const ref = { ...target, stepId: next };
  return { ...state, ref, phase: keepDraft && (phase === "hint-1-shown" || phase === "hint-2-shown") ? phase
    : keepDraft && state.draft !== null ? "input-in-progress" as const : "step-ready" as const,
    exitedFrom: null, hintLevel: keepDraft ? state.hintLevel : 0 as const,
    draft: keepDraft ? state.draft : null, submissionCount: 0, lastSubmission: null, feedbackRefId: null };
}
