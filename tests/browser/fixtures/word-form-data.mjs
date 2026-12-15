import { readFileSync } from "node:fs";
import { canonicalChecksum, packContentChecksum } from "../../../scripts/canonical-content.mjs";
import { projectLearnerPack } from "../../../scripts/learner-projection.mjs";
import { buildEvaluationManifest } from "../../../scripts/evaluation-manifest.mjs";

// Synthetic, unreviewed examples for the same typed template.
export function createWordFormData() {
  const { pack } = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/valid-complete-pack.json", "utf8"));
  const puzzle = pack.puzzleInstances.find(p => p.id === "edition-02-puzzle");
  puzzle.prompt = "Choose the meaning of the displayed word in its situation.";
  const examples = [
    { form: "bungkus", gloss: "wrap for takeaway", question: "What does this word mean when ordering food?", meanings: ["balut untuk dibawa", "makan di sini"],
      hints: ["Fikirkan cara makanan dibawa pulang.", "Makanan itu perlu dibalut."],
      feedback: ["Perkataan ini merujuk kepada makanan yang dibalut.", "Cuba fikirkan cara makanan dibawa pulang."] },
    { form: "pinjam", gloss: "borrow", question: "What does this word mean when asking for a pen?", meanings: ["ambil untuk digunakan sementara", "beri sebagai hadiah"],
      hints: ["Fikirkan sama ada pen itu perlu dipulangkan.", "Pen itu digunakan buat sementara waktu."],
      feedback: ["Barang yang dipinjam perlu dipulangkan.", "Hadiah tidak perlu dipulangkan. Cuba lagi."] },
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
