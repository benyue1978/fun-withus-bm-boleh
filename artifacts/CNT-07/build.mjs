import console from "node:console";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import Ajv2020 from "ajv/dist/2020.js";
import { typedResponseIdentity } from "../../src/domain/response-evaluator.ts";
import { countWords } from "./word-count.mjs";

const read = p => JSON.parse(readFileSync(p, "utf8"));
const write = (p, value) => writeFileSync(p, JSON.stringify(value, null, 2) + "\n");
const sha = s => createHash("sha256").update(s).digest("hex");
const copy = read("artifacts/CNT-07/copy.json");
const graph = read("content/drafts/cnt-06-target-graph.json");
const allocation = read("artifacts/CNT-06/allocation.json").current;
const transferRationales = read("artifacts/CNT-07/transfer-rationales.json");
if (copy.steps.length !== 35 || copy.sparks.length !== 7 || allocation.length !== 35 || transferRationales.length !== 35) throw Error("Batch size");

const puzzles = [], reviewPrompts = [], sparks = [], highlightRefs = [], editorialReviews = [], evidenceLinks = [];
const editorial = (subjectType, subjectId) => {
  const id = subjectId + "-editorial";
  editorialReviews.push({ id, subjectType, subjectId, locale: "ms-MY", reviewerQualification: "not-assessed",
    decision: "not-reviewed", date: null, notes: "Original provisional agent draft. Context and register remain unverified." });
  return id;
};
function sourceFor(i) {
  const target = graph.targets.find(t => t.id === allocation[i].targetId);
  const evidence = graph.evidenceLinks.find(e => e.id === target?.evidenceLinkIds[0]);
  if (!target || !evidence || target.forms[0] !== copy.steps[i].form || !graph.sources.some(s => s.id === evidence.sourceId))
    throw Error("Source binding " + i);
  return { target, sourceId: evidence.sourceId, locator: evidence.locator };
}
function link(subjectType, subjectId, i, suffix = "") {
  const { sourceId, locator } = sourceFor(i);
  const id = "cnt07-evidence-" + subjectId + suffix;
  evidenceLinks.push({ id, subjectType, subjectId, sourceId, locator,
    claim: "Lexical reference for " + copy.steps[i].form + " only. Original wording, answer use and context remain unreviewed." });
  return id;
}
const templates = ["situation-register.v1", "word-form-meaning.v1", "sentence-ordering.v1",
  "context-expression-matching.v1", "situation-register.v1", "word-form-meaning.v1", "sentence-ordering.v1"];
const scene = ["Pilih jawapan yang sesuai dengan situasi.", "Pilih maksud perkataan dalam ayat.",
  "Susun bahagian ayat untuk menyatakan maksud yang diminta.", "Padankan setiap situasi dengan ungkapan yang sesuai.",
  "Pilih jawapan yang sesuai dengan situasi.", "Pilih maksud perkataan dalam ayat.",
  "Susun bahagian ayat untuk menyatakan maksud yang diminta."];
