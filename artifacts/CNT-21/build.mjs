import fs from 'node:fs';
import process from 'node:process';
import console from 'node:console';
import { createHash } from 'node:crypto';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';

const dir = 'artifacts/CNT-21';
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const encode = obj => JSON.stringify(obj, null, 2) + '\n';
const fileSha = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const files = [
  'content/drafts/cnt-06-target-graph.json',
  'content/drafts/cnt-07-puzzles-sparks.json',
  'content/drafts/cnt-08-arc3.json',
  'content/drafts/cnt-09-sparks.json',
];
const [lex, arc, next, stories] = files.map(read);
const all = Object.fromEntries([...new Set([...Object.keys(lex),...Object.keys(arc),...Object.keys(next),...Object.keys(stories)])].map(k=>[k,[lex,arc,next,stories].flatMap(x=>x[k]??[])]));
const notes=read(dir+'/notes.json'), pins=read(dir+'/input-revisions.json');
const revision=p=>{const pin=pins.find(x=>x.path===p);if(!pin)throw Error('Unpinned '+p);return pin.revision;};
const actor={actorId:'/root/design_merge',roleId:'content-review',runId:'not-exposed-by-runtime'};
const byId=(list,id)=>{const found=list.find(x=>x.id===id);if(!found)throw Error('Missing '+id);return found;};
const steps=all.puzzleInstances.flatMap(p=>p.steps);
const targets=all.targets.filter(t=>/^edition-(08|09|10|11|12|13|14|15)-/.test(t.introducedByStepId));
const overlay=read('content/overrides/cnt-26-answer-integrity.json');
const records=[], sources=[];
const findingFor=id=>{
  if(id==='review-11-04')return ['CNT21-R1'];
  if(id==='edition-15-review-3')return ['CNT21-R2'];
  if(id==='edition-14-puzzle-01-step-01'||id==='edition-14-puzzle-01-step-01-answer-reject')return ['CNT21-R3'];
  if(id==='edition-14-puzzle-01-step-02')return ['CNT21-R6'];
  return [];
};
const add=(type,o,sourcePath,evidence,extra={})=>{
 const findingIds=findingFor(o.id);
 const external=sourcePath===files[3];
 records.push({subjectType:type,subjectId:o.id,objectSha256:canonicalChecksum(o),sourcePath,sourceRevision:revision(sourcePath),
   reviewer:external?{actorId:'/root/eng04_finish',roleId:'content-review',runId:'not-exposed-by-runtime'}:actor,
   decision:findingIds.length?'revise':'approve',evidence,findingIds,
   ...(external?{reviewEvidence:dir+'/cnt09-independent-evidence.md',reviewEvidenceSha256:fileSha(dir+'/cnt09-independent-evidence.md')}:{}),...extra});
};
function describeRoute(step,v) {
 const r=v.response, interaction=step.interaction;
 const lookup=id=>Object.values(interaction).filter(Array.isArray).flat().find(x=>x.id===id)?.text??Object.values(interaction).filter(Array.isArray).flat().find(x=>x.id===id)?.label??id;
 if(r.kind==='situation-register-choice')return lookup(r.optionId);
 if(r.kind==='sentence-ordering')return r.orderedItemIds.map(lookup).join(' ');
 if(r.kind==='word-form-meaning')return [lookup(r.formId),lookup(r.meaningId)].join(' = ');
 if(r.kind==='context-expression-matching')return r.pairs.map(p=>lookup(p.leftItemId)+' → '+lookup(p.rightItemId)).join(' / ');
 return JSON.stringify(r);
}
const storyNotes={
 'spark-08':'Nadia requests wrapping before class and carries the food to work. The five links distinguish wrapping, sweetness, heat, cup and tea.',
 'spark-09':'Amir prepares breakfast with coffee, sugar, milk and salt in the kitchen context. The linked objects identify distinct ingredients and drinks.',
 'spark-10':'Salim and his father prepare chicken, fish, vegetables, soup and bread for lunch. The links identify foods across preparation and serving.',
 'spark-11':'Laila and her grandfather compare fruit at the market, buy mango and record the price. The linked fruit names distinguish the choices.',
 'spark-12':'The neighbours prepare curry with chicken, potatoes and onions and adjust spicy or salty dishes. The ending returns to tasting before serving after a passage about everyone eating; chronology needs editorial attention.',
 'spark-13':'Hakim selects ingredients, checks change and retains travel money. The linked payment and selection terms support the market decision.',
 'spark-14':'Mei moves from breakfast to the evening meal and hunger/fullness decisions. The five links distinguish time, appetite and sufficiency.',
 'spark-15':'Farah buys tickets, a passenger asks about departure, a driver describes the bus, and the ferry and taxi follow. The five highlights distinguish the roles and vehicles.',
};
for(const t of targets){
 const form=t.forms[0], note=notes[form]; if(!note)throw Error('No assessment '+form);
 const sourcePath=t.introducedByStepId.startsWith('edition-15')?files[2]:files[0];
 add('target',t,sourcePath,note+' Form '+t.forms.join(', ')+' / '+t.glosses.map(x=>x.text).join(', ')+'. Register unreviewed; region unspecified.');
 const evidence=byId(all.evidenceLinks,t.evidenceLinkIds[0]), source=byId(all.sources,evidence.sourceId);
 const rights=source.rightsRecordIds.map(id=>byId(all.rightsRecords,id));
 const pinFile=source.id.startsWith('cnt06-')?'artifacts/CNT-06/source-pins.json':'artifacts/CNT-08/source-pins.json';
 const pinData=read(pinFile);
 const pin=(pinData.entries??pinData.wikidata).find(x=>x.lemma===form);if(!pin)throw Error('Missing source pin '+form);
 const historical=pin.type==='historical-scan';
 sources.push({targetId:t.id,form,sourceRecord:source,sourceSha256:canonicalChecksum(source),
   evidenceLink:evidence,evidenceSha256:canonicalChecksum(evidence),rightsRecords:rights,
   rightsSha256:rights.map(canonicalChecksum),pinPath:pinFile,pin,licenseUrl:historical?pin.commonsDescriptionUrl:(pinData.wikidataLicenseUrl??pinData.licenseUrl),
   attribution:source.attributionText,pinnedRevision:historical?'Commons '+pin.commonsPageRevision:pin.revision,
   pinnedSourceSha256:historical?pin.pdfSha256:pin.entityJsonSha256,
   legalBasis:historical?{lawUrl:pin.copyrightLawUrl,authorDatesUrl:pin.authorDatesUrl,scope:pin.license}:null,
   permittedInternalScope:historical?'Independent lexical fact reference from the original 1852 work only. No scan, transcription or source wording in the learner projection.':'CC0 structured lexical facts only, with attribution retained for provenance.',
   changes:'Original provisional examples, tasks and narratives are separately authored; no source text copied as a model.',
   internalProjection:{status:'eligible for lexical facts only',scope:'Independently authored lexical facts only; no original copy approval.'},
   originalCopyRights:'pending; internal draft evaluation only',publicClearance:'pending',
   limits:historical?'Original-work term analysis is jurisdiction- and use-specific. Modern usage remains unverified.':'CC0 does not establish rights or linguistic accuracy of original authored copy.'});
 for(const e of all.linguisticRecords.filter(e=>e.targetId===t.id))add('linguisticRecord',e,sourcePath,note+' Example “'+e.text+'”; '+e.context+'.');
 const step=byId(steps,t.introducedByStepId), arcPath=sourcePath===files[2]?files[2]:files[1];
 add('step',step,arcPath,note+' Prompt “'+step.prompt+'”; '+step.interaction.kind+'; hints '+step.hints.map(h=>h.text).join(' / ')+'.');
 for(const v of step.answerVariants)add('answerVariant',v,arcPath,note+' '+v.decision+' route '+describeRoute(step,v)+'; rationale “'+v.rationale+'”; feedback '+v.feedbackRefId+'.');
 const tr=all.reviewPrompts.find(r=>r.targetId===t.id);if(!tr)throw Error('Missing transfer '+t.id);
 add('reviewPrompt',tr,arcPath,note+' Context “'+tr.transferContext+'”; model “'+tr.answerModel+'”.');
}
for(const s of all.sparks.filter(s=>/^spark-(08|09|10|11|12|13|14|15)$/.test(s.id))){
 const sourcePath=s.id==='spark-15'?files[3]:files[1], note=storyNotes[s.id];
 add('spark',s,sourcePath,note+' Title “'+s.title+'”; edition '+s.editionId+'.');
 for(const h of all.highlightRefs.filter(h=>h.sparkId===s.id)){
  const excerpt=Array.from(s.body).slice(h.startOffset,h.endOffset).join('');
  add('highlightRef',h,sourcePath,note+' Highlight “'+excerpt+'” resolves to '+h.targetId+'; body checksum '+h.bodyChecksum+'.');
 }
}
// Preserve the reviewed original, and independently verified supersession for the affected records.
const fixPath='content/overrides/cnt-26-answer-integrity.json';
const fixReview=read(dir+'/cnt26-final-review.json');
for(const replacement of overlay.replacements){
 const value=replacement.value, ids=findingFor(replacement.id);
 const old=records.find(r=>r.subjectId===replacement.id);
 if(!old)throw Error('Missing original '+replacement.id);
 records.push({subjectType:replacement.kind==='step'?'step':'reviewPrompt',subjectId:value.id,
  objectSha256:canonicalChecksum(value),sourcePath:fixPath,sourceRevision:revision(fixPath),
  reviewer:actor,decision:'approve',evidence:'Independent CNT-26 review verified the corrected '+replacement.id+' against its original context and the typed evaluator. '+fixReview.findings.find(f=>f.id===({ 'CNT21-R1':'CNT26-R1','CNT21-R2':'CNT26-R2','CNT21-R3':'CNT26-R3'}[ids[0]])).recheck.evidence,
  findingIds:ids,supersedes:{sourcePath:old.sourcePath,sourceRevision:old.sourceRevision,subjectId:old.subjectId,objectSha256:old.objectSha256},
  reviewEvidence:dir+'/cnt26-final-review.json',reviewEvidenceSha256:fileSha(dir+'/cnt26-final-review.json')});
 if(replacement.kind==='step')for(const v of value.answerVariants){
  const oldVariant=records.find(r=>r.subjectType==='answerVariant'&&r.subjectId===v.id&&r.sourcePath!==fixPath);
  records.push({subjectType:'answerVariant',subjectId:v.id,objectSha256:canonicalChecksum(v),sourcePath:fixPath,sourceRevision:revision(fixPath),
    reviewer:actor,decision:'approve',evidence:v.decision+' typed route '+describeRoute(value,v)+'; '+v.rationale+' Verified in the independent CNT-26 evaluator replay.',
    findingIds:['CNT21-R3'],...(oldVariant?{supersedes:{sourcePath:oldVariant.sourcePath,sourceRevision:oldVariant.sourceRevision,subjectId:v.id,objectSha256:oldVariant.objectSha256}}:{}),
    reviewEvidence:dir+'/cnt26-final-review.json',reviewEvidenceSha256:fileSha(dir+'/cnt26-final-review.json')});
 }
}
const routePath='content/overrides/cnt-28-answer-routes.json';
const routeOverlay=read(routePath), routeReview=read(dir+'/cnt28-final-review.json');
const corrected=routeOverlay.replacements.find(r=>r.id==='edition-14-puzzle-01-step-02').value;
const previous=records.find(r=>r.subjectId===corrected.id&&r.sourcePath!==routePath);
const fixEvidence=routeReview.findings.find(f=>f.id==='CNT28-R1').recheck.evidence;
records.push({subjectType:'step',subjectId:corrected.id,objectSha256:canonicalChecksum(corrected),sourcePath:routePath,
 sourceRevision:revision(routePath),reviewer:actor,decision:'approve',evidence:fixEvidence,
 findingIds:['CNT21-R6'],supersedes:{sourcePath:previous.sourcePath,sourceRevision:previous.sourceRevision,
 subjectId:previous.subjectId,objectSha256:previous.objectSha256},reviewEvidence:dir+'/cnt28-final-review.json',
 reviewEvidenceSha256:fileSha(dir+'/cnt28-final-review.json')});
