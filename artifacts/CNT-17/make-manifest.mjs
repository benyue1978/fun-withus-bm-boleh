import { readFileSync, writeFileSync, existsSync, realpathSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import process from "node:process";
import console from "node:console";
const sha = p => createHash("sha256").update(readFileSync(p)).digest("hex");
const file = "artifacts/CNT-17/author-manifest.json";
let history = false;
try {
  const root = execFileSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  history = realpathSync(root) === realpathSync(process.cwd());
} catch { /* source archive */ }
if (process.argv.includes("--check")) {
  const m = JSON.parse(readFileSync(file, "utf8"));
  for (const d of [...m.dependencies, ...m.outputs]) if (sha(d.path) !== d.sha256) throw Error("Hash mismatch " + d.path);
  if (history) for (const d of m.dependencies) {
    const b = execFileSync("git", ["show", d.revision + ":" + d.path], { maxBuffer: 32 * 1024 * 1024 });
    if (createHash("sha256").update(b).digest("hex") !== d.sha256) throw Error("Revision mismatch " + d.path);
  }
  console.log(history ? "Verified hashes and Git revisions" : "Verified archive hashes");
  process.exit(0);
}
const refs = JSON.parse(readFileSync("artifacts/CNT-17/source-references.json", "utf8"));
const paths = [...new Set([
  "content/schema/content.schema.v1.2.0.json", "content/schema/learner-projection.v1.2.0.schema.json",
  "content/schema/evaluation-manifest.v1.2.0.schema.json", "content/schema/fixtures/v1.2.0/valid-complete-pack.json",
  "content/templates/puzzle-template-contracts.v1.0.0.json", "src/domain/response-evaluator.ts",
  "scripts/evaluation-manifest.mjs", "scripts/learner-projection.mjs", "scripts/canonical-content.mjs",
  "tools/content-audit/audit.mjs", "skills/bm-boleh-content-author/SKILL.md",
  "skills/bm-boleh-content-review/SKILL.md", "skills/bm-boleh-content-operations/SKILL.md",
  "docs/content/workflow-runbook.md", "artifacts/CONTENT-OPS-04/runner-contract.json",
  "content/drafts/cnt-16-capstones.json", "artifacts/CNT-16/author-manifest.json",
  "artifacts/CNT-16/review.json", "artifacts/CNT-16/source-references.json", "artifacts/CNT-16/verify-sources.py",
  "artifacts/CNT-16/verify.mjs", "content/overrides/cnt-19-template-balance.json", "artifacts/CNT-19/apply.mjs",
  ...refs.flatMap(r => [r.graphPath, r.pinPath])
])];
const old = !history && existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : null;
const dependencies = paths.map(path => {
  const pin = old?.dependencies.find(d => d.path === path);
  if (!history && (!pin || pin.sha256 !== sha(path))) throw Error("Cannot establish archive pin " + path);
  const revision = history ? execFileSync("git", ["log", "-1", "--format=%H", "--", path], { encoding: "utf8" }).trim() : pin.revision;
  if (!revision) throw Error("Missing revision " + path);
  return { path, sha256: sha(path), revision };
});
const outputs = ["content/drafts/cnt-17-sparks.json", ...[
  "copy.json", "source-references.json", "authorship.json", "graph-report.json", "verification.json",
  "build.mjs", "verify.mjs", "verify-sources.py", "word-count.mjs", "make-manifest.mjs"
].map(p => "artifacts/CNT-17/" + p)];
const reviewed = existsSync("artifacts/CNT-17/review.json");
if (reviewed) outputs.push("artifacts/CNT-17/review.json", "artifacts/CNT-17/verify-review-record.mjs");
const manifest = {
  sourceIssue: "https://github.com/benyue1978/fun-withus-bm-boleh/issues/152",
  intakeRevision: "ba2e4a622c82c051ea251531cb20a377c36bf2cd",
  acceptedMergeRevisions: { "CNT-16": "ba2e4a622c82c051ea251531cb20a377c36bf2cd",
    "CNT-19": "fa97d74b75e5c91027405f954f9418349ea1e07b" },
  actorId: "/root/design_merge", roleId: "content-author", runId: "not-exposed-by-runtime",
  scope: "Two capstone Sparks for editions 29–30", schemaVersion: "1.2.0",
  status: reviewed ? "agent-reviewed" : "agent-review-pending", candidateStatus: "blocked",
  qualifiedMalayEditor: false, learnerValidation: false,
  counts: { sparks: 2, highlights: 10, sourceRecords: 10, typedRoutes: 20, newTargets: 0, newFirstTransferPrompts: 0 },
  wordCountPolicy: "unicode-word-token-v1", dependencies, outputs: outputs.map(path => ({ path, sha256: sha(path) })),
  blockers: ["CNT17-R1 clothing-fit wording deferred to qualified editor", "Original narrative rights, context and register unreviewed",
    "Qualified Malay review, rights reconciliation and real learner validation remain separate gates"],
  verification: ["node artifacts/CNT-17/build.mjs", "python3 artifacts/CNT-17/verify-sources.py",
    "node --experimental-strip-types artifacts/CNT-17/verify.mjs --write", "node artifacts/CNT-17/make-manifest.mjs",
    "node artifacts/CNT-17/make-manifest.mjs --check", "node artifacts/CNT-17/verify-review-record.mjs", "shasum -a 256 -c artifacts/CNT-17/SHA256SUMS"],
  limits: "The synthetic evaluator shell does not establish full-pack eligibility. Lexical sources support only named senses."
};
writeFileSync(file, JSON.stringify(manifest, null, 2) + "\n");
