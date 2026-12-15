import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";
const sha=p=>createHash("sha256").update(readFileSync(p)).digest("hex");
if(process.argv.includes("--check")){
 const m=JSON.parse(readFileSync("artifacts/CNT-08/author-manifest.json","utf8"));
 for(const item of [...m.dependencies,...m.outputs])if(sha(item.path)!==item.sha256)throw Error("Hash mismatch "+item.path);
 for(const item of m.dependencies){
  const bytes=execFileSync("git",["show",item.revision+":"+item.path],{maxBuffer:32*1024*1024});
  if(createHash("sha256").update(bytes).digest("hex")!==item.sha256)throw Error("Revision mismatch "+item.path);
 }
 console.log("Verified manifest dependencies, revisions and outputs");process.exit(0);
}
const paths=["content/schema/content.schema.v1.2.0.json","content/schema/learner-projection.v1.2.0.schema.json",
 "content/schema/evaluation-manifest.v1.2.0.schema.json","content/schema/fixtures/v1.2.0/valid-complete-pack.json",
 "content/templates/puzzle-template-contracts.v1.0.0.json","src/domain/response-evaluator.ts",
 "scripts/evaluation-manifest.mjs","scripts/learner-projection.mjs","tools/content-audit/audit.mjs",
 "skills/bm-boleh-content-author/SKILL.md","skills/bm-boleh-content-review/SKILL.md",
 "skills/bm-boleh-content-operations/SKILL.md","docs/content/workflow-runbook.md","artifacts/CONTENT-OPS-04/runner-contract.json",
 "artifacts/CNT-01/author-manifest.json", "content/drafts/cnt-01-target-graph.json", "artifacts/CNT-01/allocation.json",
 ...["04","06"].flatMap(n=>["content/drafts/cnt-"+n+"-target-graph.json","artifacts/CNT-"+n+"/allocation.json",
  "artifacts/CNT-"+n+"/source-pins.json","artifacts/CNT-"+n+"/source-verification.json","artifacts/CNT-"+n+"/review.json"])];
const dependencies=paths.map(path=>{
 const revision=execFileSync("git",["log","-1","--format=%H","--",path],{encoding:"utf8"}).trim();
 if(!revision)throw Error("Missing revision "+path);
 return {path,sha256:sha(path),revision};
});
const outputs=["content/drafts/cnt-08-arc3.json",...["copy.json","source-pins.json","source-verification.json",
 "allocation.json","graph-report.json","authorship.json","verification.json","build.mjs","verify.mjs",
 "verify-sources.py","verify-render.mjs","render-verification.json","word-count.mjs","make-manifest.mjs","review.json","verify-review-record.mjs"].map(p=>"artifacts/CNT-08/"+p)]
 .map(path=>({path,sha256:sha(path)}));
const manifest={sourceIssue:"https://github.com/benyue1978/fun-withus-bm-boleh/issues/143",
 intakeRevision:"255ff86bff1a39e97e975d7de44505ee0c84c01c",
 acceptedMergeRevisions:{"CNT-06":"255ff86bff1a39e97e975d7de44505ee0c84c01c"},
 actorId:"/root/eng04_finish",roleId:"content-author",runId:"not-exposed-by-runtime",
 scope:"Arc 3 editions 15–17 targets, examples, puzzles and first-transfer prompts",
 schemaVersion:"1.2.0",status:"agent-reviewed",candidateStatus:"blocked",
 qualifiedMalayEditor:false,learnerValidation:false,
 counts:{targets:15,examples:30,puzzles:3,steps:15,transferPrompts:15,typedRoutes:30,sourceRecords:15},
 dependencies,outputs,
 reviewFindings:[{id:"CNT08-R1",severity:"S2",disposition:"fixed-verified",
  priorRevision:"dae906ceab323eea010a5bdcba8ad31fd852e7a7",
  evidence:"Edition 17 steps 01–03 reused transfer prompts as level-two hints. Revised hints address the current word order and keep the transfer separate."}],
 blockers:["CNT08-R3 contextual usage remains unverified","Original copy, context and register unreviewed",
  "Qualified Malay-editor review, rights reconciliation and real learner validation remain separate gates",
  "Complete-pack assembly and CNT-09 Sparks remain outstanding"],
 verification:["node --experimental-strip-types artifacts/CNT-08/build.mjs","python3 artifacts/CNT-08/verify-sources.py",
  "node --experimental-strip-types artifacts/CNT-08/verify.mjs --write","node --experimental-strip-types artifacts/CNT-08/verify-render.mjs --write","node artifacts/CNT-08/make-manifest.mjs",
  "node artifacts/CNT-08/make-manifest.mjs --check","node artifacts/CNT-08/verify-review-record.mjs","shasum -a 256 -c artifacts/CNT-08/SHA256SUMS"],
 limits:"Lexeme evidence supports bounded lexical senses under CC0. Original text and pragmatic usage remain unverified. The synthetic audit harness does not establish release eligibility."};
writeFileSync("artifacts/CNT-08/author-manifest.json",JSON.stringify(manifest,null,2)+"\n");
