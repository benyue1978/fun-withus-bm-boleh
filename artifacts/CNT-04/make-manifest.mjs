import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const sha = path => createHash("sha256").update(readFileSync(path)).digest("hex");
const dependencies = [
  "content/schema/content.schema.v1.2.0.json",
  "content/schema/learner-projection.v1.2.0.schema.json",
  "content/schema/evaluation-manifest.v1.2.0.schema.json",
  "content/templates/puzzle-template-contracts.v1.0.0.json",
  "skills/bm-boleh-content-author/SKILL.md",
  "skills/bm-boleh-content-review/SKILL.md",
  "skills/bm-boleh-content-operations/SKILL.md",
  "docs/content/workflow-runbook.md",
  "artifacts/CONTENT-OPS-04/runner-contract.json",
  "content/drafts/cnt-01-target-graph.json",
  "artifacts/CNT-01/allocation.json",
  "content/drafts/cnt-02-sparks.json",
  "artifacts/CNT-02/author-manifest.json",
  "content/drafts/cnt-03-puzzles-transfer.json",
  "artifacts/CNT-03/author-manifest.json",
  "artifacts/CNT-03/source-pins.json"
].map(path => {
  const revision = execFileSync("git", ["log", "-1", "--format=%H", "--", path], { encoding: "utf8" }).trim();
  if (!revision) throw Error("Unpinned dependency " + path);
  return { path, sha256: sha(path), revision };
});
const outputs = [
  "content/drafts/cnt-04-target-graph.json", "artifacts/CNT-04/allocation.json",
  "artifacts/CNT-04/copy.json", "artifacts/CNT-04/source-pins.json",
  "artifacts/CNT-04/source-verification.json", "artifacts/CNT-04/build.mjs",
  "artifacts/CNT-04/verify-sources.py", "artifacts/CNT-04/make-manifest.mjs"
].map(path => ({ path, sha256: sha(path) }));
const manifest = {
  sourceIssue: "https://github.com/benyue1978/fun-withus-bm-boleh/issues/135",
  intakeRevision: "d34b49f602178400be08dfca00a0fd5bb335fcc9",
  acceptedMergeRevisions: {
    "CNT-01": "b8ed880ae24581c0324f94ffbbf796337896f6e7",
    "CNT-02": "3f2d20101c3b22808d301ffa6da330e9ede6cdd8",
    "CNT-03": "d34b49f602178400be08dfca00a0fd5bb335fcc9"
  },
  actorId: "/root/eng04_finish", roleId: "content-author", runId: "not-exposed-by-runtime",
  scope: "Editions 04–07 target graph and cumulative Arc 1 allocation",
  schemaVersion: "1.2.0", status: "agent-review-pending", candidateStatus: "blocked",
  qualifiedMalayEditor: false, learnerValidation: false,
  counts: { newTargets: 20, originalExamples: 40, sourceRecords: 20, lexicalSenses: 20,
    evidenceLinks: 60, cumulativeTargets: 35, editions: 7, targetsPerEdition: 5 },
  blockers: [
    "Independent five-lens graph review and exact-hash recheck remain pending",
    "Context, register, region and Malay suitability are unverified",
    "Historical CNT-01 PRPM source reuse remains unknown",
    "CNT-05 puzzle, transfer and Spark content and complete-pack rights/gate reconciliation remain outstanding",
    "Qualified Malay-editor review, rights clearance and real learner validation remain separate gates"
  ],
  dependencies, outputs,
  verification: ["node artifacts/CNT-04/build.mjs", "python3 artifacts/CNT-04/verify-sources.py",
    "node artifacts/CNT-04/make-manifest.mjs", "shasum -a 256 -c artifacts/CNT-04/SHA256SUMS"],
  limits: "Source rights cover only structured Lexeme facts. Original examples are provisional. Fragment checks do not establish language quality, rights clearance for other assets or release eligibility."
};
writeFileSync("artifacts/CNT-04/author-manifest.json", JSON.stringify(manifest, null, 2) + "\n");
