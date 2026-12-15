import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const sha = path => createHash("sha256").update(readFileSync(path)).digest("hex");
const file = "artifacts/CNT-11/author-manifest.json";
if (process.argv.includes("--check")) {
  const manifest = JSON.parse(readFileSync(file, "utf8"));
  for (const item of [...manifest.dependencies, ...manifest.outputs])
    if (sha(item.path) !== item.sha256) throw Error("Hash mismatch " + item.path);
  for (const item of manifest.dependencies) {
    const bytes = execFileSync("git", ["show", item.revision + ":" + item.path], { maxBuffer: 32 * 1024 * 1024 });
    if (createHash("sha256").update(bytes).digest("hex") !== item.sha256) throw Error("Revision mismatch " + item.path);
  }
  console.log("Verified manifest dependency revisions and outputs");
  process.exit(0);
}
const paths = [
  "content/schema/content.schema.v1.2.0.json", "content/schema/learner-projection.v1.2.0.schema.json",
  "content/schema/evaluation-manifest.v1.2.0.schema.json", "content/schema/fixtures/v1.2.0/valid-complete-pack.json",
  "content/templates/puzzle-template-contracts.v1.0.0.json", "src/domain/response-evaluator.ts",
  "scripts/evaluation-manifest.mjs", "scripts/learner-projection.mjs", "scripts/canonical-content.mjs",
  "tools/content-audit/audit.mjs", "skills/bm-boleh-content-author/SKILL.md",
  "skills/bm-boleh-content-review/SKILL.md", "skills/bm-boleh-content-operations/SKILL.md",
  "docs/content/workflow-runbook.md", "artifacts/CONTENT-OPS-04/runner-contract.json",
  "content/drafts/cnt-10-arc3.json",
  ...["allocation.json", "author-manifest.json", "review.json", "source-pins.json", "source-verification.json",
    "verify-sources.py", "verify.mjs"].map(p => "artifacts/CNT-10/" + p)
];
const dependencies = paths.map(path => {
  const revision = execFileSync("git", ["log", "-1", "--format=%H", "--", path], { encoding: "utf8" }).trim();
  if (!revision) throw Error("Unpinned dependency " + path);
  return { path, sha256: sha(path), revision };
});
const outputPaths = ["content/drafts/cnt-11-sparks.json",
  ...["copy.json", "source-pins.json", "source-verification.json", "provenance-overlay.json", "authorship.json",
    "graph-report.json", "verification.json", "build.mjs", "verify.mjs", "verify-sources.py",
    "word-count.mjs", "make-manifest.mjs", "review.json", "verify-review-record.mjs"].map(p => "artifacts/CNT-11/" + p)];
const outputs = outputPaths.map(path => ({ path, sha256: sha(path) }));
const manifest = {
  sourceIssue: "https://github.com/benyue1978/fun-withus-bm-boleh/issues/146",
  intakeRevision: "9906dde0e31459a348e27d3c1d7bd59a34a650d9",
  acceptedMergeRevisions: { "CNT-10": "9906dde0e31459a348e27d3c1d7bd59a34a650d9" },
  actorId: "/root/design_merge", roleId: "content-author", runId: "not-exposed-by-runtime",
  scope: "Four Arc 3 Sparks for editions 18–21", schemaVersion: "1.2.0",
  status: "agent-reviewed", candidateStatus: "blocked", qualifiedMalayEditor: false, learnerValidation: false,
  counts: { sparks: 4, highlights: 20, sourceRecords: 20, typedRoutes: 40 },
  wordCountPolicy: "unicode-word-token-v1", dependencies, outputs,
  blockers: ["CNT11-R2 contextual language review deferred", "Original narrative rights, context and register unreviewed",
    "Qualified Malay-editor review, rights reconciliation and real learner validation remain separate gates"],
  verification: ["node artifacts/CNT-11/build.mjs", "python3 artifacts/CNT-11/verify-sources.py",
    "node --experimental-strip-types artifacts/CNT-11/verify.mjs --write",
    "node artifacts/CNT-11/make-manifest.mjs", "node artifacts/CNT-11/make-manifest.mjs --check",
    "node artifacts/CNT-11/verify-review-record.mjs",
    "node artifacts/CNT-11/verify-review-record.mjs",
    "shasum -a 256 -c artifacts/CNT-11/SHA256SUMS"],
  limits: "The synthetic pack audit is structural only. Lexical sources do not verify narrative naturalness or authorize public release."
};
writeFileSync(file, JSON.stringify(manifest, null, 2) + "\n");
