import process from "node:process";
import console from "node:console";
import assert from "node:assert/strict";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import Ajv2020 from "ajv/dist/2020.js";
import {buildEvaluationManifest} from "../../scripts/evaluation-manifest.mjs";
import {projectLearnerPack} from "../../scripts/learner-projection.mjs";
import {bindEvaluationManifest,evaluateResponse,typedResponseIdentity} from "../../src/domain/response-evaluator.ts";
import {countWords} from "./word-count.mjs";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const sha=b=>createHash("sha256").update(b).digest("hex");
const draft=read("content/drafts/cnt-05-puzzles-sparks.json");
const graph=read("content/drafts/cnt-04-target-graph.json");
const allocation=read("artifacts/CNT-04/allocation.json").current;
const evidence=read("artifacts/CNT-05/provenance-overlay.json").evidenceLinks;
const authored=read("artifacts/CNT-05/authorship.json");
const schema=read("content/schema/content.schema.v1.2.0.json");
const ajv=new Ajv2020({strict:false,validateFormats:false});ajv.addSchema(schema,"pack");
for(const [key,def] of Object.entries({puzzleInstances:"puzzle",reviewPrompts:"reviewPrompt",sparks:"spark",
 highlightRefs:"highlightRef",editorialReviews:"editorialReview"})){
 const validate=ajv.compile({$ref:"pack#/$defs/"+def});
 for(const item of draft[key])assert(validate(item),JSON.stringify(validate.errors));
}
const ev=ajv.compile({$ref:"pack#/$defs/evidenceLink"});
for(const e of evidence){assert(ev(e));assert(graph.sources.some(s=>s.id===e.sourceId));}
assert.equal(draft.puzzleInstances.length,4);assert.equal(draft.reviewPrompts.length,20);
assert.equal(draft.sparks.length,4);assert.equal(draft.highlightRefs.length,20);
assert.equal(new Set(authored.items.map(x=>x.id)).size,84);
for(const [i,a] of allocation.entries()){
 const puzzle=draft.puzzleInstances[Math.floor(i/5)],step=puzzle.steps[i%5];
 const prompt=draft.reviewPrompts.find(p=>p.id===a.editionId+"-review-"+(i%5+1));
 assert.equal(puzzle.editionId,a.editionId);assert.equal(step.id,a.firstStepId);assert.equal(step.targetId,a.targetId);
 assert.equal(prompt.targetId,a.targetId);assert.equal(prompt.introducedByEditionId,a.editionId);
 for(const [type,id] of [["step",step.id],["reviewPrompt",prompt.id]])
  assert(evidence.some(e=>e.subjectType===type&&e.subjectId===id&&e.sourceId===graph.evidenceLinks.find(x=>x.subjectId===a.targetId).sourceId));
 assert.equal(step.hints.map(h=>h.level).join(","),"1,2");
}
// Regression for CNT05-R1. The transfer asks for an address, a ticket
// description and a landmark respectively, with a model for each purpose.
const transferChecks=[
 ["edition-06-review-1","Nama jalan itu Jalan Melur.","Jalan itu sibuk."],
 ["edition-06-review-2","Saya ada tiket bas.","Bas itu sudah tiba."],
 ["edition-06-review-5","Pejabat itu di sebelah stesen.","Saya menunggu di stesen."]
];
for(const [id,model,original] of transferChecks){
 const prompt=draft.reviewPrompts.find(p=>p.id===id);
 assert(prompt&&prompt.answerModel===model&&prompt.answerModel!==original);
 const target=graph.targets.find(t=>t.id===prompt.targetId);
 assert(prompt.answerModel.toLowerCase().includes(target.forms[0].toLowerCase()));
}
const counts=[];
for(const spark of draft.sparks){
 assert.equal(spark.body,spark.body.normalize("NFC"));
 const count=countWords(spark.body);assert(count>=180&&count<=250);counts.push({id:spark.id,count});
 for(const id of spark.highlightRefIds){
  const h=draft.highlightRefs.find(x=>x.id===id),target=graph.targets.find(x=>x.id===h.targetId);
  assert.equal(h.sparkId,spark.id);assert.equal(h.bodyChecksum,sha(spark.body));
  assert.equal([...spark.body].slice(h.startOffset,h.endOffset).join("").toLowerCase(),target.forms[0].toLowerCase());
 }
 for(const id of spark.evidenceLinkIds)assert(evidence.some(e=>e.id===id&&e.subjectId===spark.id));
}
// Bind the authored puzzles into a synthetic complete fixture solely to exercise
// the actual evaluator. The surrounding fixture is not a releasable pack.
const pack=read("content/schema/fixtures/v1.2.0/valid-complete-pack.json").pack;
pack.puzzleInstances.splice(3,4,...draft.puzzleInstances);
const manifest=buildEvaluationManifest(pack);
pack.contentVersions.find(v=>v.entityType==="pack"&&v.entityId===pack.packId).checksum=manifest.contentRef.checksum;
const projection=projectLearnerPack(pack),bound=bindEvaluationManifest(manifest,projection);
assert(bound,"Synthetic evaluator binding failed");
let routes=0;
for(const puzzle of draft.puzzleInstances)for(const step of puzzle.steps){
 const seen=new Set();
 for(const variant of step.answerVariants){
  const identity=typedResponseIdentity(variant.response);assert(identity&&!seen.has(identity));seen.add(identity);
  const result=evaluateResponse(bound,{contentRef:manifest.contentRef,puzzleId:puzzle.id,stepId:step.id,
    templateRef:puzzle.templateRef,response:variant.response});
  assert.deepEqual(result,{outcome:variant.decision==="accept"?"accepted":"rejected",feedbackRefId:variant.feedbackRefId});
  routes++;
 }
}
const result={result:"pass",puzzles:4,steps:20,transfers:20,sparks:counts,highlights:20,typedRoutes:routes,
 evidenceLinks:evidence.length,authoredItems:authored.items.length,transferRegression:transferChecks.map(([id])=>id),
 draftSha256:sha(readFileSync("content/drafts/cnt-05-puzzles-sparks.json")),
 scope:"Schema fragments, graph links, NFC scalar highlights, word counts and actual evaluator in a synthetic fixture. Full-pack release and language quality remain unverified."};
if(process.argv.includes("--write"))writeFileSync("artifacts/CNT-05/verification.json",JSON.stringify(result,null,2)+"\n");
console.log(JSON.stringify(result));
