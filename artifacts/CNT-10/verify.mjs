import process from 'node:process';
import console from 'node:console';
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {buildEvaluationManifest} from "../../scripts/evaluation-manifest.mjs";
import {projectLearnerPack} from "../../scripts/learner-projection.mjs";
import {canonicalChecksum} from "../../scripts/canonical-content.mjs";
import {auditContentPack} from "../../tools/content-audit/audit.mjs";
import {bindEvaluationManifest,evaluateResponse,typedResponseIdentity} from "../../src/domain/response-evaluator.ts";
import {countWords} from "./word-count.mjs";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const sha=b=>createHash("sha256").update(b).digest("hex");
const draft=read("content/drafts/cnt-10-arc3.json"),allocation=read("artifacts/CNT-10/allocation.json").current;
const pins=read("artifacts/CNT-10/source-pins.json").wikidata,copy=read("artifacts/CNT-10/copy.json");
assert.equal(new Set(copy.map(r=>r.acceptReason)).size,20);
assert.equal(new Set(copy.map(r=>r.rejectReason)).size,20);
assert.equal(allocation.length,20);assert.equal(draft.targets.length,20);assert.equal(draft.reviewPrompts.length,20);
for(const [i,a] of allocation.entries()){
 const target=draft.targets.find(t=>t.id===a.targetId),puzzle=draft.puzzleInstances.find(p=>p.id===a.puzzleId);
 const step=puzzle.steps.find(s=>s.id===a.firstStepId),review=draft.reviewPrompts.find(r=>r.id===a.reviewPromptId);
 assert.equal(target.forms[0],pins[i].lemma);assert.equal(target.introducedByStepId,step.id);
 assert.equal(step.targetId,target.id);assert.equal(review.targetId,target.id);assert.equal(review.introducedByEditionId,a.editionId);
 assert(review.answerModel.toLowerCase().includes(pins[i].lemma));assert.notEqual(review.transferContext,step.prompt);
 assert.equal(a.linguisticRecordIds.length,2);
 for(const id of a.linguisticRecordIds)assert(draft.linguisticRecords.some(r=>r.id===id&&r.targetId===target.id));
 const source=draft.sources.find(s=>s.canonicalUrl===pins[i].url);assert(source);
 for(const id of a.evidenceLinkIds)assert.equal(draft.evidenceLinks.find(e=>e.id===id).sourceId,source.id);
 assert.equal(draft.rightsRecords.find(r=>r.subjectId===source.id).status,"eligible");
 assert(step.hints.every(h=>h.text!==review.transferContext),"Hint reveals transfer");
 assert.equal(step.hints[0].level,1);assert.equal(step.hints[1].level,2);
 const routes=step.answerVariants.map(v=>typedResponseIdentity(v.response));assert(routes.every(Boolean));assert.equal(new Set(routes).size,2);
 if(step.interaction.kind==="context-expression-matching"){
  const pairs=step.answerVariants.find(v=>v.decision==="accept").response.pairs;
  assert.equal(pairs.length,2);
  assert.deepEqual(pairs.map(p=>step.interaction.leftItems.find(x=>x.id===p.leftItemId).text),copy[i].left);
  assert.deepEqual(pairs.map(p=>step.interaction.rightItems.find(x=>x.id===p.rightItemId).text),copy[i].right);
 }
 if(step.interaction.kind==="sentence-ordering"){
  const byId=new Map(step.interaction.items.map(x=>[x.id,x.text]));
  const accepted=step.answerVariants.find(v=>v.decision==="accept").response.orderedItemIds.map(id=>byId.get(id));
  assert.deepEqual(accepted,copy[i].segments);
 }
}
// Assemble the actual authored fragments into an otherwise synthetic complete pack.
// Only the surrounding fixture content and its Spark text are synthetic.
const pack=read("content/schema/fixtures/v1.2.0/valid-complete-pack.json").pack;
const mapping=new Map(), removedSubjects=new Set();
for(const [day,p] of draft.puzzleInstances.entries()){
 const old=pack.puzzleInstances[17+day];mapping.set(old.id,p.id);
 for(const [i,step] of p.steps.entries()){
  const oldStep=old.steps[i];mapping.set(oldStep.id,step.id);mapping.set(oldStep.targetId,step.targetId);
  for(const id of [oldStep.id,oldStep.targetId,editionReview(day,i)])removedSubjects.add(id);
 }
}
function editionReview(day,i){return "edition-"+(18+day)+"-review-"+(i+1);}
for(const r of pack.linguisticRecords)if(mapping.has(r.targetId))removedSubjects.add(r.id);
pack.evidenceLinks=pack.evidenceLinks.filter(e=>!removedSubjects.has(e.subjectId));
pack.linguisticRecords=pack.linguisticRecords.filter(r=>!removedSubjects.has(r.id));
const remap=v=>typeof v==="string"?(mapping.get(v)??v):Array.isArray(v)?v.map(remap):v&&typeof v==="object"
 ?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,remap(x)])):v;
