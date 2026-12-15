import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import Ajv2020 from "ajv/dist/2020.js";
import { typedResponseIdentity } from "../../src/domain/response-evaluator.ts";
const read = p => readFileSync(p);
const json = p => JSON.parse(read(p));
const write = (p, value) => writeFileSync(p, JSON.stringify(value, null, 2) + "\n");
const sha = b => createHash("sha256").update(b).digest("hex");
const copy = json("artifacts/CNT-03/copy.json");
const graph = json("content/drafts/cnt-01-target-graph.json");
const allocation = json("artifacts/CNT-01/allocation.json");
const sourcePins = json("artifacts/CNT-03/source-pins.json");
const lexical = [...sourcePins.wikidata];
lexical.splice(12, 0, null);
const puzzles = [], reviewPrompts = [], editorialReviews = [];
const sources = [], rightsRecords = [], evidenceLinks = [];
const corpusRev = "eb4746249830e2c0a8b192a464a74616da3e0453";
if(sourcePins.corpus.revision!==corpusRev || sourcePins.corpus.sentenceId!==1249) throw Error("Corpus pin mismatch");
const corpusId = "cnt03-source-talpco";
sources.push({id:corpusId,title:"TUFS Asian Language Parallel Corpus (TALPCo)",
 creatorAttribution:"Nomoto, Okano, Moeljadi and Sawada",publisher:"TUFS",
 canonicalUrl:"https://github.com/matbahasa/TALPCo/blob/"+corpusRev+"/zsm/data_zsm.txt",
 accessDate:"2026-12-16",attributionText:"Nomoto, Okano, Moeljadi & Sawada (2018), TALPCo, CC BY 4.0. Original task contexts; no corpus sentence reproduced.",
 usageMode:"CC BY 4.0 aligned sentence 1249, zsm/data_zsm.txt and eng/data_eng.txt",rightsRecordIds:["cnt03-rights-talpco"]});
rightsRecords.push({id:"cnt03-rights-talpco",subjectType:"sourceRecord",subjectId:corpusId,
 licenseOrConsent:"CC BY 4.0 https://creativecommons.org/licenses/by/4.0/",
 attribution:"Nomoto, Okano, Moeljadi & Sawada (2018), TUFS Asian Language Parallel Corpus",
 permittedUses:["attributed reference and adaptation"],status:"eligible"});
