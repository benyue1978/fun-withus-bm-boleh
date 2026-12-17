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
  { root: "tulis", affixes: ["peN-"], form: "penulis", source: "Original synthetic GAME-01 example", review: "pending" },
  { root: "baca", affixes: ["-an"], form: "bacaan", source: "Original synthetic GAME-01 example", review: "pending" },
  { root: "makan", affixes: ["-an"], form: "makanan", source: "Original synthetic GAME-01 example", review: "pending" },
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
  examples.push(
    { form: "penulis", gloss: "writer", question: "Root: tulis. Penulis itu menulis buku. Who is the penulis?",
      meanings: ["orang yang menulis", "orang yang membaca"], hints: ["Perhatikan kata menulis.", "Penulis menghasilkan tulisan."],
      feedback: ["Penulis ialah orang yang menulis.", "Penulis menghasilkan tulisan. Cuba lagi."] },
    { form: "bacaan", gloss: "reading material", question: "Root: baca. Bacaan itu sesuai untuk kanak-kanak. What is bacaan here?",
      meanings: ["bahan untuk dibaca", "orang yang membaca"], hints: ["Fikirkan benda yang dibaca.", "Bacaan ialah bahan untuk dibaca."],
      feedback: ["Bacaan merujuk kepada bahan yang dibaca.", "Fikirkan bahan yang dibaca. Cuba lagi."] },
    { form: "makanan", gloss: "food", question: "Root: makan. Makanan itu sudah siap. What is makanan here?",
      meanings: ["sesuatu yang dimakan", "orang yang makan"], hints: ["Fikirkan benda yang dimakan.", "Makanan boleh dihidangkan."],
      feedback: ["Makanan ialah sesuatu yang dimakan.", "Fikirkan benda yang dihidangkan. Cuba lagi."] }
  );
  examples.forEach((example, index) => {
    const step = puzzle.steps[index];
    const target = pack.targets.find(t => t.id === step.targetId);
    // Bind the synthetic claim to the target's existing source and evidence links.
    const evidence = rootAffixEvidence[index];
    if (evidence.form !== example.form) throw new Error("Root and affix evidence mismatch");
    const source = pack.sources.find(s => s.id === target.id + "-source");
    if (!source) throw new Error("Missing synthetic source");
    source.title = "Original GAME-01 synthetic example: " + example.form;
    source.attributionText = "Original test illustration. Malay language review and rights clearance remain pending.";
    for (const link of pack.evidenceLinks.filter(e => e.sourceId === source.id)) {
      link.claim = "Synthetic illustration of " + evidence.root + " with " + evidence.affixes.join(" and ")
        + " yielding " + example.form + "; language review pending.";
      link.locator = example.question;
    }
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
