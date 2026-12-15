import { readFileSync } from "node:fs";
import { canonicalChecksum, packContentChecksum } from "../../../scripts/canonical-content.mjs";
import { projectLearnerPack } from "../../../scripts/learner-projection.mjs";
import { buildEvaluationManifest } from "../../../scripts/evaluation-manifest.mjs";

// Test-only adaptation of the schema fixture. No editorial or release approval is implied.
export function createSituationTestData(scenario = "kopitiam") {
  const { pack } = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/valid-complete-pack.json", "utf8"));
  const puzzle = pack.puzzleInstances[0];
  const step = puzzle.steps[0];
  puzzle.prompt = "You are ordering a drink at a Malaysian kopitiam counter and want to take it away.";
  step.prompt = "Which reply tells the server you want the drink packed to go?";
  step.interaction.options[0].label = "Bungkus, ya.";
  step.interaction.options[1].label = "Makan sini.";
  step.interaction.options.push({ id: step.id + "-option-c", label: "Bungkus.", register: "casual" });
  step.answerVariants.push({
    ...structuredClone(step.answerVariants[0]), id: step.id + "-answer-alternate",
    response: { kind: "situation-register-choice", optionId: step.id + "-option-c" },
  });
  const alternate = step.answerVariants.at(-1);
  const review = structuredClone(pack.editorialReviews.find(r => r.id === alternate.editorialReviewIds[0]));
  review.id = "answer-001-alternate-review";
  review.subjectId = alternate.id;
  pack.editorialReviews.push(review);
  alternate.editorialReviewIds = [review.id];
  step.hints[0].text = "Fikirkan tempat minuman itu akan diminum.";
  step.hints[1].text = "Pilih ungkapan untuk meminta minuman dibungkus.";
  step.feedbackMessages[0].text = "Permintaan ini sesuai untuk dibawa pulang.";
  step.feedbackMessages[1].text = "Makan sini bermaksud makan di sini. Cuba lagi.";
  if (scenario === "office") {
    puzzle.prompt = "You are a new employee speaking politely to a supervisor in an office.";
    step.prompt = "How would you politely ask to borrow a pen?";
    step.interaction.options[0].label = "Boleh saya pinjam pen ini?";
    step.interaction.options[1].label = "Pen itu di mana?";
    step.interaction.options[2].label = "Boleh saya pinjam pen?";
    step.hints[0].text = "Fikirkan cara meminta izin untuk meminjam sesuatu.";
    step.hints[1].text = "Mulakan permintaan sopan dengan ungkapan boleh saya.";
    step.feedbackMessages[0].text = "Permintaan ini sesuai untuk meminta izin.";
    step.feedbackMessages[1].text = "Soalan itu bertanya lokasi pen. Cuba lagi.";
    const second = puzzle.steps[1];
    second.prompt = "How would you ask permission to enter the meeting room?";
    second.interaction.options[0].label = "Boleh saya masuk?";
    second.interaction.options[1].label = "Bilik itu di mana?";
    second.interaction.options[1].register = "casual";
    second.hints[0].text = "Anda perlu meminta izin sebelum masuk.";
    second.hints[1].text = "Cari ungkapan yang meminta izin untuk masuk.";
    second.feedbackMessages[0].text = "Soalan ini meminta izin untuk masuk.";
    second.feedbackMessages[1].text = "Soalan itu bertanya lokasi bilik. Cuba lagi.";
  } else if (scenario !== "kopitiam") {
    throw new Error("Unknown situation fixture");
  }
  const entities = {
    pack: new Map([[pack.packId, pack]]),
    arc: new Map(pack.arcs.map(x => [x.id, x])),
    edition: new Map(pack.editions.map(x => [x.id, x])),
    target: new Map(pack.targets.map(x => [x.id, x])),
    puzzle: new Map(pack.puzzleInstances.map(x => [x.id, x])),
    spark: new Map(pack.sparks.map(x => [x.id, x])),
    reviewPrompt: new Map(pack.reviewPrompts.map(x => [x.id, x])),
  };
  pack.contentVersions = pack.contentVersions.map(v => ({
    ...v, checksum: v.entityType === "pack" ? packContentChecksum(pack) : canonicalChecksum(entities[v.entityType].get(v.entityId)),
  }));
  return { pack, projection: projectLearnerPack(pack), manifest: buildEvaluationManifest(pack) };
}
