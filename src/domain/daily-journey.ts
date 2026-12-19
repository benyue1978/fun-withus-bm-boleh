import { localDateTimeAt, TIME_ZONE_RULES_VERSION } from "./calendar";
import type { EditionOpen } from "./edition-progress";
import type { Attempt } from "./progress";
import type { PuzzleSession } from "./puzzle-progress";
import { langFixCreditAttempt, langFixSourceSessions } from "./lang-fix-compatibility";

export interface JourneyProjection {
  schemaVersion?: string;
  contentVersionRef: { id: string; checksum: string };
  editionTimezone: string;
  editions: { id: string; releaseLocalDate: string; puzzleInstanceId: string; sparkId: string; arcId?: string | null; editionType?: string }[];
  sparks?: { id: string; title: string }[];
  puzzles: { id: string; editionId: string; steps: { id: string; sequence: number; targetId: string }[] }[];
}

export interface JourneyProgress {
  profileId: string;
  attempts: readonly Attempt[];
  sessions: readonly PuzzleSession[];
  opens: readonly EditionOpen[];
  dueCount: number;
}

export interface JourneyStop {
  id: string;
  ordinal: number;
  releaseLocalDate: string;
  puzzleId: string;
  sparkId: string;
  storyTitle?: string;
  arcId?: string | null;
  editionType?: string;
  status: "upcoming" | "not-started" | "in-progress" | "complete" | "revised" | "unavailable";
  completedSteps: number;
  totalSteps: number;
  earlierVersions: number;
}

export interface DailyJourney {
  localDate: string;
  deviceLocalDate: string;
  clockMovedBackward: boolean;
  timeZone: string;
  effectiveNowUtc: string;
  stops: JourneyStop[];
  current: JourneyStop | null;
  catchUp: JourneyStop | null;
  packComplete: boolean;
  dueCount: number;
}

/** Resolve dates in the pack zone and count only progress bound to this pack and puzzle. */
export function deriveDailyJourney(projection: JourneyProjection, progress: JourneyProgress,
  deviceNowUtc: string, lastObservedNowUtc: string, progression: "calendar" | "personal" = "calendar"): DailyJourney {
  const device = Date.parse(deviceNowUtc), observed = Date.parse(lastObservedNowUtc);
  if (!Number.isFinite(device) || !Number.isFinite(observed)) throw new RangeError("invalid-journey-clock");
  const effectiveNowUtc = new Date(Math.max(device, observed)).toISOString();
  const localDate = localDateTimeAt(effectiveNowUtc, projection.editionTimezone, TIME_ZONE_RULES_VERSION).localDate;
  const deviceLocalDate = localDateTimeAt(new Date(device).toISOString(), projection.editionTimezone, TIME_ZONE_RULES_VERSION).localDate;
  const version = projection.contentVersionRef;
  const editions = [...projection.editions].sort((a, b) => a.releaseLocalDate.localeCompare(b.releaseLocalDate) || a.id.localeCompare(b.id));
  if (new Set(editions.map(e => e.id)).size !== editions.length
    || new Set(editions.map(e => e.releaseLocalDate)).size !== editions.length) throw new RangeError("invalid-journey-editions");
  const stops = editions.map((edition, index): JourneyStop => {
    const matches = projection.puzzles.filter(p => p.id === edition.puzzleInstanceId && p.editionId === edition.id);
    const puzzle = matches.length === 1 ? matches[0] : null;
    const steps = puzzle?.steps ?? [];
    const base = { id: edition.id, ordinal: index + 1, releaseLocalDate: edition.releaseLocalDate,
      puzzleId: edition.puzzleInstanceId, sparkId: edition.sparkId, arcId: edition.arcId, editionType: edition.editionType,
      storyTitle: projection.sparks?.find(spark => spark.id === edition.sparkId)?.title, totalSteps: steps.length, earlierVersions: 0 };
    if (progression === "calendar" && edition.releaseLocalDate > localDate)
      return { ...base, status: "upcoming", completedSteps: 0 };
    if (!puzzle || !(projection.schemaVersion === "1.3.0" ? steps.length >= 7 && steps.length <= 9 : (projection.schemaVersion === undefined || projection.schemaVersion === "1.2.0") && steps.length === 5) || new Set(steps.map(s => s.id)).size !== steps.length)
      return { ...base, status: "unavailable", completedSteps: 0 };
    const related = progress.sessions.filter(s => s.profileId === progress.profileId && s.state.ref.puzzle.id === puzzle.id);
    const bound = related.some(s => s.state.ref.pack.contentVersionId === version.id
      && s.state.ref.pack.checksum === version.checksum);
    const earlierVersions = new Set(related.filter(s => s.state.ref.pack.checksum !== version.checksum || s.state.ref.pack.contentVersionId !== version.id)
      .map(s => s.state.ref.pack.checksum)).size;
    // Attempts carry a version ID. Reusing that ID for different bytes makes
    // their provenance ambiguous, so do not credit either version.
    const ambiguous = related.some(s => s.state.ref.pack.contentVersionId === version.id
      && s.state.ref.pack.checksum !== version.checksum);
    const correct = new Set(progress.attempts.filter(a => bound && !ambiguous && a.profileId === progress.profileId
      && a.contentVersionId === version.id && a.outcome === "correct").map(a => a.stepId));
    const compatibleSources = langFixSourceSessions(progress.sessions, progress.profileId, puzzle.id, version);
    const compatible = compatibleSources[0];
    if (compatible && !ambiguous) {
      for (const attempt of progress.attempts) {
        if (attempt.profileId === progress.profileId && compatibleSources.some(s => s.state.ref.pack.contentVersionId === attempt.contentVersionId && langFixCreditAttempt(attempt, s, version))
          && attempt.outcome === "correct" && steps.some(s => s.id === attempt.stepId)) correct.add(attempt.stepId);
      }
    }
    const unboundHistory = !bound && progress.attempts.some(a => a.profileId === progress.profileId
      && a.contentVersionId === version.id && steps.some(s => s.id === a.stepId));
    const completedSteps = steps.filter(s => correct.has(s.id)).length;
    const opened = progress.opens.some(o => o.profileId === progress.profileId && o.editionId === edition.id
      && o.sparkId === edition.sparkId && ((o.contentVersionId === version.id && o.packChecksum === version.checksum)
        || compatibleSources.some(s => o.contentVersionId === s.state.ref.pack.contentVersionId
          && o.packChecksum === s.state.ref.pack.checksum)));
    const status = ambiguous ? "unavailable" : completedSteps === steps.length && opened ? "complete"
      : !bound && !compatible && (related.length || unboundHistory) ? "revised"
      : completedSteps || bound || compatible || opened ? "in-progress" : "not-started";
    return { ...base, status, completedSteps, earlierVersions };
  });
  const released = stops.filter(s => s.status !== "upcoming");
  const current = progression === "personal"
    ? released.find(s => s.status !== "complete") ?? null
    : released.at(-1) ?? null;
  const packComplete = stops.length > 0 && stops.every(s => s.status === "complete");
  const catchUp = progression === "personal" ? null
    : released.find(s => s.id !== current?.id && s.status !== "complete") ?? null;
  return { localDate, deviceLocalDate, clockMovedBackward: device < observed,
    timeZone: projection.editionTimezone, effectiveNowUtc, stops, current, catchUp, packComplete,
    dueCount: Math.max(0, Math.floor(progress.dueCount)) };
}
