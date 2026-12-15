import assert from "node:assert/strict";
import console from "node:console";
import process from "node:process";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { buildEvaluationManifest } from "../../scripts/evaluation-manifest.mjs";
import { projectLearnerPack } from "../../scripts/learner-projection.mjs";
import { canonicalChecksum } from "../../scripts/canonical-content.mjs";
import { bindEvaluationManifest, evaluateResponse } from "../../src/domain/response-evaluator.ts";
import { countWords } from "./word-count.mjs";
const read = p => JSON.parse(readFileSync(p, "utf8"));
const sha = x => createHash("sha256").update(x).digest("hex");
const graph = read("content/drafts/cnt-17-sparks.json");
const refs = read("artifacts/CNT-17/source-references.json");
const capstones = read("content/drafts/cnt-16-capstones.json").puzzleInstances;
const counts = [];
assert.equal(graph.sparks.length, 2);
assert.equal(graph.highlightRefs.length, 10);
for (const [day, spark] of graph.sparks.entries()) {
  assert.equal(spark.editionId, "edition-" + (29 + day));
  assert.equal(spark.body, spark.body.normalize("NFC"));
  const words = countWords(spark.body);
  assert(words >= 180 && words <= 250);
  counts.push({ id: spark.id, words, bodyChecksum: sha(spark.body) });
  assert.equal(spark.highlightRefIds.length, 5);
  assert.equal(spark.evidenceLinkIds.length, 5);
  for (const [i, hid] of spark.highlightRefIds.entries()) {
    const h = graph.highlightRefs.find(x => x.id === hid);
    const ref = refs.find(x => x.highlightId === hid);
    const evidence = graph.evidenceLinks.find(x => x.id === spark.evidenceLinkIds[i]);
    assert(h && ref && evidence);
    assert.equal(h.sparkId, spark.id);
    assert.equal(h.targetId, capstones[day].targetIds[i]);
    assert.equal(h.targetId, ref.targetId);
    assert.equal(h.bodyChecksum, sha(spark.body));
    assert.equal([...spark.body].slice(h.startOffset, h.endOffset).join("").toLowerCase(), ref.pin.lemma.toLowerCase());
    assert.equal(evidence.subjectId, spark.id);
    assert.equal(evidence.sourceId, ref.sourceId);
    assert.equal(evidence.id, ref.evidenceId);
  }
  assert(graph.editorialReviews.some(r => r.subjectId === spark.id && r.decision === "not-reviewed"));
}
// Exercise the accepted typed evaluator with the two real capstone puzzles in a synthetic shell.
const pack = read("content/schema/fixtures/v1.2.0/valid-complete-pack.json").pack;
for (const [day, p] of capstones.entries()) {
  const old = pack.puzzleInstances[28 + day];
  const version = pack.contentVersions.find(v => v.entityType === "puzzle" && v.entityId === old.id);
  version.entityId = p.id; version.checksum = canonicalChecksum(p);
  pack.editions[28 + day].puzzleInstanceId = p.id; pack.puzzleInstances[28 + day] = p;
}
const manifest = buildEvaluationManifest(pack);
pack.contentVersions.find(v => v.entityType === "pack" && v.entityId === pack.packId).checksum = manifest.contentRef.checksum;
const bound = bindEvaluationManifest(manifest, projectLearnerPack(pack));
assert(bound);
let routes = 0;
for (const p of capstones) for (const s of p.steps) for (const v of s.answerVariants) {
  assert.deepEqual(evaluateResponse(bound, { contentRef: manifest.contentRef, puzzleId: p.id, stepId: s.id,
    templateRef: p.templateRef, response: v.response }),
  { outcome: v.decision === "accept" ? "accepted" : "rejected", feedbackRefId: v.feedbackRefId });
  routes++;
}
const result = { result: "pass", draftSha256: sha(readFileSync("content/drafts/cnt-17-sparks.json")),
  sparks: 2, highlights: 10, counts, typedRoutes: routes, newTargets: 0, newFirstTransferPrompts: 0,
  scope: "Actual Spark links and capstone routes checked against accepted graphs. The evaluator uses a synthetic surrounding pack." };
if (process.argv.includes("--write")) writeFileSync("artifacts/CNT-17/verification.json", JSON.stringify(result, null, 2) + "\n");
console.log("Verified 2 Sparks, 10 highlights and", routes, "capstone typed routes");