for (const [i, row] of copy.steps.entries()) {
  const a = allocation[i], { target } = sourceFor(i);
  const day = Math.floor(i / 5), sequence = i % 5 + 1, step = a.firstStepId, edition = a.editionId;
  if (target.introducedByStepId !== step) throw Error("Step allocation " + step);
  let interaction, accepted, rejected, extra;
  const type = templates[day];
  if (type === "situation-register.v1") {
    const ids = [step + "-option-a", step + "-option-b", step + "-option-c"];
    const correct = i === 0 ? 0 : i % 2;
    const labels = correct ? [row.distractor, row.answer] : [row.answer, row.distractor];
    if (row.extra) labels.push(row.extra);
    interaction = { kind: "situation-register-choice", options: labels.map((label, j) => ({ id: ids[j], label, register: "neutral" })) };
    accepted = { kind: interaction.kind, optionId: ids[correct] };
    rejected = { kind: interaction.kind, optionId: ids[1 - correct] };
    if (row.extra) extra = { kind: interaction.kind, optionId: ids[2] };
  } else if (type === "word-form-meaning.v1") {
    const formId = step + "-form", ids = [step + "-meaning-1", step + "-meaning-2"], correct = i % 2;
    const labels = correct ? [row.distractor, row.meaning] : [row.meaning, row.distractor];
    interaction = { kind: "word-form-meaning", forms: [{ id: formId, text: row.form }],
      meanings: ids.map((id, j) => ({ id, text: labels[j] })) };
    accepted = { kind: interaction.kind, formId, meaningId: ids[correct] };
    rejected = { kind: interaction.kind, formId, meaningId: ids[1 - correct] };
  } else if (type === "sentence-ordering.v1") {
    const ids = row.segments.map((_, j) => step + "-item-" + (j + 1));
    const order = [1, 0, ...ids.slice(2).map((_, j) => j + 2)];
    interaction = { kind: "sentence-ordering", items: order.map(j => ({ id: ids[j], text: row.segments[j] })) };
    accepted = { kind: interaction.kind, orderedItemIds: ids };
    rejected = { kind: interaction.kind, orderedItemIds: row.rejectOrder.map(j => ids[j]) };
  } else {
    const left = [step + "-context-1", step + "-context-2"], right = [step + "-expression-1", step + "-expression-2"];
    interaction = { kind: "context-expression-matching", leftItems: left.map((id, j) => ({ id, text: row.left[j] })),
      rightItems: right.map((id, j) => ({ id, text: row.right[j] })) };
    accepted = { kind: interaction.kind, pairs: left.map((leftItemId, j) => ({ leftItemId, rightItemId: right[1-j] })) };
    rejected = { kind: interaction.kind, pairs: left.map((leftItemId, j) => ({ leftItemId, rightItemId: right[j] })) };
  }
  const variants = [], feedbackMessages = [];
  const variant = (name, response, decision, reason) => {
    const id = step + "-answer-" + name, feedbackRefId = step + "-feedback-" + name;
    variants.push({ id, response, decision, rationale: reason + " Pertimbangan sementara; penggunaan bahasa belum disemak.",
      feedbackRefId, editorialReviewIds: [editorial("answerVariant", id)] });
    feedbackMessages.push({ id: feedbackRefId, locale: "ms-MY", text: reason });
  };
  variant("accept", accepted, "accept", row.acceptReason);
  variant("reject", rejected, "reject", row.rejectReason);
  if (extra) variant("extra", extra, "reject", row.extraReason);
  editorial("step", step);
  const item = { id: step, sequence, targetId: target.id, prompt: row.question, interaction, answerVariants: variants,
    hints: [{ id: step + "-hint-1", level: 1, locale: "ms-MY", text: row.hint1 },
      { id: step + "-hint-2", level: 2, locale: "ms-MY", text: row.hint2 }], feedbackMessages };
  if (!puzzles[day]) puzzles.push({ id: a.puzzleId, editionId: edition, templateRef: { id: type, version: 1 },
    authoringLocale: "ms-MY", learningLocale: "ms-MY", prompt: scene[day], stepIds: [], targetIds: [], steps: [] });
  puzzles[day].stepIds.push(step); puzzles[day].targetIds.push(target.id); puzzles[day].steps.push(item);
  const reviewId = "review-" + edition.slice(-2) + "-" + String(sequence).padStart(2, "0");
  reviewPrompts.push({ id: reviewId, targetId: target.id, transferContext: row.transfer, answerModel: row.model,
    introducedByEditionId: edition, editorialReviewIds: [editorial("reviewPrompt", reviewId)] });
  link("step", step, i); link("reviewPrompt", reviewId, i);
  if (row.contrast) {
    const contrast = copy.steps.findIndex(s => s.form === row.contrast);
    if (contrast < 0) throw Error("Missing contrast " + row.contrast);
    link("step", step, contrast, "-contrast");
  }
}
for (const [day, draft] of copy.sparks.entries()) {
  const edition = allocation[day*5].editionId, id = "spark-" + edition.slice(-2);
  const body = draft.body.normalize("NFC"), checksum = sha(body), refs = [], evs = [];
  if (countWords(body) < 180 || countWords(body) > 250) throw Error("Spark word count " + id);
  for (let j = 0; j < 5; j++) {
    const i = day*5+j, form = copy.steps[i].form, { target } = sourceFor(i);
    const escaped = form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = new RegExp("(?<![\\p{L}\\p{M}])" + escaped + "(?![\\p{L}\\p{M}])", "iu").exec(body);
    if (!match) throw Error("Missing highlight " + form);
    const start = [...body.slice(0, match.index)].length, end = start + [...match[0]].length;
    const hid = id + "-highlight-" + target.id.replace(/^lex-bm-/, "");
    highlightRefs.push({ id: hid, sparkId: id, targetId: target.id, locale: "ms-MY", startOffset: start,
      endOffset: end, bodyChecksum: checksum });
    refs.push(hid); evs.push(link("spark", id, i, "-" + (j+1)));
  }
  sparks.push({ id, editionId: edition, title: draft.title, body, highlightRefIds: refs,
    evidenceLinkIds: evs, editorialReviewIds: [editorial("spark", id)] });
}
const output = { puzzleInstances: puzzles, reviewPrompts, sparks, highlightRefs, editorialReviews };
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(read("content/schema/content.schema.v1.2.0.json"), "pack");
for (const [collection, definition] of Object.entries({ puzzleInstances: "puzzle", reviewPrompts: "reviewPrompt",
  sparks: "spark", highlightRefs: "highlightRef", editorialReviews: "editorialReview", evidenceLinks: "evidenceLink" })) {
  const validate = ajv.compile({ $ref: "pack#/$defs/" + definition });
  for (const item of output[collection] ?? evidenceLinks) if (!validate(item)) throw Error(collection + JSON.stringify(validate.errors));
}
const all = [...Object.values(output).flat(), ...puzzles.flatMap(p => p.steps), ...evidenceLinks];
if (new Set(all.map(x => x.id)).size !== all.length) throw Error("Duplicate IDs");
for (const p of puzzles) for (const step of p.steps) {
  const identities = step.answerVariants.map(v => typedResponseIdentity(v.response));
  if (identities.some(x => !x) || new Set(identities).size !== identities.length) throw Error("Typed identity " + step.id);
  for (const v of step.answerVariants) if (!step.feedbackMessages.some(f => f.id === v.feedbackRefId)
    || v.response.kind !== step.interaction.kind) throw Error("Feedback " + step.id);
}
const authoredIds = [...puzzles.flatMap(p => p.steps.flatMap(s => [s.id, ...s.answerVariants.map(v => v.id)])),
  ...reviewPrompts.map(p => p.id), ...sparks.map(s => s.id)];
