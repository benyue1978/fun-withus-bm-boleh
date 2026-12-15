import console from "node:console";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import Ajv2020 from "ajv/dist/2020.js";
import { typedResponseIdentity } from "../../src/domain/response-evaluator.ts";
import { countWords } from "./word-count.mjs";
const read=p=>JSON.parse(readFileSync(p,"utf8"));
const write=(p,v)=>writeFileSync(p,JSON.stringify(v,null,2)+"\n");
const sha=s=>createHash("sha256").update(s).digest("hex");
const copy=read("artifacts/CNT-05/copy.json");
const graph=read("content/drafts/cnt-04-target-graph.json");
const allocation=read("artifacts/CNT-04/allocation.json").current;
const pins=read("artifacts/CNT-04/source-pins.json").wikidata;
if(copy.steps.length!==20 || copy.sparks.length!==4 || allocation.length!==20 || pins.length!==20) throw Error("Batch size");
const puzzles=[],reviewPrompts=[],editorialReviews=[],sparks=[],highlightRefs=[],evidenceLinks=[];
const editorial=(subjectType,subjectId)=>{
 const id=subjectId+"-editorial";
 editorialReviews.push({id,subjectType,subjectId,locale:"ms-MY",reviewerQualification:"not-assessed",
  decision:"not-reviewed",date:null,notes:"Original provisional agent draft. Context and register remain unverified."});
 return id;
};
const sourceFor=i=>{
 const target=graph.targets.find(t=>t.id===allocation[i].targetId);
 const evidence=graph.evidenceLinks.find(e=>e.id===target.evidenceLinkIds[0]);
 const pin=pins[i];
 if(target.forms[0]!==copy.steps[i].form || pin.lemma!==copy.steps[i].form ||
   !graph.sources.some(s=>s.id===evidence.sourceId) || !evidence.locator.includes(pin.sense)) throw Error("Source binding "+i);
 return {target,sourceId:evidence.sourceId,locator:evidence.locator,sourceGloss:pin.sourceGloss};
};
const link=(subjectType,subjectId,i)=>{
 const {sourceId,locator,sourceGloss}=sourceFor(i);
 evidenceLinks.push({id:"cnt05-evidence-"+subjectId,subjectType,subjectId,sourceId,locator,
  claim:"Lexical sense for "+copy.steps[i].form+": "+sourceGloss+". Original wording and context remain unreviewed."});
};
for(let i=0;i<20;i++){
 const row=copy.steps[i],a=allocation[i],{target}=sourceFor(i);
 const day=Math.floor(i/5),sequence=i%5+1,step=a.firstStepId,edition=a.editionId;
 if(target.introducedByStepId!==step) throw Error("Step allocation");
 let interaction,accepted,rejected;
 if(day===0){
  const ids=[step+"-option-a",step+"-option-b"],correct=i%2;
  const labels=correct?[row.reject,row.accept]:[row.accept,row.reject];
  interaction={kind:"situation-register-choice",options:ids.map((id,j)=>({id,label:labels[j],register:"neutral"}))};
  accepted={kind:interaction.kind,optionId:ids[correct]}; rejected={kind:interaction.kind,optionId:ids[1-correct]};
 }else if(day===1){
  const formId=step+"-form",ids=[step+"-meaning-1",step+"-meaning-2"],correct=i%2;
  const labels=correct?[row.distractor,row.meaning]:[row.meaning,row.distractor];
  interaction={kind:"word-form-meaning",forms:[{id:formId,text:row.formText}],meanings:ids.map((id,j)=>({id,text:labels[j]}))};
  accepted={kind:interaction.kind,formId,meaningId:ids[correct]};rejected={kind:interaction.kind,formId,meaningId:ids[1-correct]};
 }else if(day===2){
  const ids=row.segments.map((_,j)=>step+"-item-"+(j+1));
  const order=[1,0,...ids.slice(2).map((_,j)=>j+2)];
  interaction={kind:"sentence-ordering",items:order.map(j=>({id:ids[j],text:row.segments[j]}))};
  accepted={kind:interaction.kind,orderedItemIds:ids};rejected={kind:interaction.kind,orderedItemIds:row.rejectOrder.map(j=>ids[j])};
 }else{
  const left=[step+"-context-1",step+"-context-2"],right=[step+"-expression-1",step+"-expression-2"];
  interaction={kind:"context-expression-matching",leftItems:left.map((id,j)=>({id,text:row.left[j]})),
    rightItems:right.map((id,j)=>({id,text:row.right[j]}))};
  const pairs=left.map((leftItemId,j)=>({leftItemId,rightItemId:right[1-j]}));
  accepted={kind:interaction.kind,pairs};rejected={kind:interaction.kind,pairs:left.map((leftItemId,j)=>({leftItemId,rightItemId:right[j]}))};
 }
 const feedbackA=step+"-feedback-accept",feedbackR=step+"-feedback-reject";
 const variants=[{id:step+"-answer-accept",response:accepted,decision:"accept",rationale:row.acceptReason,feedbackRefId:feedbackA},
  {id:step+"-answer-reject",response:rejected,decision:"reject",rationale:row.rejectReason,feedbackRefId:feedbackR}];
 for(const v of variants)v.editorialReviewIds=[editorial("answerVariant",v.id)];
 editorial("step",step);
 const item={id:step,sequence,targetId:target.id,prompt:row.prompt,interaction,answerVariants:variants,
  hints:[{id:step+"-hint-1",level:1,locale:"ms-MY",text:row.hint1},{id:step+"-hint-2",level:2,locale:"ms-MY",text:row.hint2}],
  feedbackMessages:[{id:feedbackA,locale:"ms-MY",text:row.acceptReason},{id:feedbackR,locale:"ms-MY",text:row.rejectReason}]};
 if(!puzzles[day]){
  const template=["situation-register.v1","word-form-meaning.v1","sentence-ordering.v1","context-expression-matching.v1"][day];
  puzzles.push({id:edition+"-puzzle",editionId:edition,templateRef:{id:template,version:1},authoringLocale:"ms-MY",learningLocale:"ms-MY",
   prompt:["Pilih ayat yang sesuai dengan situasi.","Padankan perkataan dengan maksudnya dalam konteks.",
    "Susun bahagian ayat untuk menyatakan peristiwa perjalanan.","Padankan setiap situasi dengan ungkapan yang sesuai."][day],
   stepIds:[],targetIds:[],steps:[]});
 }
 puzzles[day].stepIds.push(step);puzzles[day].targetIds.push(target.id);puzzles[day].steps.push(item);
 const reviewId=edition+"-review-"+sequence;
 reviewPrompts.push({id:reviewId,targetId:target.id,transferContext:row.transfer,answerModel:row.model,
  introducedByEditionId:edition,editorialReviewIds:[editorial("reviewPrompt",reviewId)]});
 link("step",step,i);link("reviewPrompt",reviewId,i);
 if(day===3){
  const counterpart=[16,14,18,15,6][sequence-1], source=sourceFor(counterpart);
  evidenceLinks.push({id:"cnt05-evidence-"+step+"-contrast",subjectType:"step",subjectId:step,
   sourceId:source.sourceId,locator:source.locator,
   claim:"Contrast form "+copy.steps[counterpart].form+": "+source.sourceGloss+". Context remains unreviewed."});
 }
}
for(const [day,draft] of copy.sparks.entries()){
 const edition="edition-0"+(day+4),id="spark-0"+(day+4),body=draft.body.normalize("NFC"),checksum=sha(body),refs=[],evs=[];
 if(countWords(body)<180 || countWords(body)>250)throw Error("Spark word count "+id);
 for(let j=0;j<5;j++){
  const i=day*5+j,form=copy.steps[i].form,{target}=sourceFor(i);
  const escaped=form.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  const match=new RegExp("(?<![\\p{L}\\p{M}])"+escaped+"(?![\\p{L}\\p{M}])","iu").exec(body);
  if(!match)throw Error("Missing highlight "+form);
  const start=[...body.slice(0,match.index)].length,end=start+[...match[0]].length;
  const hid=id+"-highlight-"+(j+1),eid="cnt05-evidence-"+id+"-"+(j+1);
  highlightRefs.push({id:hid,sparkId:id,targetId:target.id,locale:"ms-MY",startOffset:start,endOffset:end,bodyChecksum:checksum});
  refs.push(hid);evs.push(eid);
  const {sourceId,locator}=sourceFor(i);
  evidenceLinks.push({id:eid,subjectType:"spark",subjectId:id,sourceId,locator,
   claim:"Highlighted form "+form+" has the linked lexical sense. The original narrative is unreviewed."});
 }
 sparks.push({id,editionId:edition,title:draft.title,body,highlightRefIds:refs,evidenceLinkIds:evs,editorialReviewIds:[editorial("spark",id)]});
}
const output={puzzleInstances:puzzles,reviewPrompts,sparks,highlightRefs,editorialReviews};
const overlay={evidenceLinks};
const ajv=new Ajv2020({strict:false,validateFormats:false});ajv.addSchema(read("content/schema/content.schema.v1.2.0.json"),"pack");
for(const [collection,definition] of Object.entries({puzzleInstances:"puzzle",reviewPrompts:"reviewPrompt",sparks:"spark",
 highlightRefs:"highlightRef",editorialReviews:"editorialReview",evidenceLinks:"evidenceLink"})){
 const validate=ajv.compile({$ref:"pack#/$defs/"+definition});
 for(const item of output[collection]??overlay[collection])if(!validate(item))throw Error(collection+" "+JSON.stringify(validate.errors));
}
const ids=new Set([...Object.values(output).flat(),...puzzles.flatMap(p=>p.steps),...evidenceLinks].map(x=>x.id));
const total=[...Object.values(output).flat(),...puzzles.flatMap(p=>p.steps),...evidenceLinks].length;
if(ids.size!==total)throw Error("Duplicate IDs");
for(const e of evidenceLinks)if(!ids.has(e.subjectId)||!graph.sources.some(s=>s.id===e.sourceId))throw Error("Bad evidence "+e.id);
for(const p of puzzles){
 if(p.steps.length!==5||p.stepIds.join()!==p.steps.map(s=>s.id).join()||p.targetIds.join()!==p.steps.map(s=>s.targetId).join())throw Error("Bad puzzle");
 for(const s of p.steps){
  if(s.hints.map(h=>h.level).join()!=="1,2"||s.hints.some(h=>h.locale!=="ms-MY"))throw Error("Hints");
  const identities=s.answerVariants.map(v=>typedResponseIdentity(v.response));
  if(identities.some(x=>!x)||new Set(identities).size!==identities.length)throw Error("Typed identities");
  for(const v of s.answerVariants){
   const r=v.response,x=s.interaction;
   if(!s.feedbackMessages.some(f=>f.id===v.feedbackRefId)||r.kind!==x.kind)throw Error("Feedback or kind");
   if(r.kind==="situation-register-choice"&&!x.options.some(o=>o.id===r.optionId))throw Error("Option");
   if(r.kind==="word-form-meaning"&&(!x.forms.some(f=>f.id===r.formId)||!x.meanings.some(m=>m.id===r.meaningId)))throw Error("Meaning");
   if(r.kind==="sentence-ordering"&&(new Set(r.orderedItemIds).size!==x.items.length||r.orderedItemIds.some(id=>!x.items.some(it=>it.id===id))))throw Error("Order");
   if(r.kind==="context-expression-matching"&&(new Set(r.pairs.map(p=>p.leftItemId)).size!==x.leftItems.length||
     new Set(r.pairs.map(p=>p.rightItemId)).size!==x.rightItems.length||
     r.pairs.some(p=>!x.leftItems.some(it=>it.id===p.leftItemId)||!x.rightItems.some(it=>it.id===p.rightItemId))))throw Error("Pairs");
  }
 }
}
for(const h of highlightRefs){
 const spark=sparks.find(s=>s.id===h.sparkId),target=graph.targets.find(t=>t.id===h.targetId);
 if(!spark||!target||sha(spark.body)!==h.bodyChecksum||[...spark.body].slice(h.startOffset,h.endOffset).join("").toLowerCase()!==target.forms[0].toLowerCase())throw Error("Highlight "+h.id);
}
write("content/drafts/cnt-05-puzzles-sparks.json",output);
write("artifacts/CNT-05/provenance-overlay.json",overlay);
const authoredIds=[...puzzles.flatMap(p=>p.steps.flatMap(s=>[s.id,...s.answerVariants.map(v=>v.id)])),
 ...reviewPrompts.map(p=>p.id),...sparks.map(s=>s.id)];
write("artifacts/CNT-05/authorship.json",{actorId:"/root/design_merge",roleId:"content-author",runId:"not-exposed-by-runtime",
 origin:"Original provisional agent-authored text; lexical evidence is separately pinned to CNT-04.",
 rightsStatus:"pending",permittedUses:["internal draft evaluation"],editorialDecision:"not-reviewed",
 limits:"No third-party text permission, qualified Malay approval or public release is asserted.",
 items:authoredIds.map(id=>({id,rightsStatus:"pending"}))});
console.log("Validated",puzzles.length,"puzzles,",reviewPrompts.length,"transfers,",sparks.length,"Sparks and",evidenceLinks.length,"evidence links");
