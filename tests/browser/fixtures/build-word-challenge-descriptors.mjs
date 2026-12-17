// Generate only from explicitly authored synthetic evidence and its schema-bound pack.
import { writeFileSync } from "node:fs";
import { createRootAffixData, rootAffixEvidence } from "./root-affix-data.mjs";
import { createReduplicationData, reduplicationEvidence } from "./reduplication-data.mjs";

let output = '// Generated from the synthetic authored evidence and schema pack. Rebuild when fixture content changes.\n'
  + 'import type { WordChallengeDescriptor } from "../../../src/learner/word-challenge-binding";\n';
for (const [name, kind, create, evidence] of [
  ["rootAffixDescriptor", "root-affix", createRootAffixData, rootAffixEvidence],
  ["reduplicationDescriptor", "reduplication", createReduplicationData, reduplicationEvidence],
]) {
  const { pack } = create();
  const puzzle = pack.puzzleInstances.find(p => p.id === "edition-02-puzzle");
  const descriptor = { kind, pack: { schemaVersion: pack.schemaVersion, packId: pack.packId,
    packVersion: pack.packVersion, checksum: pack.contentVersions.find(v => v.entityType === "pack").checksum },
    editionId: puzzle.editionId, puzzleId: puzzle.id,
    targets: puzzle.steps.map((step, index) => ({ stepId: step.id, targetId: step.targetId, form: evidence[index].form })) };
  output += 'export const ' + name + ': WordChallengeDescriptor = ' + JSON.stringify(descriptor, null, 2) + ';\n';
}
writeFileSync(new URL("./word-challenge-descriptors.ts", import.meta.url), output);