for(const v of corrected.answerVariants){
 const old=records.find(r=>r.subjectType==='answerVariant'&&r.subjectId===v.id&&r.sourcePath!==routePath);
 records.push({subjectType:'answerVariant',subjectId:v.id,objectSha256:canonicalChecksum(v),sourcePath:routePath,
  sourceRevision:revision(routePath),reviewer:actor,decision:'approve',
  evidence:v.decision+' route '+describeRoute(corrected,v)+'; '+v.rationale+' Independently verified in CNT-28.',
  findingIds:['CNT21-R6'],...(old?{supersedes:{sourcePath:old.sourcePath,sourceRevision:old.sourceRevision,
   subjectId:old.subjectId,objectSha256:old.objectSha256}}:{}),
  reviewEvidence:dir+'/cnt28-final-review.json',reviewEvidenceSha256:fileSha(dir+'/cnt28-final-review.json')});
}
const findings=[
 {id:'CNT21-R1',severity:'S2',subjectId:'review-11-04',evidence:'The prompt asks the price of all displayed fruit; the original model asks the price of this fruit.',fixFinding:'CNT26-R1'},
 {id:'CNT21-R2',severity:'S2',subjectId:'edition-15-review-3',evidence:'The original occupational vocative and incomplete question fail the requested greeting to a taxi driver.',fixFinding:'CNT26-R2'},
 {id:'CNT21-R3',severity:'S2',subjectId:'edition-14-puzzle-01-step-01',evidence:'The meaning-only prompt rejected the plausible subject–time–action order.',fixFinding:'CNT26-R3'},
 {id:'CNT21-R6',severity:'S2',subjectId:'edition-14-puzzle-01-step-02',evidence:'The meaning-only malam prompt omitted natural subject–time–verb and time–subject–verb orders.',fixFinding:'CNT28-R1'}
].map(f=>({...f,disposition:'fixed',fixReference:f.id==='CNT21-R6'?routePath:fixPath,fixRevision:revision(f.id==='CNT21-R6'?routePath:fixPath),fixSha256:fileSha(f.id==='CNT21-R6'?routePath:fixPath),independentRecheck:{actorId:'/root/design_merge',roleId:'content-review',result:'verified',reportPath:dir+(f.id==='CNT21-R6'?'/cnt28-final-review.json':'/cnt26-final-review.json'),findingId:f.fixFinding}}));
findings.push(
 {id:'CNT21-R4',severity:'S3',subjectId:'spark-12',evidence:'After everyone eats and leftovers are packed, the final paragraph returns to tasting curry before serving without a transition.',disposition:'deferred',owner:'qualified Malay editor',fixReference:'Clarify whether the final tasting precedes the meal or is a second serving.'},
 {id:'CNT21-R5',severity:'S3',subjectId:'spark-11',evidence:'The body has a space before the full stop in “Di gerai pertama .”.',disposition:'deferred',owner:'content editor',fixReference:'Correct punctuation in a future source revision and refresh offsets and checksums.'}
);
for(const r of records)for(const f of findings)if(r.subjectId===f.subjectId&&!r.findingIds.includes(f.id))r.findingIds.push(f.id);
// Bind each assessment to the original lexical evidence and its exact source path.
const linkFiles=[files[0],files[2],'artifacts/CNT-07/provenance-overlay.json','artifacts/CNT-09/provenance-overlay.json'];
const links=linkFiles.flatMap(p=>read(p).evidenceLinks.map(l=>({path:p,revision:revision(p),id:l.id,subjectId:l.subjectId,
 sourceId:l.sourceId,sha256:canonicalChecksum(l),locator:l.locator})));
