import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const sha = path => createHash("sha256").update(readFileSync(path)).digest("hex");
const dependencies = [
 "content/schema/content.schema.v1.2.0.json",
 "content/schema/learner-projection.v1.2.0.schema.json",
 "content/schema/evaluation-manifest.v1.2.0.schema.json",
 "content/templates/puzzle-template-contracts.v1.0.0.json",
 "src/domain/response-evaluator.ts",
 "skills/bm-boleh-content-author/SKILL.md",
 "skills/bm-boleh-content-review/SKILL.md",
 "skills/bm-boleh-content-operations/SKILL.md",
 "docs/content/workflow-runbook.md",
 "artifacts/CONTENT-OPS-04/runner-contract.json",
 "content/drafts/cnt-01-target-graph.json",
 "artifacts/CNT-01/allocation.json"
].map(path => ({path, sha256:sha(path),
 revision:execFileSync("git",["log","-1","--format=%H","--",path],{encoding:"utf8"}).trim()}));
const outputs = [
 "content/drafts/cnt-03-puzzles-transfer.json",
 "artifacts/CNT-03/provenance-overlay.json",
 "artifacts/CNT-03/copy.json",
 "artifacts/CNT-03/source-pins.json",
 "artifacts/CNT-03/source-verification.json",
 "artifacts/CNT-03/build.mjs",
 "artifacts/CNT-03/verify-sources.py",
 "artifacts/CNT-03/make-manifest.mjs"
].map(path=>({path,sha256:sha(path)}));
const manifest = {
 sourceIssue:"https://github.com/benyue1978/fun-withus-bm-boleh/issues/130",
 intakeRevision:"b8ed880ae24581c0324f94ffbbf796337896f6e7",
 actorId:"/root/design_merge",roleId:"content-author",runId:"not-exposed-by-runtime",
 scope:"Editions 01–03 puzzles and transfer prompts with separate provenance overlay",
 schemaVersion:"1.2.0",status:"agent-review-pending",candidateStatus:"blocked",
 qualifiedMalayEditor:false,learnerValidation:false,
 counts:{puzzles:3,steps:15,transferPrompts:15,answerVariants:30,hints:30,evidenceLinks:45,lexemeSenses:14,corpusSentences:1},
 blockers:["Independent five-lens language/game review pending","Contextual naturalness and register unverified",
 "Historical CNT-01 PRPM reuse rights unknown; deliberate assembly and rights reconciliation required",
 "Full pack validation and qualified Malay-editor, rights and learner-validation gates remain open"],
 reviewFindings:[
  {id:"CNT03-R1",severity:"S2",disposition:"fixed-awaiting-independent-recheck",
   evidence:"Authoring locale now ms-MY; real component server-render checks all 15 scene/question lang tags."},
  {id:"CNT03-R2",severity:"S2",disposition:"fixed-awaiting-independent-recheck",
   evidence:"Makan and minum meanings, hints, feedback and transfer models now describe consumption; typed routes revalidated."}
 ],
 dependencies,outputs,
 verification:["node artifacts/CNT-03/build.mjs","python3 artifacts/CNT-03/verify-sources.py","node artifacts/CNT-03/verify-render.mjs","pnpm schema:validate","pnpm content-audit"],
 limits:"Fragment validation and fixed-source checks only. No release authorization or qualified language approval."
};
writeFileSync("artifacts/CNT-03/author-manifest.json",JSON.stringify(manifest,null,2)+"\n");
