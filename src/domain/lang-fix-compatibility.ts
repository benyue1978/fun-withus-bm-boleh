import type { AttemptRef } from "./runtime-puzzle-attempt";
import type { PuzzleSession } from "./puzzle-progress";
import type { ReviewScheduleV1 } from "./review-scheduling";

type PackRef = AttemptRef["pack"];
type Version = { id: string; checksum: string };
type PuzzleEntry = { versionId: string; source: string; target: string; template: { id: string; version: number }; steps: string[] };
type RegistryPackRef = Omit<PackRef, "schemaVersion"> & { schemaVersion: string };
type CompatibilityRegistry = { source: RegistryPackRef; target: RegistryPackRef; puzzles: Record<string, PuzzleEntry> };
declare const __LANG_FIX_COMPATIBILITY__: CompatibilityRegistry | null;
// Public builds inject only a mapping derived after authorization, or null.
const registry: CompatibilityRegistry | null = typeof __LANG_FIX_COMPATIBILITY__ === "undefined"
  ? null : __LANG_FIX_COMPATIBILITY__;
export const langFixHistoricalChecksum = "2ee1db3dbc13fec38894d739bc4d6cf3756f66917e375e727bfebc5069ded34c";

export function isLangFixTarget(version: Version): boolean {
  return !!registry && version.id === registry.target.contentVersionId && version.checksum === registry.target.checksum;
}

export function matchesLangFixRef(ref: AttemptRef, side: "source" | "target"): boolean {
  if (!registry) return false;
  const pack: PackRef = ref.pack;
  const expected = registry[side];
  const entry = Object.hasOwn(registry.puzzles, ref.puzzle.id) ? registry.puzzles[ref.puzzle.id] : undefined;
  return !!entry && pack.schemaVersion === expected.schemaVersion && pack.packId === expected.packId
    && pack.packVersion === expected.packVersion && pack.contentVersionId === expected.contentVersionId
    && pack.checksum === expected.checksum && ref.puzzle.contentVersionId === entry.versionId
    && ref.puzzle.checksum === entry[side] && ref.template.id === entry.template.id
    && ref.template.version === entry.template.version && entry.steps.includes(ref.stepId);
}

/** A conflicting record for the source version prevents substitution for this puzzle. */
export function langFixSourceSession(sessions: readonly PuzzleSession[], profileId: string, puzzleId: string,
  version: Version): PuzzleSession | null {
  if (!registry || !isLangFixTarget(version)) return null;
  const sourceVersion = registry.source.contentVersionId;
  const related = sessions.filter(s => s.profileId === profileId && s.state.ref.puzzle.id === puzzleId
    && s.state.ref.pack.contentVersionId === sourceVersion);
  return related.length === 1 && matchesLangFixRef(related[0].state.ref, "source") ? related[0] : null;
}

type ReviewProjection = {
  contentVersionRef: Version;
  editions: readonly { id: string; puzzleInstanceId: string }[];
  reviewPrompts: readonly { id: string; targetId: string; introducedByEditionId: string }[];
};

/** Review prompts are byte-identical across these two pinned projections. */
export function canUseLangFixReview(schedule: ReviewScheduleV1, projection: ReviewProjection,
  sessions: readonly PuzzleSession[]): boolean {
  if (!registry || !isLangFixTarget(projection.contentVersionRef) || schedule.promptContentVersionId !== registry.source.contentVersionId) return false;
  const prompts = projection.reviewPrompts.filter(p => p.id === schedule.reviewPromptId && p.targetId === schedule.targetId);
  if (prompts.length !== 1) return false;
  const editions = projection.editions.filter(e => e.id === prompts[0].introducedByEditionId);
  return editions.length === 1 && !!langFixSourceSession(sessions, schedule.profileId, editions[0].puzzleInstanceId, projection.contentVersionRef);
}

/** Recover the draft on the next unfinished step without rewriting historical submissions. */
export function langFixResumeState(source: PuzzleSession, target: AttemptRef, steps: readonly string[]) {
  if (!matchesLangFixRef(source.state.ref, "source") || !matchesLangFixRef(target, "target")
    || source.state.ref.puzzle.id !== target.puzzle.id) return null;
  const state = source.state;
  const entry = registry?.puzzles[target.puzzle.id];
  if (!entry || steps.length !== entry.steps.length || steps.some((step, i) => step !== entry.steps[i])) return null;
  const index = steps.indexOf(state.ref.stepId);
  if (index < 0) return null;
  const phase = state.phase === "exited" ? state.exitedFrom : state.phase;
  const accepted = phase === "accepted" || phase === "debrief-or-exit";
  const next = accepted ? steps[Math.min(index + 1, steps.length - 1)] : steps[index];
  const keepDraft = !accepted && phase !== "unavailable";
  const ref = { ...target, stepId: next };
  return { ...state, ref, phase: keepDraft && (phase === "hint-1-shown" || phase === "hint-2-shown") ? phase
    : keepDraft && state.draft !== null ? "input-in-progress" as const : "step-ready" as const,
    exitedFrom: null, hintLevel: keepDraft ? state.hintLevel : 0 as const,
    draft: keepDraft ? state.draft : null, submissionCount: 0, lastSubmission: null, feedbackRefId: null };
}
