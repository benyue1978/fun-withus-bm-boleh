import "./LessonWarmup.css";
import type { AttemptContext } from "../domain/runtime-puzzle-attempt";

type Warmup = { kind: "intro"; context: string; contextLocale: string } | {
  kind: "prerequisite"; form: string; gloss: string; context: string;
  learningLocale: string; glossLocale: string; contextLocale: string; lessons: number[]; exampleLesson: number;
};
const record = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const text = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const ordinalLabel = (n: number) => "Lesson " + String(n).padStart(2, "0");

/** Resolve preparation from the same verified pack as the selected first step.
 * A synthesis draws its preparation from the daily lessons that introduced its targets. */
export function resolveLessonWarmup(projection: unknown, context: AttemptContext | null, editionId: string): Warmup | null {
  if (!context || !record(context.ref) || !record(context.ref.pack) || !record(context.ref.puzzle)
    || !record(context.ref.template) || !record(projection) || projection.schemaVersion !== context.ref.pack.schemaVersion
    || projection.packId !== context.ref.pack.packId || projection.packVersion !== context.ref.pack.packVersion
    || !record(projection.contentVersionRef) || projection.contentVersionRef.id !== context.ref.pack.contentVersionId
    || projection.contentVersionRef.checksum !== context.ref.pack.checksum
    || !Array.isArray(projection.editions) || !Array.isArray(projection.puzzles) || !Array.isArray(projection.targets)
    || !Array.isArray(projection.reviewPrompts)) return null;
  const editions = projection.editions.filter(record);
  if (editions.length !== projection.editions.length || editions.some(e => !text(e.id) || !text(e.releaseLocalDate))
    || new Set(editions.map(e => e.id)).size !== editions.length) return null;
  editions.sort((a, b) => String(a.releaseLocalDate).localeCompare(String(b.releaseLocalDate)));
  const index = editions.findIndex(e => e.id === editionId);
  const current = editions[index];
  const puzzles = projection.puzzles.filter(record);
  const linkedPuzzle = (edition: Record<string, unknown>) => {
    const matches = puzzles.filter(p => p.id === edition.puzzleInstanceId && p.editionId === edition.id);
    return matches.length === 1 ? matches[0] : null;
  };
  const puzzle = current && linkedPuzzle(current);
  if (!puzzle || puzzle.id !== context.ref.puzzle.id || !record(puzzle.contentVersionRef)
    || puzzle.contentVersionRef.id !== context.ref.puzzle.contentVersionId
    || puzzle.contentVersionRef.checksum !== context.ref.puzzle.checksum || !record(puzzle.templateRef)
    || puzzle.templateRef.id !== context.ref.template.id || puzzle.templateRef.version !== context.ref.template.version
    || !Array.isArray(puzzle.steps) || !puzzle.steps.every(record) || puzzle.steps[0]?.id !== context.ref.stepId) return null;
  if (index === 0 && current.editionType !== "synthesis") {
    const step = puzzle.steps[0];
    if (!text(step.targetId) || !text(puzzle.authoringLocale)
      || projection.targets.filter(t => record(t) && t.id === step.targetId).length !== 1) return null;
    // Use an alternate situation for this target without exposing the puzzle answer.
    const prompt = projection.reviewPrompts.filter(record).find(p => p.targetId === step.targetId
      && p.introducedByEditionId === current.id && text(p.transferContext) && p.transferContext !== step.prompt);
    return prompt && text(prompt.transferContext)
      ? { kind: "intro", context: prompt.transferContext, contextLocale: puzzle.authoringLocale } : null;
  }

  let source: Record<string, unknown> | null = null;
  let sourceEdition: Record<string, unknown> | null = null;
  let sourceStep: Record<string, unknown> | null = null;
  let lessons: number[] = [];
  if (current.editionType === "synthesis") {
    const prior = editions.slice(0, index).filter(e => e.editionType === "daily");
    for (const step of puzzle.steps) {
      const matches = prior.flatMap(e => {
        const p = linkedPuzzle(e);
        if (!p || !Array.isArray(p.steps)) return [];
        return p.steps.filter(record).filter(s => s.targetId === step.targetId).map(s => ({ edition: e, step: s }));
      });
      if (matches.length !== 1) return null;
      const match = matches[0];
      const ordinal = editions.indexOf(match.edition) + 1;
      if (!lessons.includes(ordinal)) lessons.push(ordinal);
      if (!source) { source = linkedPuzzle(match.edition); sourceStep = match.step; sourceEdition = match.edition; }
    }
  } else {
    const previous = editions[index - 1];
    if (!previous || previous.editionType === "synthesis") return null;
    source = linkedPuzzle(previous);
    sourceEdition = previous;
    sourceStep = source && Array.isArray(source.steps) && record(source.steps[0]) ? source.steps[0] : null;
    lessons = [index];
    if (text(previous.arcId) && text(current.arcId) && previous.arcId !== current.arcId) {
      lessons = editions.slice(0, index).flatMap((e, i) => e.arcId === previous.arcId && e.editionType === "daily" ? [i + 1] : []);
    }
  }
  if (!source || !record(source.contentVersionRef) || !text(source.contentVersionRef.id) || !text(source.contentVersionRef.checksum)
    || !sourceStep || !text(sourceStep.targetId)
    || !text(source.learningLocale) || !text(source.authoringLocale)) return null;
  const targets = projection.targets.filter(t => record(t) && t.id === sourceStep.targetId);
  if (targets.length !== 1 || !Array.isArray(targets[0].forms) || !text(targets[0].forms[0])
    || !Array.isArray(targets[0].glosses)) return null;
  const glosses = (targets[0].glosses as unknown[]).filter((g): g is { text: string; locale: string } =>
    record(g) && text(g.text) && text(g.locale));
  const locale = source.authoringLocale.toLowerCase();
  const gloss = glosses.find(g => g.locale.toLowerCase() === locale)
    ?? glosses.find(g => g.locale.toLowerCase() === locale.split("-")[0]);
  if (!sourceEdition) return null;
  const prompt = projection.reviewPrompts.filter(record).find(p => p.targetId === sourceStep.targetId
    && p.introducedByEditionId === sourceEdition?.id && text(p.transferContext));
  if (!gloss || !prompt || !text(prompt.transferContext)) return null;
  return { kind: "prerequisite", form: targets[0].forms[0], gloss: gloss.text, context: prompt.transferContext,
    learningLocale: source.learningLocale, glossLocale: gloss.locale, contextLocale: source.authoringLocale,
    lessons, exampleLesson: editions.indexOf(sourceEdition) + 1 };
}

/** Optional reference material. Opening it performs no writes or attempt transitions. */
export function LessonWarmup({ value, onReturn }: { value: Warmup | null; onReturn: () => void }) {
  if (!value) return null;
  return <details className="lesson-warmup">
    <summary>Optional warm-up</summary>
    <div>{value.kind === "intro"
      ? <>
        <p>Read the situation, choose or arrange a response, and use hints if you need them.</p>
        <p lang={value.contextLocale}>{value.context}</p>
      </>
      : <>
        <p>Revisit {value.lessons.map(ordinalLabel).join(", ")} before you begin.</p>
        {value.lessons.length > 1 && <p>Example from {ordinalLabel(value.exampleLesson)}</p>}
        <p><strong lang={value.learningLocale}>{value.form}</strong> · <span lang={value.glossLocale}>{value.gloss}</span></p>
        <p lang={value.contextLocale}>{value.context}</p>
        <p>To revisit these lessons, return to the route and open Archive.</p>
        <button type="button" onClick={onReturn}>Return to route</button>
      </>}</div>
  </details>;
}
