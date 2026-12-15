import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
const sha=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
const paths=[
 "content/schema/content.schema.v1.2.0.json","content/schema/learner-projection.v1.2.0.schema.json",
 "content/schema/evaluation-manifest.v1.2.0.schema.json","content/templates/puzzle-template-contracts.v1.0.0.json",
 "src/domain/response-evaluator.ts","scripts/evaluation-manifest.mjs","scripts/learner-projection.mjs",
 "skills/bm-boleh-content-author/SKILL.md","skills/bm-boleh-content-review/SKILL.md",
 "skills/bm-boleh-content-operations/SKILL.md","docs/content/workflow-runbook.md",
 "artifacts/CONTENT-OPS-04/runner-contract.json","content/drafts/cnt-04-target-graph.json",
 "artifacts/CNT-04/allocation.json","artifacts/CNT-04/source-pins.json","artifacts/CNT-04/source-verification.json",
 "artifacts/CNT-04/author-manifest.json","artifacts/CNT-04/review.json"
];
const dependencies=paths.map(path=>{
 const revision=execFileSync("git",["log","-1","--format=%H","--",path],{encoding:"utf8"}).trim();
 if(!revision)throw Error("Missing revision "+path);
 return {path,sha256:sha(path),revision};
});
const outputs=["content/drafts/cnt-05-puzzles-sparks.json",
 ...["copy.json","provenance-overlay.json","authorship.json","verification.json","render-verification.json",
 "build.mjs","word-count.mjs","verify.mjs","verify-render.mjs","make-manifest.mjs"].map(p=>"artifacts/CNT-05/"+p)
].map(path=>({path,sha256:sha(path)}));
const manifest={
 sourceIssue:"https://github.com/benyue1978/fun-withus-bm-boleh/issues/139",
 intakeRevision:"b2247033673a8022a6c985692e1c34f0f82736b3",
 acceptedMergeRevisions:{"CNT-04":"b2247033673a8022a6c985692e1c34f0f82736b3"},
 actorId:"/root/design_merge",roleId:"content-author",runId:"not-exposed-by-runtime",
 scope:"Editions 04–07, four puzzles, 20 transfer prompts and four Sparks",
 schemaVersion:"1.2.0",status:"agent-review-pending",candidateStatus:"blocked",
 qualifiedMalayEditor:false,learnerValidation:false,
 counts:{puzzles:4,steps:20,transferPrompts:20,sparks:4,hints:40,typedRoutes:40,highlights:20,evidenceLinks:65},
 sparkWordCounts:[206,202,205,214],wordCountPolicy:"unicode-word-token-v1",
 dependencies,outputs,
 reviewFindings:[{id:"CNT05-R1",severity:"S2",disposition:"fixed-awaiting-independent-recheck",
 priorDraftSha256:"88d6c38ae5e7d61709628c82a1b74e23878024f335b33d19c9db29a4c661c4e4",
 evidence:"Edition 06 transfers now ask for an address field, a ticket description and a landmark. Models retain the target and change the communicative purpose. The Spark 05 paper continuity was also clarified."}],
 blockers:["Independent five-lens content and language review of the exact draft is pending.",
 "Context, register, original text rights and Malay suitability remain unverified.",
 "CNT-01 historical PRPM rights remain unknown and require deliberate reconciliation.",
 "Complete-pack assembly, rights clearance and internal release gate remain separate.",
 "Qualified Malay-editor review and real learner validation remain public-beta gates."],
 verification:["node artifacts/CNT-05/build.mjs","node artifacts/CNT-05/verify.mjs --write",
 "node artifacts/CNT-05/verify-render.mjs --write","node artifacts/CNT-05/make-manifest.mjs",
 "shasum -a 256 -c artifacts/CNT-05/SHA256SUMS"],
 limits:"Lexical evidence is inherited from the accepted CNT-04 graph. Original wording and context remain provisional, with pending rights. No release authorization."
};
writeFileSync("artifacts/CNT-05/author-manifest.json",JSON.stringify(manifest,null,2)+"\n");
