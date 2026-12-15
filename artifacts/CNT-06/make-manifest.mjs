import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const sha = path => createHash("sha256").update(readFileSync(path)).digest("hex");
if (process.argv.includes("--check")) {
  const manifest = JSON.parse(readFileSync("artifacts/CNT-06/author-manifest.json", "utf8"));
  for (const item of [...manifest.dependencies, ...manifest.outputs]) {
    if (sha(item.path) !== item.sha256) throw Error("Manifest hash mismatch: " + item.path);
  }
  for (const item of manifest.dependencies) {
    const bytes = execFileSync("git", ["show", item.revision + ":" + item.path]);
    if (createHash("sha256").update(bytes).digest("hex") !== item.sha256) throw Error("Manifest revision mismatch: " + item.path);
  }
  console.log("Verified manifest dependency revisions and output hashes");
  process.exit(0);
}
const paths = [
  "content/schema/content.schema.v1.2.0.json", "content/schema/learner-projection.v1.2.0.schema.json",
  "content/schema/evaluation-manifest.v1.2.0.schema.json", "content/templates/puzzle-template-contracts.v1.0.0.json",
  "skills/bm-boleh-content-author/SKILL.md", "skills/bm-boleh-content-review/SKILL.md",
  "skills/bm-boleh-content-operations/SKILL.md", "docs/content/workflow-runbook.md",
  "artifacts/CONTENT-OPS-04/runner-contract.json", "artifacts/DES-02/day-08-fixture.v1.0.0.json",
  "artifacts/DES-02/README.md", "content/drafts/cnt-01-target-graph.json",
  "artifacts/CNT-01/allocation.json", "content/drafts/cnt-04-target-graph.json",
  "artifacts/CNT-04/allocation.json", "artifacts/CNT-04/review.json"
];
const dependencies = paths.map(path => {
  const revision = execFileSync("git", ["log", "-1", "--format=%H", "--", path], { encoding: "utf8" }).trim();
  if (!revision) throw Error("Unpinned dependency " + path);
  return { path, sha256: sha(path), revision };
});
const outputs = [
  "content/drafts/cnt-06-target-graph.json", "artifacts/CNT-06/allocation.json",
  "artifacts/CNT-06/graph-report.json", "artifacts/CNT-06/copy.json", "artifacts/CNT-06/source-pins.json",
  "artifacts/CNT-06/source-verification.json", "artifacts/CNT-06/build.mjs",
  "artifacts/CNT-06/verify-sources.py", "artifacts/CNT-06/make-manifest.mjs", "artifacts/CNT-06/review.json"
].map(path => ({ path, sha256: sha(path) }));
const manifest = {
  sourceIssue: "https://github.com/benyue1978/fun-withus-bm-boleh/issues/140",
  intakeRevision: "b2247033673a8022a6c985692e1c34f0f82736b3",
  acceptedMergeRevisions: { "CNT-04": "b2247033673a8022a6c985692e1c34f0f82736b3" },
  actorId: "/root/eng04_finish", roleId: "content-author", runId: "not-exposed-by-runtime",
  scope: "Arc 2 editions 08–14 target graph only", schemaVersion: "1.2.0",
  status: "agent-reviewed", candidateStatus: "blocked", qualifiedMalayEditor: false, learnerValidation: false,
  counts: { newTargets: 35, originalExamples: 70, evidenceLinks: 105, sourceRecords: 35,
    wikidataSenses: 34, historicalScans: 1, arc1TargetsChecked: 35, editions: 7, targetsPerEdition: 5 },
  rights: {
    wikidata: "CC0 structured Lexeme facts only",
    historicalScan: "John Crawfurd, A Grammar and Dictionary of the Malay Language, vol. II (1852), printed p. 200, PDF p. 416. Original work term expired under Malaysia Copyright Act s17(1), author died 1868. Commons identifies life-plus-100-or-shorter public domain. Scoped to lexical reference for internal learner projection; no scan or transcription distributed. Public release requires separate review.",
    designFixture: "DES-02 PRPM rights unknown and pragmatic claims unverified. No PRPM text copied."
  },
  blockers: ["CNT06-R3 modern takeaway pragmatics remain unverified", "Context, register and region unverified",
    "Historical source scope and public-release rights require separate review",
    "Historical PRPM rights remain unknown", "CNT-07 puzzle, transfer and Spark content and full-pack validation remain outstanding",
    "Qualified Malay-editor review, rights clearance and real learner validation remain separate gates"],
  dependencies, outputs,
  verification: ["node artifacts/CNT-06/build.mjs", "python3 artifacts/CNT-06/verify-sources.py",
    "node artifacts/CNT-06/make-manifest.mjs", "node artifacts/CNT-06/make-manifest.mjs --check", "shasum -a 256 -c artifacts/CNT-06/SHA256SUMS"],
  limits: "Fragment schema and lexical-source checks do not establish naturalness, legal clearance for other assets, or release eligibility."
};
writeFileSync("artifacts/CNT-06/author-manifest.json", JSON.stringify(manifest, null, 2) + "\n");
