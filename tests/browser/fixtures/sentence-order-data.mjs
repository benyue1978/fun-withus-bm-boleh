import { readFileSync } from "node:fs";
import { canonicalChecksum, packContentChecksum } from "../../../scripts/canonical-content.mjs";
import { projectLearnerPack } from "../../../scripts/learner-projection.mjs";
import { buildEvaluationManifest } from "../../../scripts/evaluation-manifest.mjs";

export function sentenceOrderData(scenario = "office") {
  const { pack } = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/valid-complete-pack.json", "utf8"));
  const puzzle = pack.puzzleInstances.find(p => p.id === "edition-03-puzzle");
  const step = puzzle.steps[0];
  puzzle.prompt = "You are asking a colleague to close the office door.";
  step.prompt = "Arrange the words to make a polite request.";
  ["Tolong", "tutup", "pintu itu"].forEach((text, i) => { step.interaction.items[i].text = text; });
  step.hints[0].text = "Mulakan dengan perkataan yang meminta bantuan.";
  step.hints[1].text = "Letakkan kata kerja sebelum objek.";
  step.feedbackMessages[0].text = "Susunan ini menyatakan permintaan.";
  step.feedbackMessages[1].text = "Letakkan kata kerja sebelum objek. Cuba lagi.";
  step.answerVariants[0].response.orderedItemIds = [1, 2, 3].map(n => step.id + "-item-" + n);
  step.answerVariants[1].response.orderedItemIds = [2, 1, 3].map(n => step.id + "-item-" + n);
  step.answerVariants.push({ ...structuredClone(step.answerVariants[0]), id: step.id + "-answer-alternate",
    response: { kind: "sentence-ordering", orderedItemIds: [3, 1, 2].map(n => step.id + "-item-" + n) } });
  if (scenario === "library") {
    puzzle.prompt = "You are asking a friend to open a book in the library.";
    ["Sila", "buka", "buku itu"].forEach((text, i) => { step.interaction.items[i].text = text; });
    step.hints[0].text = "Mulakan dengan kata permintaan.";
    step.hints[1].text = "Letakkan kata kerja sebelum objek.";
    step.feedbackMessages[0].text = "Susunan ini menyatakan permintaan.";
    step.feedbackMessages[1].text = "Semak kedudukan kata kerja. Cuba lagi.";
  } else if (scenario !== "office") throw new Error("Unknown sentence scenario");
  const entities = { arc: pack.arcs, edition: pack.editions, target: pack.targets, puzzle: pack.puzzleInstances,
    spark: pack.sparks, reviewPrompt: pack.reviewPrompts };
  pack.contentVersions = pack.contentVersions.map(v => ({ ...v, checksum: v.entityType === "pack"
    ? packContentChecksum(pack) : canonicalChecksum(entities[v.entityType].find(x => x.id === v.entityId)) }));
  return { projection: projectLearnerPack(pack), manifest: buildEvaluationManifest(pack) };
}
