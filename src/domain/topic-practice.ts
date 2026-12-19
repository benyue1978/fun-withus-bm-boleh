import { storyTitleLocale } from "./content-locale";
import type { DailyJourney } from "./daily-journey";

type PracticeProjection = {
  contentVersionRef: { id: string; checksum: string };
  editions: { id: string; editionType?: string; arcId?: string | null; puzzleInstanceId: string; sparkId: string }[];
  puzzles: { id: string; editionId: string; learningLocale?: string; authoringLocale?: string; steps: { id: string; targetId: string; sequence: number }[] }[];
  sparks: { id: string; editionId: string; title: string }[];
  reviewPrompts: { id: string; targetId: string; introducedByEditionId: string; transferContext: string; answerModel: string }[];
};

export interface TopicPracticeLesson {
  editionId: string;
  topicId: string;
  topic: string;
  topicLocale?: string;
  title: string;
  titleLocale?: string;
  learningLocale?: string;
  authoringLocale?: string;
  versionId: string;
  checksum: string;
  prompts: { id: string; targetId: string; context: string; model: string }[];
}

/** Offer alternate transfer contexts only for completed lessons in this exact pack.
 * A missing or ambiguous reference makes the lesson unavailable for practice. */
export interface PracticeRotation {
  localDate: string;
  replay: number;
}

/** UTC arithmetic on a local calendar date avoids daylight-saving offsets. */
function rotationOffset(rotation?: PracticeRotation): number {
  if (!rotation) return 1;
  const day = /^\d{4}-\d{2}-\d{2}$/.test(rotation.localDate)
    ? Date.parse(rotation.localDate + "T00:00:00Z") / 86400000 : NaN;
  if (!Number.isSafeInteger(day) || !Number.isSafeInteger(rotation.replay) || rotation.replay < 0)
    throw new RangeError("invalid-practice-rotation");
  return day + rotation.replay + 1;
}

export function topicPracticeLessons(value: unknown, journey: DailyJourney, titles: Record<string, string> = {},
  rotation?: PracticeRotation): TopicPracticeLesson[] {
  const offset = rotationOffset(rotation);
  const p = value as PracticeProjection | null;
  if (!p?.contentVersionRef?.id || !p.contentVersionRef.checksum || !Array.isArray(p.editions)
    || !Array.isArray(p.puzzles) || !Array.isArray(p.sparks) || !Array.isArray(p.reviewPrompts)) return [];
  return journey.stops.filter(s => s.status === "complete").flatMap(stop => {
    const editions = p.editions.filter(e => e.id === stop.id);
    if (editions.length !== 1) return [];
    const e = editions[0];
    const puzzles = p.puzzles.filter(q => q.id === e.puzzleInstanceId && q.editionId === e.id);
    const sparks = p.sparks.filter(s => s.id === e.sparkId && s.editionId === e.id);
    if (puzzles.length !== 1 || sparks.length !== 1 || !sparks[0].title || !Array.isArray(puzzles[0].steps)) return [];
    const steps = [...puzzles[0].steps].sort((a, b) => a.sequence - b.sequence);
    if (!steps.length || new Set(steps.map(s => s.targetId)).size !== steps.length) return [];
    const prompts: TopicPracticeLesson["prompts"] = [];
    for (const step of steps) {
      // Synthesis reuses targets introduced in earlier daily lessons.
      const sources = p.reviewPrompts.filter(r => r.targetId === step.targetId
        && (r.introducedByEditionId === e.id || (e.editionType === "synthesis"
          && p.editions.some(source => source.id === r.introducedByEditionId && source.editionType === "daily"))));
      if (new Set(sources.map(r => r.introducedByEditionId)).size !== 1) return [];
      const matches = sources.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
      if (matches.length < 2 || new Set(matches.map(r => r.id)).size !== matches.length
        || new Set(matches.map(r => r.transferContext)).size !== matches.length
        || matches.some(r => !r.id || !r.transferContext?.trim() || !r.answerModel?.trim())) return [];
      const alternate = matches[((offset % matches.length) + matches.length) % matches.length];
      prompts.push({ id: alternate.id, targetId: step.targetId, context: alternate.transferContext, model: alternate.answerModel });
    }
    const topicId = e.arcId && Object.hasOwn(titles, e.arcId) ? e.arcId : e.id;
    const titleLocale = storyTitleLocale(p.contentVersionRef.checksum, e.id);
    const hasTopicTitle = Object.hasOwn(titles, topicId);
    return [{ editionId: e.id, topicId, topic: hasTopicTitle ? titles[topicId] : sparks[0].title,
      topicLocale: hasTopicTitle ? "en" : titleLocale, title: sparks[0].title,
      titleLocale, learningLocale: puzzles[0].learningLocale, authoringLocale: puzzles[0].authoringLocale,
      versionId: p.contentVersionRef.id, checksum: p.contentVersionRef.checksum, prompts }];
  });
}

export function samePracticeLesson(a: TopicPracticeLesson, b: TopicPracticeLesson | undefined): boolean {
  return !!b && a.editionId === b.editionId && a.versionId === b.versionId && a.checksum === b.checksum
    && JSON.stringify(a.prompts) === JSON.stringify(b.prompts);
}
