import { openAttemptContext } from "../domain/runtime-puzzle-attempt";
import { wordFormView } from "../components/RuntimeWordFormMeaning";

export type WordChallengeKind = "root-affix" | "reduplication";
/** Authored at content build time from reviewed evidence. Never infer kind from learner copy. */
export type WordChallengeDescriptor = {
  kind: WordChallengeKind;
  pack: { schemaVersion: string; packId: string; packVersion: string; checksum: string };
  editionId: string;
  puzzleId: string;
  targets: { stepId: string; targetId: string; form: string }[];
};

const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

export function matchesWordChallenge(kind: WordChallengeKind, editionId: string, descriptor: WordChallengeDescriptor,
  bundle: { projection: unknown; manifest: unknown }): boolean {
  const p = bundle.projection;
  if (!descriptor || descriptor.kind !== kind || descriptor.editionId !== editionId || !record(p)
    || !record(p.contentVersionRef) || !descriptor.pack || p.schemaVersion !== descriptor.pack.schemaVersion
    || p.packId !== descriptor.pack.packId || p.packVersion !== descriptor.pack.packVersion
    || p.contentVersionRef.checksum !== descriptor.pack.checksum || !Array.isArray(p.editions)
    || !Array.isArray(p.puzzles) || !Array.isArray(p.targets) || !Array.isArray(descriptor.targets)) return false;
  const edition = p.editions.find(e => record(e) && e.id === editionId);
  const puzzle = p.puzzles.find(x => record(x) && x.id === descriptor.puzzleId && x.editionId === editionId);
  if (!record(edition) || edition.puzzleInstanceId !== descriptor.puzzleId || !record(puzzle)
    || !Array.isArray(puzzle.steps) || !(p.schemaVersion === "1.3.0" ? puzzle.steps.length >= 7 && puzzle.steps.length <= 9 : p.schemaVersion === "1.2.0" && puzzle.steps.length === 5) || descriptor.targets.length !== puzzle.steps.length) return false;
  return puzzle.steps.every((step, index) => {
    const expected = descriptor.targets[index];
    if (!record(step) || !expected || step.id !== expected.stepId || step.targetId !== expected.targetId) return false;
    const target = (p.targets as unknown[]).find(t => record(t) && t.id === expected.targetId);
    const view = wordFormView(openAttemptContext(bundle.manifest, p, descriptor.puzzleId, expected.stepId), p);
    return record(target) && Array.isArray(target.forms) && target.forms.includes(expected.form)
      && !!view && view.form.text === expected.form;
  });
}
