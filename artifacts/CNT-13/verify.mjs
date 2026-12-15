import console from "node:console";
import process from "node:process";
import {readFileSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {buildEvaluationManifest} from "../../scripts/evaluation-manifest.mjs";
import {projectLearnerPack} from "../../scripts/learner-projection.mjs";
import {canonicalChecksum} from "../../scripts/canonical-content.mjs";
import {auditContentPack} from "../../tools/content-audit/audit.mjs";
import {bindEvaluationManifest,evaluateResponse} from "../../src/domain/response-evaluator.ts";
import {countWords} from "./word-count.mjs";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const sha=b=>createHash("sha256").update(b).digest("hex");
const draft=read("content/drafts/cnt-12-arc4.json"),allocation=read("artifacts/CNT-12/allocation.json").current;
const authored=read("content/drafts/cnt-13-sparks.json"),overlay=read("artifacts/CNT-13/provenance-overlay.json");
assert.equal(authored.sparks.length,3);assert.equal(authored.highlightRefs.length,15);
const counts=[];
for (const [day,spark] of authored.sparks.entries()) {
 assert.equal(spark.editionId,"edition-"+(22+day));assert.equal(spark.body,spark.body.normalize("NFC"));
 const words=countWords(spark.body);assert(words>=180&&words<=250);
 counts.push({id:spark.id,words,bodyChecksum:sha(spark.body)});
 assert.equal(spark.highlightRefIds.length,5);assert.equal(spark.evidenceLinkIds.length,5);
 for (const [i,a] of allocation.slice(day*5,day*5+5).entries()) {
  const ref=authored.highlightRefs.find(h=>h.id===spark.highlightRefIds[i]),target=draft.targets.find(t=>t.id===a.targetId);
  assert(ref&&target&&ref.sparkId===spark.id&&ref.targetId===target.id);
  assert.equal(ref.bodyChecksum,sha(spark.body));
  assert.equal([...spark.body].slice(ref.startOffset,ref.endOffset).join("").toLowerCase(),target.forms[0].toLowerCase());
  const link=overlay.evidenceLinks.find(e=>e.id===spark.evidenceLinkIds[i]);
  const targetEvidence=draft.evidenceLinks.find(e=>e.id===target.evidenceLinkIds[0]);
  assert(link&&link.subjectId===spark.id&&link.sourceId===targetEvidence.sourceId);
  assert.equal(draft.rightsRecords.find(r=>r.subjectId===link.sourceId).status,"eligible");
 }
}
// Assemble the actual authored fragments into an otherwise synthetic complete pack.
// Surrounding fixture content is synthetic.
const pack=read("content/schema/fixtures/v1.2.0/valid-complete-pack.json").pack;
const mapping=new Map(), removedSubjects=new Set();
for (const [day,spark] of authored.sparks.entries()) {
 const old=pack.sparks[21+day]; mapping.set(old.id,spark.id); removedSubjects.add(old.id);
}
for(const [day,p] of draft.puzzleInstances.entries()){
 const old=pack.puzzleInstances[21+day];mapping.set(old.id,p.id);
 for(const [i,step] of p.steps.entries()){
  const oldStep=old.steps[i];mapping.set(oldStep.id,step.id);mapping.set(oldStep.targetId,step.targetId);
  for(const id of [oldStep.id,oldStep.targetId,editionReview(day,i)])removedSubjects.add(id);
 }
}
function editionReview(day,i){return "edition-"+(22+day)+"-review-"+(i+1);}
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
 pack.puzzleInstances[21+day]=p;
 const version=pack.contentVersions.find(v=>v.entityType==="puzzle"&&v.entityId===p.id);
 version.checksum=canonicalChecksum(p);
}
for(const r of draft.reviewPrompts){
 const i=pack.reviewPrompts.findIndex(x=>x.id===r.id);assert(i>=0);pack.reviewPrompts[i]=r;
}
const sparkIds = new Set(authored.sparks.map(s=>s.id));
pack.highlightRefs=pack.highlightRefs.filter(h=>!sparkIds.has(h.sparkId));
pack.highlightRefs.push(...authored.highlightRefs);
pack.evidenceLinks.push(...overlay.evidenceLinks);
pack.editorialReviews.push(...authored.editorialReviews);
for (const [day,spark] of authored.sparks.entries()) {
 pack.sparks[21+day]=spark;
 const version=pack.contentVersions.find(v=>v.entityType==="spark"&&v.entityId===spark.id);
 if(version) version.checksum=canonicalChecksum(spark);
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
const result={result:"pass",draftSha256:sha(readFileSync("content/drafts/cnt-13-sparks.json")),counts,
 sparks:3,highlights:15,typedRoutes:routes,packAudit:{structuralStatus:audit.structuralStatus,
 candidateStatus:audit.candidateStatus,errorIds:audit.errorIds,blockerIds:audit.blockerIds,
 scope:"Actual CNT-12 graph and CNT-13 Sparks in an otherwise synthetic complete pack. Not a release evaluation."}};
if(process.argv.includes("--write"))writeFileSync("artifacts/CNT-13/verification.json",JSON.stringify(result,null,2)+"\n");
console.log("Verified 3 Sparks, 15 highlights, and",routes,"typed routes; synthetic pack audit",audit.structuralStatus);
