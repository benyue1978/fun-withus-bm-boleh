import { readFileSync } from "node:fs";
import { canonicalChecksum, packContentChecksum } from "../../../scripts/canonical-content.mjs";
import { projectLearnerPack } from "../../../scripts/learner-projection.mjs";
import { buildEvaluationManifest } from "../../../scripts/evaluation-manifest.mjs";

// Synthetic, unreviewed examples using the shared word-form template.
// Original illustrative sentences and glosses, authored for GAME-02 tests.
// Roots and affixes are recorded here for the independent language review.
export const reduplicationEvidence = [
  { root: "buku", form: "buku-buku", pattern: "full reduplication" },
  { root: "rumah", form: "rumah-rumah", pattern: "full reduplication" },
  { root: "murid", form: "murid-murid", pattern: "full reduplication" },
  { root: "daun", form: "daun-daun", pattern: "full reduplication" },
  { root: "kereta", form: "kereta-kereta", pattern: "full reduplication" },
];
export function createReduplicationData() {
  const { pack } = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/valid-complete-pack.json", "utf8"));
  const puzzle = pack.puzzleInstances.find(p => p.id === "edition-02-puzzle");
  puzzle.prompt = "Read each sentence and consider what the repeated word means.";
  const examples = [
    { form: "buku-buku", gloss: "books", sentence: "Buku-buku itu disusun di atas meja.", meanings: ["beberapa buah buku", "sebuah buku sahaja"], hints: ["Perhatikan pengulangan kata buku.", "Ada lebih daripada sebuah buku."], feedback: ["Buku-buku merujuk kepada beberapa buah buku.", "Kata buku diulang untuk menunjukkan bilangan yang banyak. Cuba lagi."] },
    { form: "rumah-rumah", gloss: "houses", sentence: "Rumah-rumah di tepi jalan itu dicat putih.", meanings: ["beberapa buah rumah", "sebuah rumah sahaja"], hints: ["Perhatikan kata rumah yang diulang.", "Ada beberapa rumah di tepi jalan."], feedback: ["Rumah-rumah merujuk kepada beberapa buah rumah.", "Ayat ini merujuk kepada beberapa rumah. Cuba lagi."] },
    { form: "murid-murid", gloss: "pupils", sentence: "Murid-murid sedang membaca di perpustakaan.", meanings: ["beberapa orang murid", "seorang murid sahaja"], hints: ["Perhatikan kata murid yang diulang.", "Lebih daripada seorang murid sedang membaca."], feedback: ["Murid-murid merujuk kepada beberapa orang murid.", "Kata murid diulang. Cuba lagi."] },
    { form: "daun-daun", gloss: "leaves", sentence: "Daun-daun kering jatuh ke tanah.", meanings: ["beberapa helai daun", "sehelai daun sahaja"], hints: ["Perhatikan kata daun yang diulang.", "Beberapa helai daun jatuh."], feedback: ["Daun-daun merujuk kepada beberapa helai daun.", "Ayat ini merujuk kepada beberapa helai daun. Cuba lagi."] },
    { form: "kereta-kereta", gloss: "cars", sentence: "Kereta-kereta itu diletakkan di tempat letak kereta.", meanings: ["beberapa buah kereta", "sebuah kereta sahaja"], hints: ["Perhatikan kata kereta yang diulang.", "Ada beberapa buah kereta."], feedback: ["Kereta-kereta merujuk kepada beberapa buah kereta.", "Kata kereta diulang. Cuba lagi."] },
  ];
  const alternatives = ["sejumlah buku", "sejumlah rumah", "sejumlah murid", "sejumlah daun", "sejumlah kereta"];
  examples.forEach((example, index) => {
    const step = puzzle.steps[index];
    const target = pack.targets.find(t => t.id === step.targetId);
    const evidence = reduplicationEvidence[index];
    if (evidence.form !== example.form) throw new Error("Reduplication evidence mismatch");
    const source = pack.sources.find(s => s.id === target.id + "-source");
    if (!source) throw new Error("Missing synthetic source");
    source.title = "Original GAME-02 synthetic example: " + example.form;
    source.attributionText = "Original test illustration. Malay language review and rights clearance remain pending.";
    for (const link of pack.evidenceLinks.filter(e => e.sourceId === source.id)) {
      link.claim = "Synthetic illustration of " + evidence.pattern + " of " + evidence.root + " yielding " + example.form + "; language review pending.";
      link.locator = example.sentence;
    }
    target.forms = [example.form];
    target.glosses = [{ locale: "en", text: example.gloss }];
    step.prompt = example.sentence + " What does " + example.form + " refer to here?";
    step.interaction.forms[0].text = example.form;
    step.interaction.meanings.forEach((m, i) => { m.text = example.meanings[i]; });
    // A second paraphrase is independently selectable and accepted by the manifest.
    const alternateId = step.id + "-meaning-3";
    step.interaction.meanings.push({ id: alternateId, text: alternatives[index] });
    const accepted = step.answerVariants.find(v => v.decision === "accept");
    step.answerVariants.push({ ...accepted, id: step.id + "-answer-alternate",
      rationale: "Synthetic equivalent meaning; language review pending.",
      response: { ...accepted.response, meaningId: alternateId } });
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