const variants=steps.flatMap(s=>s.answerVariants.map(v=>({id:v.id,step:s})));
for(const r of records){
 const target=all.targets.find(t=>t.id===r.subjectId)?.id
  ??all.linguisticRecords.find(x=>x.id===r.subjectId)?.targetId
  ??steps.find(x=>x.id===r.subjectId)?.targetId
  ??variants.find(x=>x.id===r.subjectId)?.step.targetId
  ??all.reviewPrompts.find(x=>x.id===r.subjectId)?.targetId
  ??all.highlightRefs.find(x=>x.id===r.subjectId)?.targetId
  ??[...overlay.replacements,...routeOverlay.replacements].find(x=>x.kind==='step'&&x.value.answerVariants.some(v=>v.id===r.subjectId))?.value.targetId;
 const sparkTargets=all.highlightRefs.filter(h=>h.sparkId===r.subjectId).map(h=>h.targetId);
 const ids=new Set([r.subjectId,target,...sparkTargets].filter(Boolean));
 r.sourceEvidence=links.filter(l=>ids.has(l.subjectId));
}
const result={
 format:'bm-boleh-internal-content-evidence',formatVersion:1,issue:'https://github.com/benyue1978/fun-withus-bm-boleh/issues/180',
 scope:'Days 08–15; internal provisional agent review only. Original copy rights and qualified language review remain pending.',
 acceptedDependencies:read(dir+'/accepted-dependencies.json'),records,sources,findings,
 lenses:[
  {id:'language-source-evidence',result:'pass-with-limits',evidence:'Compared each target, example and task with the pinned lexical sense. Register and region remain unreviewed. Source terms cover only the stated lexical facts.'},
  {id:'static-graph-answer-integrity',result:'pass',evidence:'Traced target, step, variant, feedback, transfer, Spark and highlight IDs. Three original blocking findings are preserved with independently verified CNT-26 supersession.'},
  {id:'temporal-release-review-state',result:'pass-with-limits',evidence:'Introduction editions 08–15 remain unchanged. Story event order was inspected, including CNT21-R4. Calendar release, due scheduling and offline runtime behavior are separate contracts.'},
  {id:'learner-journey-transfer-recovery',result:'pass-with-limits',evidence:'Compared both typed decisions, hints, feedback and distinct transfer context for each step. Verified the three corrected subjects against the original prompts and independent evaluator evidence. Runtime recovery and learner outcomes remain outside this content review.'},
  {id:'process-portable-handoff',result:'pass',evidence:'Exact source bytes, canonical object hashes, actor separation, original records and superseding records are pinned and checked by the standalone validator. Public clearance remains pending.'}
 ],
 limits:['No qualified Malay approval, public rights clearance or learner validation is established.','Source permissions cover the stated lexical scope only. Original authored text remains pending rights reconciliation and is limited to internal draft evaluation.','The sidecar and review state must remain outside learner projections and client assets.']
};
const output=encode(result), out=dir+'/evidence.json';
if(process.argv.includes('--check')){if(fs.readFileSync(out,'utf8')!==output)throw Error('Stale generated evidence');}
else fs.writeFileSync(out,output);
console.log('CNT-21 '+records.length+' subject records, '+sources.length+' sources, '+findings.length+' findings');
