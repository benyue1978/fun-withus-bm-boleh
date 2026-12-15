import process from 'node:process';
import console from 'node:console';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {canonicalChecksum as hash} from '../../scripts/canonical-content.mjs';
const dir='artifacts/CNT-24';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const inputs=read(dir+'/inputs.json'), dependencies=read(dir+'/dependencies.json'), fix=read(dir+'/fix.json');
for(const [p,pin] of Object.entries(inputs.files)) assert.equal(sha(p),pin.sha256,p);
const notes=read(dir+'/observations.json'), sparkNotes=read(dir+'/spark-observations.json');
const findings=read(dir+'/findings.json');
let effectiveGraph=null;
if(fix.acceptedMainRevision) {
  assert.equal(sha(fix.overlayPath),fix.overlaySha256);
  assert.equal(sha(fix.reviewPath),fix.reviewSha256);
  assert(fix.recheck?.result==='verified' && fix.recheck.actorId===reviewerActor());
  const {applyAnswerRoutes}=await import('../../artifacts/CNT-28/apply.mjs');
  const {originalGraph}=await import('../../artifacts/CNT-28/graph.mjs');
  effectiveGraph=applyAnswerRoutes(originalGraph(),read(fix.overlayPath));
}
function reviewerActor() { return '/root/eng04_finish'; }
const graph=read('content/drafts/cnt-16-capstones.json'), sparks=read('content/drafts/cnt-17-sparks.json');
const refs=read('artifacts/CNT-16/source-references.json');
const reviewer={actorId:'/root/eng04_finish',roleId:'content-review',runId:'not-exposed-by-runtime'};
const records=[],sources=[],reuse=[];
const path16='content/drafts/cnt-16-capstones.json',path17='content/drafts/cnt-17-sparks.json';
const add=(type,obj,path,evidence,sourceIds,blocked=false)=>records.push({
  subjectType:type,subjectId:obj.id,objectSha256:hash(obj),sourcePath:path,
  sourceRevision:inputs.files[path].revision,sourceFileSha256:inputs.files[path].sha256,
  reviewer,decision:blocked?'revise':'approve',evidence,sourceIds,
  findingIds:blocked?['CNT24-R1']:['CNT24-R2'],
  original:{id:obj.id,sha256:hash(obj)},
  originalEditorial:read(path).editorialReviews.filter(e=>e.subjectId===obj.id).map(e=>({record:e,sha256:hash(e)})),
  originalEvidence:read(path).evidenceLinks.filter(e=>e.subjectId===obj.id ||
    (type==='puzzle' && obj.stepIds.includes(e.subjectId)) ||
    (type==='highlight' && e.subjectId===obj.sparkId)).map(e=>({record:e,sha256:hash(e)})),
  superseding:null
});
const dependencyData=new Map();
for(const [issue,pin] of Object.entries(dependencies)) {
  if(!pin.acceptedMainRevision) continue;
  assert.equal(sha(pin.path),pin.sha256,issue);
  const data=read(pin.path);
  dependencyData.set(issue,{pin,data,records:data.records ?? data.subjects});
  assert(Array.isArray(dependencyData.get(issue).records),issue);
}
const dependencyFor={
  'lex-bm-tiket-001':'180','lex-bm-pemandu-001':'180','lex-bm-harga-001':'179',
  'lex-bm-bayar-001':'180','lex-bm-bilik-001':'179','lex-bm-klinik-001':'192',
  'lex-bm-ubat-001':'192','lex-bm-suhu-001':'182','lex-bm-pemeriksaan-001':'182','lex-bm-saiz-001':'192'
};
for(const ref of refs) {
  const g=read(ref.graphPath),target=g.targets.find(t=>t.id===ref.targetId);
  assert(target && target.forms.includes(ref.pin.lemma));
  const source=g.sources.find(s=>s.id===ref.sourceId), right=g.rightsRecords.find(r=>r.id===ref.rightsId);
  assert(source && right && source.rightsRecordIds.includes(right.id));
  assert.equal(source.canonicalUrl,ref.pin.url);
  assert.equal(right.status,'eligible'); assert(right.permittedUses.includes('structured lexical facts'));
  const pinFile=read(ref.pinPath);
  assert(JSON.stringify(pinFile).includes(ref.pin.entityJsonSha256));
  const transferPath=Object.keys(inputs.files).find(p=>p.startsWith('content/drafts/') &&
    read(p).reviewPrompts?.some(r=>r.targetId===target.id));
  assert(transferPath,target.id);
  const transfer=read(transferPath).reviewPrompts.find(r=>r.targetId===target.id);
  const examples=g.linguisticRecords.filter(l=>l.targetId===target.id); assert.equal(examples.length,2);
  const issue=dependencyFor[target.id], dep=dependencyData.get(issue);
  const objects=[[target,ref.graphPath],...examples.map(l=>[l,ref.graphPath]),[transfer,transferPath]];
  const objectRefs=objects.map(([obj,path])=>{
    const original={id:obj.id,sha256:hash(obj),path,revision:inputs.files[path].revision};
    if(!dep) return {...original,review:{status:'pending',issue:Number(issue)}};
    const record=dep.records.find(r=>r.subjectId===obj.id &&
      (r.objectSha256 ?? r.contentSha256 ?? r.sha256)===original.sha256);
    assert(record,'missing '+obj.id+' in '+issue);
    assert.equal(record.objectSha256 ?? record.contentSha256 ?? record.sha256,original.sha256,obj.id);
    assert.equal(record.sourcePath ?? record.path,path,obj.id);
    const actor=record.reviewer?.actorId ?? record.actorId;
    const originNumber=path.match(/cnt-(\d+)-/)[1];
    const author=read('artifacts/CNT-'+originNumber+'/author-manifest.json').actorId;
    assert(actor && actor!==author,obj.id);
    if(record.authorId) assert.equal(record.authorId,author,obj.id);
    let effectiveReview=null;
    if(record.decision==='revise') {
      const effective=dep.records.find(r=>r.supersedes?.subjectId===obj.id &&
        r.supersedes.objectSha256===original.sha256 && r.decision==='approve');
      assert(effective && effective.reviewEvidence,obj.id+' unresolved');
      effectiveReview={recordSha256:hash(effective),sourcePath:effective.sourcePath,
        objectSha256:effective.objectSha256,actorId:effective.reviewer.actorId,
        reviewEvidence:effective.reviewEvidence,reviewEvidenceSha256:effective.reviewEvidenceSha256};
    } else assert(['approve','provisional-internal'].includes(record.decision),obj.id);
    return {...original,review:{status:'bound',issue:Number(issue),path:dep.pin.path,
      acceptedMainRevision:dep.pin.acceptedMainRevision,fileSha256:dep.pin.sha256,
      recordSha256:hash(record),actorId:actor,roleId:record.reviewer?.roleId ?? record.roleId,
      runId:record.reviewer?.runId ?? record.runId,decision:record.decision,effectiveReview}};
  });
  reuse.push({targetId:target.id,targetSha256:hash(target),sourceId:source.id,objects:objectRefs,
    relation:'Capstone reuses the existing target and first transfer without introducing a new target or first transfer.'});
  let permissionEvidence=null;
  if(dep) {
    const permission=dep.data.sources.find(s=>(s.sourceId ?? s.id ?? s.sourceRecord?.id ?? s.sourceObject?.id ?? s.source?.id)===source.id);
    assert(permission,source.id+' missing permission evidence');
    assert.equal(permission.pin.revision,ref.pin.revision);
    assert.equal(permission.pin.sense,ref.pin.sense);
    assert.equal(permission.pin.entityJsonSha256,ref.pin.entityJsonSha256);
    permissionEvidence={path:dep.pin.path,acceptedMainRevision:dep.pin.acceptedMainRevision,
      fileSha256:dep.pin.sha256,recordSha256:hash(permission)};
  }
  sources.push({sourceId:source.id,sourcePath:ref.graphPath,sourceRevision:inputs.files[ref.graphPath].revision,
    source,sourceSha256:hash(source),originalRights:right,originalRightsSha256:hash(right),
    pinPath:ref.pinPath,pinFileSha256:inputs.files[ref.pinPath].sha256,pin:ref.pin,pinSha256:hash(ref.pin),
    licenseUrl:'https://www.wikidata.org/wiki/Wikidata:Licensing',attribution:right.attribution,
    permission:'structured-lexical-facts',scope:'CC0 structured lexical sense only, for internal candidate projection after dependency review. Original narrative, contexts and source-page prose excluded.',
    changes:'Original project contexts; no source prose copied.',publicClearance:'not-established',
    permissionGate:dep?'dependency-bound':'pending',permissionEvidence,dependencyIssue:Number(issue)});
}
for(const p of graph.puzzleInstances) {
  const ids=p.targetIds.map(id=>sources[refs.findIndex(r=>r.targetId===id)].sourceId);
  const blocked=p.id==='edition-30-puzzle-01';
  add('puzzle',p,path16,'Five ordered matching steps reuse the edition targets. '+(blocked?'Step 05 has an unresolved blue-shirt intent mismatch.':'Each accepted pair matches its stated purpose.'),ids,blocked);
  for(const s of p.steps) {
    const sid=refs.find(r=>r.targetId===s.targetId).sourceId;
    const note=notes[s.id]; assert(note);
    const blocked=s.id==='edition-30-puzzle-01-step-05';
    add('step',s,path16,note+' Hints '+s.hints.map(h=>h.text).join(' / '),[sid],blocked);
    const left=new Map(s.interaction.leftItems.map(i=>[i.id,i.text]));
    const right=new Map(s.interaction.rightItems.map(i=>[i.id,i.text]));
    for(const v of s.answerVariants) {
      const pairs=v.response.pairs.map(pair=>left.get(pair.leftItemId)+' → '+right.get(pair.rightItemId)).join(' | ');
      const feedback=s.feedbackMessages.find(f=>f.id===v.feedbackRefId); assert(feedback);
      add('answerVariant',v,path16,v.decision+': '+pairs+'. Feedback: '+feedback.text+'. '+note,[sid],blocked);
    }
  }
}
for(const spark of sparks.sparks) {
  const ids=[];
  for(const id of spark.highlightRefIds) {
    const h=sparks.highlightRefs.find(h=>h.id===id);
    const ref=refs.find(r=>r.targetId===h.targetId); assert(ref);
    const text=[...spark.body].slice(h.startOffset,h.endOffset).join('');
    assert.equal(text.toLowerCase(),ref.pin.lemma.toLowerCase()); ids.push(ref.sourceId);
    const snippet=[...spark.body].slice(Math.max(0,h.startOffset-24),h.endOffset+28).join('');
    add('highlight',h,path17,'“'+text+'” in “'+snippet+'” links to '+h.targetId+'. Lexical sense only.',[ref.sourceId]);
  }
  add('spark',spark,path17,sparkNotes[spark.id]+' Five NFC highlights checked. Narrative register remains unverified.',ids);
}
if(effectiveGraph) {
  const step=effectiveGraph.puzzleInstances.flatMap(p=>p.steps).find(s=>s.id==='edition-30-puzzle-01-step-05');
  const puzzle=effectiveGraph.puzzleInstances.find(p=>p.id==='edition-30-puzzle-01');
  assert.equal(step.interaction.rightItems.find(i=>i.id.endsWith('expression-2')).text,'Adakah baju itu berwarna biru?');
  for(const r of records.filter(r=>r.decision==='revise')) {
    const value=r.subjectType==='puzzle'?puzzle:r.subjectType==='step'?step:step.answerVariants.find(v=>v.id===r.subjectId);
    assert(value && value.id===r.subjectId);
    r.superseding={id:value.id,sha256:hash(value),sourcePath:fix.overlayPath,sourceFileSha256:fix.overlaySha256,
      acceptedMainRevision:fix.acceptedMainRevision,review:fix.recheck};
  }
}
const ready=Boolean(effectiveGraph && dependencyData.size===Object.keys(dependencies).length &&
  findings.every(f=>f.severity!=='S2'||f.disposition==='fixed'));
const result={format:'cnt24-internal-evidence-v1',issue:183,scope:'Days 29–30, internal provisional review only',
  status:ready?'provisional-internal':'blocked',qualifiedMalayEditor:false,learnerValidation:false,publicClearance:'not-established',
  inputs,dependencies,fix,findings,sources,reuse,records};
const output=JSON.stringify(result,null,2)+'\n';
if(process.argv.includes('--check')) assert.equal(readFileSync(dir+'/evidence.json','utf8'),output);
else writeFileSync(dir+'/evidence.json',output);
console.log('CNT-24',records.length,'new objects,',reuse.length,'reuse links,',dependencyData.size,'bound dependencies;',result.status);
