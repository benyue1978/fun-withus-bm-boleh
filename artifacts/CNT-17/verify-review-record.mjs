import assert from "node:assert/strict";
import console from "node:console";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import Ajv2020 from "ajv/dist/2020.js";
const read = p => JSON.parse(readFileSync(p, "utf8"));
const sha = p => createHash("sha256").update(readFileSync(p)).digest("hex");
const review = read("artifacts/CNT-17/review.json");
const manifest = read("artifacts/CNT-17/author-manifest.json");
const validate = new Ajv2020({ strict: false }).compile(read("content/reviews/review-report.schema.json"));
assert(validate(review), JSON.stringify(validate.errors));
assert.equal(review.content.sha256, sha(review.content.path));
assert.equal(review.author.actorId, manifest.actorId);
assert.notEqual(review.author.actorId, review.reviewer.actorId);
assert.equal(review.verdict, "pass");
assert.deepEqual(review.dependencies, manifest.dependencies);
for (const p of [review.schema, review.authorSkill, review.reviewerSkill]) assert.equal(sha(p.path), p.sha256);
assert(review.findings.some(f => f.id === "CNT17-R1" && f.severity === "S3" && f.disposition === "deferred" && f.recheck.result === "pending"));
for (const f of review.findings) {
  assert.equal(f.recheck.contentSha256, review.content.sha256);
  if (f.severity === "S1" || f.severity === "S2") {
    assert.equal(f.disposition, "fixed");
    assert.equal(f.recheck.result, "verified");
    assert.notEqual(f.recheck.actorId, review.author.actorId);
  }
}
console.log("Independent review schema, identity, findings and content hashes verified");
