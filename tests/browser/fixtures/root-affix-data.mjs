import { readFileSync } from "node:fs";
import { canonicalChecksum, packContentChecksum } from "../../../scripts/canonical-content.mjs";
import { projectLearnerPack } from "../../../scripts/learner-projection.mjs";
import { buildEvaluationManifest } from "../../../scripts/evaluation-manifest.mjs";

// Synthetic, unreviewed examples using the shared word-form template.
// Original illustrative sentences and glosses, authored for GAME-01 tests.
// Roots and affixes are recorded here for the independent language review.
export const rootAffixEvidence = [
  { root: "baca", affixes: ["meN-", "-kan"], form: "membacakan", source: "Original synthetic GAME-01 example", review: "pending" },
  { root: "jatuh", affixes: ["ter-"], form: "terjatuh", source: "Original synthetic GAME-01 example", review: "pending" },
];
export function createRootAffixData() {
  const { pack } = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/valid-complete-pack.json", "utf8"));
  const puzzle = pack.puzzleInstances.find(p => p.id === "edition-02-puzzle");
  puzzle.prompt = "Read the sentence and consider how the affix changes the root meaning.";
  const examples = [
    { form: "membacakan", gloss: "read aloud to someone", question: "Root: baca. Aina membacakan cerita kepada adiknya. What does membacakan mean here?",
      meanings: ["membaca untuk orang lain", "membaca untuk diri sendiri"],
      hints: ["Perhatikan siapa yang mendengar cerita itu.", "Adiknya mendengar Aina membaca cerita."],
      feedback: ["Membacakan dalam ayat ini bermaksud membaca untuk adiknya.", "Aina membaca untuk adiknya. Cuba lagi."] },
    { form: "terjatuh", gloss: "fall accidentally", question: "Root: jatuh. Buku itu terjatuh dari meja. What does terjatuh suggest here?",
      meanings: ["jatuh tanpa sengaja", "jatuh dengan sengaja"],
      hints: ["Fikirkan sama ada buku itu sengaja dijatuhkan.", "Buku itu jatuh secara tidak sengaja."],
      feedback: ["Terjatuh dalam ayat ini menunjukkan kejadian tanpa sengaja.", "Ayat ini menunjukkan kejadian tanpa sengaja. Cuba lagi."] },
  ];
  examples.forEach((example, index) => {
    const step = puzzle.steps[index];
    const target = pack.targets.find(t => t.id === step.targetId);
    target.forms = [example.form];
    target.glosses = [{ locale: "en", text: example.gloss }];
    step.prompt = example.question;
    step.interaction.forms[0].text = example.form;
    step.interaction.meanings.forEach((m, i) => { m.text = example.meanings[i]; });
    step.hints.forEach((h, i) => { h.text = example.hints[i]; });
    step.feedbackMessages.forEach((m, i) => { m.text = example.feedback[i]; });
  });
  const entities = {
    pack: new Map([[pack.packId, pack]]), arc: new Map(pack.arcs.map(x => [x.id, x])),
    edition: new Map(pack.editions.map(x => [x.id, x])), target: new Map(pack.targets.map(x => [x.id, x])),
    puzzle: new Map(pack.puzzleInstances.map(x => [x.id, x])), spark: new Map(pack.sparks.map(x => [x.id, x])),
    reviewPrompt: new Map(pack.reviewPrompts.map(x => [x.id, x])),
  };
  pack.contentVersions = pack.contentVersions.map(v => ({ ...v, checksum: v.entityType === "pack"
    ? packContentChecksum(pack) : canonicalChecksum(entities[v.entityType].get(v.entityId)) }));
  return { pack, projection: projectLearnerPack(pack), manifest: buildEvaluationManifest(pack) };
}
