import assert from "node:assert/strict";
import process from "node:process";
import console from "node:console";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import Ajv2020 from "ajv/dist/2020.js";
import { projectLearnerPack } from "../../scripts/learner-projection.mjs";
import { auditContentPack } from "../../tools/content-audit/audit.mjs";

const args = process.argv.slice(2);
const arg = key => { const i = args.indexOf(key); return i < 0 ? undefined : args[i + 1]; };
const read = p => JSON.parse(readFileSync(p, "utf8"));
const sha = b => createHash("sha256").update(b).digest("hex");
const fixturePath = "content/schema/fixtures/v1.2.0/valid-complete-pack.json";
const pack = read(fixturePath).pack;
const projection = projectLearnerPack(pack);
const ajv = new Ajv2020({ strict: false, validateFormats: false });
const validatePack = ajv.compile(read("content/schema/content.schema.v1.2.0.json"));
const validateProjection = ajv.compile(read("content/schema/learner-projection.v1.2.0.schema.json"));
assert.equal(validatePack(pack), true, JSON.stringify(validatePack.errors));
assert.equal(validateProjection(projection), true, JSON.stringify(validateProjection.errors));
const report = auditContentPack({pack});
assert.equal(report.structuralStatus, "pass");
assert.equal(report.candidateStatus, "blocked");
const workflow = /agent-review-pending|agent-reviewed|release-eligible|not-reviewed|["'](?:draft|released)["']|reviewerQualification|editorialReviewIds|answerVariants|responseRoutes|actorId|reviewReport|QA03-INTERNAL-ACTOR|\/root\//i;
assert.doesNotMatch(JSON.stringify(projection), workflow);

// Reject unknown fields at both boundaries. A nested interaction is copied as
// typed data, so the source schema must be validated before projection.
const poisoned = globalThis.structuredClone(pack);
poisoned.actorId = "QA03-INTERNAL-ACTOR";
poisoned.puzzleInstances[0].steps[0].interaction.actorId = "QA03-INTERNAL-ACTOR";
assert.equal(validatePack(poisoned), false);
const poisonedProjection = globalThis.structuredClone(projection);
poisonedProjection.puzzles[0].steps[0].actorId = "QA03-INTERNAL-ACTOR";
assert.equal(validateProjection(poisonedProjection), false);
const topLevelPoison = { ...pack, actorId: "QA03-INTERNAL-ACTOR" };
assert.doesNotMatch(JSON.stringify(projectLearnerPack(topLevelPoison)), workflow);

const dist = arg("--dist");
const assets = [];
let bundleProjection = null;
if (dist) {
  // The evaluator deliberately contains responseRoutes. Check client assets
  // for workflow-only fields and values, and inspect the projection separately.
  const forbiddenBundle = /agent-review-pending|agent-reviewed|release-eligible|not-reviewed|["'](?:draft|released)["']|reviewerQualification|editorialReviewIds|answerVariants|actorId|reviewReport|QA03-INTERNAL-ACTOR|\/root\//i;
  function visit(dir, prefix = "") {
    for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a,b) => a.name.localeCompare(b.name))) {
      const file = path.join(dir, entry.name), relative = path.posix.join(prefix, entry.name);
      if (entry.isDirectory()) { visit(file, relative); continue; }
      if (!entry.isFile()) continue;
      const bytes = readFileSync(file);
      if (/\.(?:js|json|html|css|map|txt|webmanifest)$/i.test(relative))
        assert.doesNotMatch(bytes.toString("utf8"), forbiddenBundle, "Workflow marker in " + relative);
      assets.push({ path: relative, sha256: sha(bytes) });
    }
  }
  visit(dist);
  assert(assets.some(a => a.path.endsWith(".js")), "No client JS found");
  const offline = read(path.join(dist, "offline-manifest.json"));
  for (const entry of offline.files) {
    const found = assets.find(a => a.path === entry.path);
    assert(found && found.sha256 === entry.sha256, "Offline asset hash mismatch: " + entry.path);
  }
  if (offline.packFormat === "learner-projection") {
    const bytes = readFileSync(path.join(dist, offline.packPath));
    const actual = JSON.parse(bytes);
    assert.equal(validateProjection(actual), true, JSON.stringify(validateProjection.errors));
    assert.doesNotMatch(bytes.toString("utf8"), workflow);
    assert.equal(path.basename(offline.packPath), "projection-" + sha(bytes) + ".json");
    const evaluatorAsset = assets.find(a => /^content\/learner\/evaluator-[a-f0-9]{64}\.json$/.test(a.path));
    assert(evaluatorAsset, "Missing evaluator asset");
    const evaluatorBytes = readFileSync(path.join(dist, evaluatorAsset.path));
    const evaluator = JSON.parse(evaluatorBytes);
    const validateEvaluator = ajv.compile(read("content/schema/evaluation-manifest.v1.2.0.schema.json"));
    assert.equal(validateEvaluator(evaluator), true, JSON.stringify(validateEvaluator.errors));
    assert.equal(path.basename(evaluatorAsset.path), "evaluator-" + sha(evaluatorBytes) + ".json");
    assert.equal(evaluator.contentRef.checksum, actual.contentVersionRef.checksum);
    assert.equal(evaluator.contentRef.packId, actual.packId);
    assert.equal(assets.some(a => a.path.includes("offline-example-v1") || a.path.includes("smoke-pack")), false);
    bundleProjection = { path: offline.packPath, sha256: sha(bytes), evaluatorSha256: sha(evaluatorBytes),
      schemaVersion: actual.schemaVersion, matchingContentRef: true };
  }
}
const result = {
  result: "pass", sourceRevision: arg("--revision") ?? "working-tree",
  fixture: { path: fixturePath, sha256: sha(readFileSync(fixturePath)) },
  projectionSha256: sha(JSON.stringify(projection)),
  positive: "Source and generated projection pass v1.2 schemas; structural audit passes with candidate blocked.",
  negative: "Unknown source and projection actor fields rejected; top-level source metadata omitted by projection.",
  bundle: dist ? { label: arg("--label") ?? "production", projection: bundleProjection, assets } : null,
  limits: "Static marker and schema checks do not prove arbitrary data is safe. Evaluator routes are shipped as designed; they must stay out of learner DOM."
};
const output = JSON.stringify(result, null, 2) + "\n";
if (arg("--write")) writeFileSync(arg("--write"), output);
console.log("QA-03 leakage checks passed", assets.length ? "with " + assets.length + " bundle assets" : "for generated projection");