const mappedPack=remap(pack);
Object.assign(pack,mappedPack);
pack.targets=pack.targets.map(t=>draft.targets.find(x=>x.id===t.id)??t);
pack.linguisticRecords.push(...draft.linguisticRecords);
pack.sources.push(...draft.sources);pack.rightsRecords.push(...draft.rightsRecords);
pack.evidenceLinks.push(...draft.evidenceLinks);pack.editorialReviews.push(...draft.editorialReviews);
for(const [day,p] of draft.puzzleInstances.entries()){
 pack.puzzleInstances[17+day]=p;
 const version=pack.contentVersions.find(v=>v.entityType==="puzzle"&&v.entityId===p.id);
 version.checksum=canonicalChecksum(p);
}
for(const r of draft.reviewPrompts){
 const i=pack.reviewPrompts.findIndex(x=>x.id===r.id);assert(i>=0);pack.reviewPrompts[i]=r;
}
for(const h of pack.highlightRefs){
 const target=draft.targets.find(t=>t.id===h.targetId);if(!target)continue;
 const spark=pack.sparks.find(s=>s.id===h.sparkId);
 const chars=[...spark.body];chars.splice(h.startOffset,h.endOffset-h.startOffset,...target.forms[0]);
 spark.body=chars.join("");h.endOffset=h.startOffset+[...target.forms[0]].length;h.bodyChecksum=sha(spark.body);
}
const manifest=buildEvaluationManifest(pack);
pack.contentVersions.find(v=>v.entityType==="pack"&&v.entityId===pack.packId).checksum=manifest.contentRef.checksum;
const projection=projectLearnerPack(pack),bound=bindEvaluationManifest(manifest,projection);assert(bound);
let routes=0;
for(const p of draft.puzzleInstances)for(const s of p.steps)for(const v of s.answerVariants){
 const result=evaluateResponse(bound,{contentRef:manifest.contentRef,puzzleId:p.id,stepId:s.id,
  templateRef:p.templateRef,response:v.response});
 assert.deepEqual(result,{outcome:v.decision==="accept"?"accepted":"rejected",feedbackRefId:v.feedbackRefId});routes++;
}
const audit=auditContentPack({pack,learnerProjection:projection,evaluationManifest:manifest});
assert.equal(audit.structuralStatus,"pass",JSON.stringify(audit.errorIds));
const result={result:"pass",draftSha256:sha(readFileSync("content/drafts/cnt-10-arc3.json")),targets:20,examples:40,steps:20,
 transferPrompts:20,typedRoutes:routes,hintTransferSeparation:20,sourceRecords:20,wordCounts:draft.puzzleInstances.flatMap(p=>p.steps.map(s=>({
  stepId:s.id,prompt:countWords(s.prompt),transfer:countWords(draft.reviewPrompts.find(r=>r.targetId===s.targetId).transferContext)}))),
 packAudit:{structuralStatus:audit.structuralStatus,candidateStatus:audit.candidateStatus,errorIds:audit.errorIds,
  blockerIds:audit.blockerIds,templateAssignments:audit.templateAssignments,
  scope:"Actual authored graph and puzzles/transfers in an otherwise synthetic complete-pack harness. Surrounding content and Sparks are synthetic. Not a release evaluation."},
 limits:"Actual draft fragments and links checked separately. No Spark authored here; word counts informational. Language and rights review remain separate."};
if(process.argv.includes("--write"))writeFileSync("artifacts/CNT-10/verification.json",JSON.stringify(result,null,2)+"\n");
console.log("Verified",routes,"typed routes and synthetic pack audit",audit.structuralStatus);
