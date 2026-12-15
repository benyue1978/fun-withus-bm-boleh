import console from "node:console";
import process from "node:process";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const sha = path => createHash("sha256").update(readFileSync(path)).digest("hex");
const dependencyPaths = [
  "content/reviews/review-report.schema.json", "content/schema/content.schema.v1.2.0.json", "content/schema/learner-projection.v1.2.0.schema.json",
  "content/schema/evaluation-manifest.v1.2.0.schema.json", "content/templates/puzzle-template-contracts.v1.0.0.json",
  "src/domain/response-evaluator.ts", "src/domain/puzzle-attempt.ts", "scripts/evaluation-manifest.mjs",
  "scripts/learner-projection.mjs", "skills/bm-boleh-content-author/SKILL.md",
  "skills/bm-boleh-content-review/SKILL.md", "skills/bm-boleh-content-operations/SKILL.md",
  "docs/content/workflow-runbook.md", "artifacts/CONTENT-OPS-04/runner-contract.json",
  "content/drafts/cnt-06-target-graph.json", "artifacts/CNT-06/allocation.json",
  "artifacts/CNT-06/source-pins.json", "artifacts/CNT-06/source-verification.json",
  "artifacts/CNT-06/author-manifest.json", "artifacts/CNT-06/review.json",
  "artifacts/DES-02/day-08-fixture.v1.0.0.json"
];
const dependencies = dependencyPaths.map(path => {
  const revision = execFileSync("git", ["log", "-1", "--format=%H", "--", path], { encoding: "utf8" }).trim();
  if (!revision) throw Error("Missing dependency revision " + path);
  return { path, sha256: sha(path), revision };
});
const outputs = ["content/drafts/cnt-07-puzzles-sparks.json", ...[
  "copy.json", "transfer-rationales.json", "provenance-overlay.json", "rationales.json", "authorship.json",
  "verification.json", "render-verification.json", "build.mjs", "word-count.mjs", "verify.mjs",
  "verify-render.mjs", "verify-review-record.mjs", "review.json", "make-manifest.mjs"
].map(p => "artifacts/CNT-07/" + p)].map(path => ({ path, sha256: sha(path) }));
const verification = JSON.parse(readFileSync("artifacts/CNT-07/verification.json", "utf8"));
const manifest = {
  sourceIssue: "https://github.com/benyue1978/fun-withus-bm-boleh/issues/142",
  intakeRevision: "255ff86bff1a39e97e975d7de44505ee0c84c01c",
  acceptedMergeRevisions: { "CNT-06": "255ff86bff1a39e97e975d7de44505ee0c84c01c" },
  actorId: "/root/content_ops02", roleId: "content-author", runId: "not-exposed-by-runtime",
  scope: "Editions 08–14, seven puzzles, 35 transfer prompts and seven Sparks",
  schemaVersion: "1.2.0", contentVersion: "cnt-07-puzzles-sparks-1.0.0", status: "agent-reviewed", candidateStatus: "blocked",
  qualifiedMalayEditor: false, learnerValidation: false,
  counts: { puzzles: 7, steps: 35, transferPrompts: 35, sparks: 7, hints: 70, typedRoutes: 71,
    highlights: 35, evidenceLinks: 110 },
  sparkWordCounts: verification.sparks.map(s => s.count), wordCountPolicy: "unicode-word-token-v1",
  dependencies, outputs,
  reviewFindings: [{ id: "CNT07-R1", severity: "S2", disposition: "fixed-independently-verified",
    priorDraftSha256: "40452bfb95a710a1235dbf674352c304b909e5993f9288485fe1d0a9b1ac7b69",
    evidence: "Edition 10 reviews 01 and 02 now request serving and recommending. Review 05 requests storage, and edition 14 review 03 explains ordering. Spark 13 punctuation was corrected." }],
  reviewReport: { path: "artifacts/CNT-07/review.json", sha256: sha("artifacts/CNT-07/review.json"), reviewer: "/root/eng04_finish" },
  blockers: ["Scoped independent review passed. Candidate eligibility remains blocked by the separate gates below.",
    "Original wording rights, contextual use, register and Malay suitability remain unverified.",
    "The DES-02 PRPM permission remains unknown. The separate Crawfurd lexical source does not establish modern usage.",
    "Complete-pack assembly and internal release evaluation remain separate.",
    "Qualified Malay-editor review and real learner validation remain public-beta gates."],
  verification: ["node artifacts/CNT-07/build.mjs", "node artifacts/CNT-07/verify.mjs --write",
    "node artifacts/CNT-07/verify-render.mjs --write", "node artifacts/CNT-07/make-manifest.mjs",
    "node artifacts/CNT-07/make-manifest.mjs --check", "node artifacts/CNT-07/verify-review-record.mjs", "shasum -a 256 -c artifacts/CNT-07/SHA256SUMS"],
  limits: "Lexical references establish bounded senses only. No qualified language approval, legal clearance or learner validation is claimed."
};
const serialized = JSON.stringify(manifest, null, 2) + "\n";
const path = "artifacts/CNT-07/author-manifest.json";
if (process.argv.includes("--check")) {
  if (readFileSync(path, "utf8") !== serialized) throw Error("Author manifest differs from current pins or outputs");
  console.log("Author manifest verified", dependencies.length, "dependencies and", outputs.length, "outputs");
} else writeFileSync(path, serialized);