function editorial(subjectType, subjectId) {
 const id = subjectId+"-editorial";
 editorialReviews.push({id,subjectType,subjectId,locale:"ms-MY",reviewerQualification:"not-assessed",
  decision:"not-reviewed",date:null,notes:"Original provisional agent draft; language, context and register require independent review."});
 return id;
}
for (let i=0; i<copy.length; i++) {
 const row=copy[i], a=allocation[i], target=graph.targets.find(t=>t.id===a.targetId);
 if(!target || target.forms[0]!==row.form || target.introducedByStepId!==a.firstStepId) throw Error("Allocation mismatch "+i);
 const edition=a.editionId, step=a.firstStepId, day=Math.floor(i/5), sequence=i%5+1;
 const entry=lexical[i], sourceId=entry ? "cnt03-source-"+entry.lexeme.toLowerCase() : corpusId;
 if(entry) {
  const {lexeme:lex,revision}=entry, rid="cnt03-rights-"+lex.toLowerCase();
  sources.push({id:sourceId,title:"Wikidata Lexeme "+lex,creatorAttribution:"Wikidata contributors",
   publisher:"Wikimedia Foundation",canonicalUrl:"https://www.wikidata.org/w/index.php?title=Lexeme:"+lex+"&oldid="+revision,
   accessDate:"2026-12-16",attributionText:"Wikidata contributors, "+lex+"-S1, revision "+revision,
   usageMode:"CC0 structured lexeme sense only",rightsRecordIds:[rid]});
  rightsRecords.push({id:rid,subjectType:"sourceRecord",subjectId:sourceId,
   licenseOrConsent:"Wikidata structured Lexeme data, CC0 1.0",attribution:"Wikidata contributors; https://www.wikidata.org/wiki/Wikidata:Licensing",
   permittedUses:["structured lexical facts"],status:"eligible"});
 }
 const locator=entry ? entry.sense+", revision "+entry.revision : "TALPCo "+corpusRev+" zsm/data_zsm.txt and eng/data_eng.txt, sentence 1249";
 const claim=entry ? "Lexical sense: "+entry.englishGloss+". Original contexts and answers remain unreviewed."
  : "Aligned sentence documents spatial di depan. Original task contexts; no sentence copied.";
 const reviewId=edition+"-review-"+sequence;
 for(const [type,id] of [["target",target.id],["step",step],["reviewPrompt",reviewId]])
  evidenceLinks.push({id:"cnt03-evidence-"+id,subjectType:type,subjectId:id,sourceId,claim,locator});
 const feedbackA=step+"-feedback-accept", feedbackR=step+"-feedback-reject";
 let interaction, accepted, rejected;
 if(day===0) {
  const ids=[step+"-option-a",step+"-option-b"], correct=i%2;
  const labels=correct ? [row.reject,row.accept] : [row.accept,row.reject];
  interaction={kind:"situation-register-choice",options:ids.map((id,j)=>({id,label:labels[j],register:"neutral"}))};
  accepted={kind:interaction.kind,optionId:ids[correct]}; rejected={kind:interaction.kind,optionId:ids[1-correct]};
 } else if(day===1) {
  const formId=step+"-form", ids=[step+"-meaning-1",step+"-meaning-2"], correct=i%2;
  const labels=correct ? [row.distractor,row.meaning] : [row.meaning,row.distractor];
  interaction={kind:"word-form-meaning",forms:[{id:formId,text:row.formText}],
   meanings:ids.map((id,j)=>({id,text:labels[j]}))};
  accepted={kind:interaction.kind,formId,meaningId:ids[correct]};
  rejected={kind:interaction.kind,formId,meaningId:ids[1-correct]};
 } else {
  const ids=row.segments.map((_,j)=>step+"-item-"+(j+1));
  // Deliberately present a shuffled sequence, while IDs preserve each segment.
  const shuffle=[1,0,...ids.slice(2).map((_,j)=>j+2)];
  interaction={kind:"sentence-ordering",items:shuffle.map(j=>({id:ids[j],text:row.segments[j]}))};
  accepted={kind:interaction.kind,orderedItemIds:ids};
  rejected={kind:interaction.kind,orderedItemIds:row.rejectOrder.map(j=>ids[j])};
 }
 const variants=[{id:step+"-answer-accept",response:accepted,decision:"accept",rationale:row.acceptReason,feedbackRefId:feedbackA},
  {id:step+"-answer-reject",response:rejected,decision:"reject",rationale:row.rejectReason,feedbackRefId:feedbackR}];
 for(const v of variants) v.editorialReviewIds=[editorial("answerVariant",v.id)];
 editorial("step",step);
 const item={id:step,sequence,targetId:target.id,prompt:row.prompt,interaction,answerVariants:variants,
  hints:[{id:step+"-hint-1",level:1,locale:"ms-MY",text:row.hint1},{id:step+"-hint-2",level:2,locale:"ms-MY",text:row.hint2}],
  feedbackMessages:[{id:feedbackA,locale:"ms-MY",text:row.acceptReason},{id:feedbackR,locale:"ms-MY",text:row.rejectReason}]};
 if(!puzzles[day]) {
  const template=["situation-register.v1","word-form-meaning.v1","sentence-ordering.v1"][day];
  puzzles.push({id:edition+"-puzzle",editionId:edition,templateRef:{id:template,version:1},
   authoringLocale:"ms-MY",learningLocale:"ms-MY",
   prompt:["Pilih ucapan yang sesuai dengan situasi.","Padankan perkataan dengan maksudnya dalam konteks.","Susun bahagian ayat untuk menerangkan arah atau lokasi."][day],
   stepIds:[],targetIds:[],steps:[]});
 }
 puzzles[day].stepIds.push(step); puzzles[day].targetIds.push(target.id); puzzles[day].steps.push(item);
 reviewPrompts.push({id:reviewId,targetId:target.id,transferContext:row.transfer,answerModel:row.model,
  introducedByEditionId:edition,editorialReviewIds:[editorial("reviewPrompt",reviewId)]});
}
const output={puzzleInstances:puzzles,reviewPrompts,editorialReviews};
const overlay={sources,rightsRecords,evidenceLinks};
const schema=json("content/schema/content.schema.v1.2.0.json");
const ajv=new Ajv2020({strict:false,validateFormats:false}); ajv.addSchema(schema,"pack");
for(const [collection,definition] of Object.entries({puzzleInstances:"puzzle",reviewPrompts:"reviewPrompt",editorialReviews:"editorialReview",sources:"source",rightsRecords:"rightsRecord",evidenceLinks:"evidenceLink"})) {
 const validate=ajv.compile({$ref:"pack#/$defs/"+definition});
 for(const item of output[collection]??overlay[collection]) if(!validate(item)) throw Error(collection+" "+JSON.stringify(validate.errors));
}
const ids=new Set([...Object.values(output).flat(),...Object.values(overlay).flat(),...puzzles.flatMap(p=>p.steps)].map(x=>x.id));
const count=[...Object.values(output).flat(),...Object.values(overlay).flat(),...puzzles.flatMap(p=>p.steps)].length;
if(ids.size!==count) throw Error("Duplicate IDs");
for(const e of evidenceLinks) if(!ids.has(e.sourceId)||!ids.has(e.subjectId)&&!graph.targets.some(t=>t.id===e.subjectId)) throw Error("Bad evidence link "+e.id);
for(const r of rightsRecords) if(!ids.has(r.subjectId)) throw Error("Bad rights link");
for(const p of puzzles) {
 if(p.authoringLocale!=="ms-MY"||p.learningLocale!=="ms-MY") throw Error("Authored Malay locale mismatch");
 if(p.steps.length!==5 || p.stepIds.join()!==p.steps.map(s=>s.id).join() || p.targetIds.join()!==p.steps.map(s=>s.targetId).join()) throw Error("Bad puzzle");
 for(const s of p.steps) {
  if(s.hints.map(h=>h.level).join()!=="1,2"||s.hints.some(h=>h.locale!=="ms-MY")) throw Error("Bad hints");
  if(s.answerVariants.map(v=>v.decision).join()!=="accept,reject") throw Error("Bad routes");
  const identities=s.answerVariants.map(v=>typedResponseIdentity(v.response));
  if(identities.some(x=>x===null)||new Set(identities).size!==identities.length) throw Error("Invalid or overlapping typed responses");
  for(const v of s.answerVariants) {
   if(!s.feedbackMessages.some(f=>f.id===v.feedbackRefId)) throw Error("Bad feedback");
   const r=v.response, interaction=s.interaction;
   if(r.kind!==interaction.kind) throw Error("Response kind mismatch");
   if(r.kind==="situation-register-choice"&&!interaction.options.some(o=>o.id===r.optionId)) throw Error("Unknown option");
   if(r.kind==="word-form-meaning"&&(!interaction.forms.some(f=>f.id===r.formId)||!interaction.meanings.some(m=>m.id===r.meaningId))) throw Error("Unknown form or meaning");
   if(r.kind==="sentence-ordering"&&(r.orderedItemIds.length!==interaction.items.length||r.orderedItemIds.some(id=>!interaction.items.some(item=>item.id===id)))) throw Error("Invalid ordering");
  }
 }
}
write("content/drafts/cnt-03-puzzles-transfer.json",output);
write("artifacts/CNT-03/provenance-overlay.json",overlay);
console.log("Validated",puzzles.length,"puzzles,",puzzles.flatMap(p=>p.steps).length,"steps,",reviewPrompts.length,"transfer prompts,",evidenceLinks.length,"source links");