write("content/drafts/cnt-07-puzzles-sparks.json", output);
write("artifacts/CNT-07/provenance-overlay.json", { evidenceLinks });
write("artifacts/CNT-07/rationales.json", {
  scope: "Provisional internal rationales. Lexical sources do not verify naturalness or regional usage.",
  transfers: reviewPrompts.map((p, i) => ({ id: p.id, targetId: p.targetId, rationale: transferRationales[i],
    evidenceLinkId: "cnt07-evidence-" + p.id, decision: "provisional" })),
  sparks: sparks.map(s => ({ id: s.id, rationale: "The narrative supplies a reading context for the five allocated targets.",
    highlightRefIds: s.highlightRefIds, evidenceLinkIds: s.evidenceLinkIds, decision: "provisional" }))
});
write("artifacts/CNT-07/authorship.json", { actorId: "/root/content_ops02", roleId: "content-author",
  runId: "not-exposed-by-runtime", origin: "Original provisional agent-authored text; lexical evidence pinned to CNT-06.",
  rightsStatus: "pending", permittedUses: ["internal draft evaluation"], editorialDecision: "not-reviewed",
  limits: "No qualified Malay approval, legal clearance or public release is asserted.", items: authoredIds.map(id => ({ id, rightsStatus: "pending" })) });
console.log("Validated", puzzles.length, "puzzles,", reviewPrompts.length, "transfers,", sparks.length, "Sparks and", evidenceLinks.length, "evidence links");
