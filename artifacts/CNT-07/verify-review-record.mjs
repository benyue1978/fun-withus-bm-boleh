import console from "node:console";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import Ajv2020 from "ajv/dist/2020.js";
const read = path => JSON.parse(readFileSync(path, "utf8"));
const sha = path => createHash("sha256").update(readFileSync(path)).digest("hex");
const report = read("artifacts/CNT-07/review.json");
const validate = new Ajv2020({ strict: false, validateFormats: false }).compile(read("content/reviews/review-report.schema.json"));
assert(validate(report), JSON.stringify(validate.errors));
assert.notEqual(report.author.actorId, report.reviewer.actorId);
assert.equal(report.content.sha256, sha(report.content.path));
assert.equal(report.verdict, "pass");
assert.deepEqual(report.lenses.map(l => l.lensId).sort(), [
  "language-source-evidence", "static-graph-answer-integrity", "temporal-release-review-state",
  "learner-journey-transfer-recovery", "process-portable-handoff"
].sort());
for (const finding of report.findings) {
  if (finding.disposition === "fixed") {
    assert.equal(finding.recheck.result, "verified");
    assert.equal(finding.recheck.contentSha256, report.content.sha256);
    assert.notEqual(finding.recheck.actorId, report.author.actorId);
  }
  if (["S1", "S2"].includes(finding.severity)) assert.equal(finding.disposition, "fixed");
}
for (const dependency of report.dependencies) assert.equal(sha(dependency.path), dependency.sha256, dependency.path);
console.log("Independent review record schema, identity, findings and dependency hashes verified");
