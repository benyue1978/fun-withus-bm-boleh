import console from "node:console";
import process from "node:process";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { buildEvaluationManifest } from "../../scripts/evaluation-manifest.mjs";
import { projectLearnerPack } from "../../scripts/learner-projection.mjs";
import { bindEvaluationManifest, evaluateResponse, typedResponseIdentity } from "../../src/domain/response-evaluator.ts";
import { countWords } from "./word-count.mjs";

const read = p => JSON.parse(readFileSync(p, "utf8"));
const sha = b => createHash("sha256").update(b).digest("hex");
const path = "content/drafts/cnt-07-puzzles-sparks.json";
const draft = read(path), graph = read("content/drafts/cnt-06-target-graph.json");
const allocation = read("artifacts/CNT-06/allocation.json").current;
const evidence = read("artifacts/CNT-07/provenance-overlay.json").evidenceLinks;
const rationales = read("artifacts/CNT-07/rationales.json");
const authorship = read("artifacts/CNT-07/authorship.json");
assert.equal(draft.puzzleInstances.length, 7);
assert.equal(draft.reviewPrompts.length, 35);
assert.equal(draft.sparks.length, 7);
assert.equal(draft.highlightRefs.length, 35);
assert.equal(rationales.transfers.length, 35);
assert.equal(authorship.rightsStatus, "pending");
assert.equal(authorship.editorialDecision, "not-reviewed");
assert.equal(new Set(authorship.items.map(x => x.id)).size, authorship.items.length);
for (const [i, a] of allocation.entries()) {
  const puzzle = draft.puzzleInstances[Math.floor(i/5)], step = puzzle.steps[i%5];
  const prompt = draft.reviewPrompts[i], target = graph.targets.find(t => t.id === a.targetId);
  assert(target && step.id === a.firstStepId && step.targetId === target.id && puzzle.id === a.puzzleId);
  assert.equal(prompt.targetId, target.id);
  assert.equal(prompt.introducedByEditionId, a.editionId);
  assert.equal(rationales.transfers[i].id, prompt.id);
  assert(prompt.answerModel.toLowerCase().includes(target.forms[0].toLowerCase()));
  assert.deepEqual(step.hints.map(h => h.level), [1, 2]);
  assert(step.hints.every(h => h.locale === "ms-MY"));
  assert(evidence.some(e => e.subjectId === step.id && graph.sources.some(s => s.id === e.sourceId)));
  assert(evidence.some(e => e.subjectId === prompt.id && graph.sources.some(s => s.id === e.sourceId)));
}
// CNT07-R1 checks the revised transfer models against the original ordering answers.
const transferRegression = [
  ["review-10-01", "Tolong hidangkan ayam yang sudah masak dahulu.", "Ayam itu sudah masak"],
  ["review-10-02", "Pilih ikan ini kerana masih segar.", "Ikan itu segar"],
  ["review-10-05", "Tolong simpan sup yang tinggal di dalam peti sejuk.", "Sup itu ada di atas meja"],
  ["review-14-03", "Saya mahu makan sekarang kerana lapar.", "Saya masih lapar"]
];
for (const [id, model, original] of transferRegression) {
  const prompt = draft.reviewPrompts.find(p => p.id === id);
  assert(prompt && prompt.answerModel === model && prompt.answerModel !== original);
}
const counts = [];
for (const spark of draft.sparks) {
  assert.equal(spark.body, spark.body.normalize("NFC"));
  const count = countWords(spark.body);
  assert(count >= 180 && count <= 250);
  counts.push({ id: spark.id, count });
  for (const id of spark.highlightRefIds) {
    const h = draft.highlightRefs.find(x => x.id === id), target = graph.targets.find(x => x.id === h.targetId);
    assert(target && h.sparkId === spark.id && h.bodyChecksum === sha(spark.body));
    assert.equal([...spark.body].slice(h.startOffset, h.endOffset).join("").toLowerCase(), target.forms[0].toLowerCase());
  }
  for (const id of spark.evidenceLinkIds) assert(evidence.some(e => e.id === id && e.subjectId === spark.id));
}
// The surrounding fixture is synthetic and is not a release pack.
const pack = read("content/schema/fixtures/v1.2.0/valid-complete-pack.json").pack;
const old = pack.puzzleInstances.slice(7, 14);
pack.puzzleInstances.splice(7, 7, ...draft.puzzleInstances);
for (let i = 0; i < old.length; i++) {
  const version = pack.contentVersions.find(v => v.entityType === "puzzle" && v.entityId === old[i].id);
  assert(version);
  version.entityId = draft.puzzleInstances[i].id;
}
const manifest = buildEvaluationManifest(pack);
pack.contentVersions.find(v => v.entityType === "pack" && v.entityId === pack.packId).checksum = manifest.contentRef.checksum;
const projection = projectLearnerPack(pack), bound = bindEvaluationManifest(manifest, projection);
assert(bound, "Synthetic evaluator binding");
let routes = 0;
for (const puzzle of draft.puzzleInstances) for (const step of puzzle.steps) {
  const seen = new Set();
  for (const variant of step.answerVariants) {
    const identity = typedResponseIdentity(variant.response);
    assert(identity && !seen.has(identity)); seen.add(identity);
    assert.deepEqual(evaluateResponse(bound, { contentRef: manifest.contentRef, puzzleId: puzzle.id,
      stepId: step.id, templateRef: puzzle.templateRef, response: variant.response }),
    { outcome: variant.decision === "accept" ? "accepted" : "rejected", feedbackRefId: variant.feedbackRefId });
    routes++;
  }
}
const fixture = read("artifacts/DES-02/day-08-fixture.v1.0.0.json");
assert.equal(draft.puzzleInstances[0].id, fixture.puzzle.id);
assert.equal(draft.puzzleInstances[0].steps[0].id, fixture.puzzle.step.id);
assert.equal(draft.puzzleInstances[0].steps[0].targetId, fixture.target.id);
assert.equal(draft.sparks[0].id, fixture.spark.id);
assert.equal(draft.highlightRefs[0].id, fixture.spark.highlights[0].id);
assert.equal(draft.reviewPrompts[0].id, fixture.reviewPrompt.id);
const result = { result: "pass", puzzles: 7, steps: 35, transfers: 35, sparks: counts, highlights: 35,
  transferRegression: transferRegression.map(([id]) => id), typedRoutes: routes, evidenceLinks: evidence.length, authoredItems: authorship.items.length, draftSha256: sha(readFileSync(path)),
  scope: "Fragment schema, graph, Day 08 identity, NFC highlights, word counts and typed evaluator in a synthetic fixture. Full-pack and language validation remain separate." };
if (process.argv.includes("--write")) writeFileSync("artifacts/CNT-07/verification.json", JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result));
