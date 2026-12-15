import assert from 'node:assert/strict';
import fs from 'node:fs';
import process from 'node:process';
import console from 'node:console';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';

const dir='artifacts/CNT-21';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const pins=read(dir+'/input-revisions.json');
const hasGit=spawnSync('git',['rev-parse','--is-inside-work-tree'],{encoding:'utf8'}).stdout?.trim()==='true';
for(const p of pins){
 assert.equal(sha(p.path),p.sha256,'Input bytes '+p.path);
 if(hasGit){
  const git=spawnSync('git',['show',p.revision+':'+p.path]);
  assert.equal(git.status,0,'Missing revision '+p.path);
  assert.equal(createHash('sha256').update(git.stdout).digest('hex'),p.sha256,'Revision bytes '+p.path);
 }
}
for(const d of read(dir+'/accepted-dependencies.json')){
 assert.equal(sha(d.path),d.sha256,'Accepted input '+d.task);
 if(hasGit){
  const git=spawnSync('git',['show',d.acceptedMergeRevision+':'+d.path]);
  assert.equal(git.status,0,'Accepted revision '+d.task);
  assert.equal(createHash('sha256').update(git.stdout).digest('hex'),d.sha256,'Accepted bytes '+d.task);
 }
}
const report=read(dir+'/cnt26-final-review.json');
const overlayPath='content/overrides/cnt-26-answer-integrity.json';
const overlay=read(overlayPath);
const routePath='content/overrides/cnt-28-answer-routes.json', routeOverlay=read(routePath);
const routeReport=read(dir+'/cnt28-final-review.json');
assert.equal(routeReport.content.sha256,sha(routePath));
assert.equal(routeReport.verdict,'pass');
assert.notEqual(routeReport.author.actorId,routeReport.reviewer.actorId);
assert.equal(sha(dir+'/cnt28-final-review.json'),sha('artifacts/CNT-28/review.json'));
assert(routeReport.findings.every(f=>f.severity!=='S2'||(f.disposition==='fixed'&&f.recheck.result==='verified')));
assert.equal(report.content.sha256,sha(overlayPath));
assert.equal(report.verdict,'pass');
assert.notEqual(report.author.actorId,report.reviewer.actorId);
assert.equal(sha(dir+'/cnt26-final-review.json'),sha('artifacts/CNT-26/review.json'));
assert(report.findings.every(f=>f.severity!=='S2'||(f.disposition==='fixed'&&f.recheck.result==='verified')));
const graphs=['content/drafts/cnt-06-target-graph.json','content/drafts/cnt-07-puzzles-sparks.json',
 'content/drafts/cnt-08-arc3.json','content/drafts/cnt-09-sparks.json'].map(read);
const collections={target:'targets',linguisticRecord:'linguisticRecords',step:'steps',answerVariant:'variants',
 reviewPrompt:'reviewPrompts',spark:'sparks',highlightRef:'highlightRefs'};
function sourceObjects(p){
 if(p===overlayPath||p===routePath)return [...(p===overlayPath?overlay:routeOverlay).replacements.flatMap(r=>[[r.kind==='step'?'step':'reviewPrompt',r.value],
  ...(r.kind==='step'?r.value.answerVariants.map(v=>['answerVariant',v]):[])])];
 const g=read(p), items=[];
 for(const [type,key] of Object.entries(collections)){
  const list=key==='steps'?(g.puzzleInstances??[]).flatMap(x=>x.steps):key==='variants'?
    (g.puzzleInstances??[]).flatMap(x=>x.steps.flatMap(s=>s.answerVariants)):(g[key]??[]);
  for(const o of list)items.push([type,o]);
 }
 return items;
}
function validate(e){
 assert.equal(e.formatVersion,1);
 const cache=new Map(), seen=new Set(), bySubject=new Map();
 for(const r of e.records){
  const key=r.sourcePath+'|'+r.subjectType+'|'+r.subjectId;
  assert(!seen.has(key),'Duplicate '+key);seen.add(key);
  if(!cache.has(r.sourcePath))cache.set(r.sourcePath,sourceObjects(r.sourcePath));
  const obj=cache.get(r.sourcePath).find(([t,o])=>t===r.subjectType&&o.id===r.subjectId)?.[1];
  assert(obj,'Missing object '+key);
  assert.equal(canonicalChecksum(obj),r.objectSha256,'Object hash '+key);
  assert.equal(pins.find(p=>p.path===r.sourcePath)?.revision,r.sourceRevision,'Revision '+key);
  assert(['approve','revise','reject'].includes(r.decision));
  assert(r.evidence.length>20 && r.reviewer.actorId && r.reviewer.roleId==='content-review' && r.reviewer.runId);
  const author=r.sourcePath.includes('cnt-06-')||r.sourcePath.includes('cnt-08-')?'/root/eng04_finish':
   r.sourcePath.includes('cnt-07-')?'/root/content_ops02':r.sourcePath.includes('cnt-09-')?'/root/design_merge':'/root';
  assert.notEqual(r.reviewer.actorId,author,'Self review '+key);
  if(r.reviewEvidence)assert.equal(sha(r.reviewEvidence),r.reviewEvidenceSha256,'Review evidence '+key);
  assert(r.sourceEvidence.length>0,'Missing source evidence '+key);
  for(const l of r.sourceEvidence){
   const obj=read(l.path).evidenceLinks.find(x=>x.id===l.id);
   assert(obj && obj.sourceId===l.sourceId && canonicalChecksum(obj)===l.sha256,'Source evidence '+l.id);
   assert.equal(pins.find(p=>p.path===l.path)?.revision,l.revision);
  }
  for(const id of r.findingIds)assert(e.findings.some(f=>f.id===id),'Unknown finding '+id);
  if(!bySubject.has(r.subjectId))bySubject.set(r.subjectId,[]);
  bySubject.get(r.subjectId).push(r);
 }
 const [g1,g2,g3,g4]=graphs, targets=[...g1.targets,...g3.targets].filter(t=>/^edition-(08|09|10|11|12|13|14|15)-/.test(t.introducedByStepId));
 assert.equal(targets.length,40);
 const steps=[...g2.puzzleInstances,...g3.puzzleInstances].flatMap(p=>p.steps);
 const require=(type,id)=>assert(bySubject.get(id)?.some(r=>r.subjectType===type),'Unreviewed '+type+' '+id);
 for(const t of targets){
  require('target',t.id);
  for(const l of [...g1.linguisticRecords,...g3.linguisticRecords].filter(l=>l.targetId===t.id))require('linguisticRecord',l.id);
  const s=steps.find(s=>s.id===t.introducedByStepId);assert(s);require('step',s.id);
  for(const v of s.answerVariants)require('answerVariant',v.id);
  const tr=[...g2.reviewPrompts,...g3.reviewPrompts].find(r=>r.targetId===t.id);assert(tr);require('reviewPrompt',tr.id);
 }
 const sparks=[...g2.sparks,...g4.sparks].filter(s=>/^spark-(08|09|10|11|12|13|14|15)$/.test(s.id));
 assert.equal(sparks.length,8);
 for(const s of sparks){
  require('spark',s.id);
  for(const h of [...g2.highlightRefs,...g4.highlightRefs].filter(h=>h.sparkId===s.id)){
   require('highlightRef',h.id);
   assert.equal(createHash('sha256').update(s.body).digest('hex'),h.bodyChecksum);
   assert(targets.some(t=>t.id===h.targetId));
   const t=targets.find(t=>t.id===h.targetId);
   assert(t.forms.some(f=>Array.from(s.body).slice(h.startOffset,h.endOffset).join('').toLocaleLowerCase('ms-MY')===f.toLocaleLowerCase('ms-MY')));
  }
 }
 assert.equal(e.sources.length,40);
 for(const s of e.sources){
  assert.equal(canonicalChecksum(s.sourceRecord),s.sourceSha256);
  assert.equal(canonicalChecksum(s.evidenceLink),s.evidenceSha256);
  assert.equal(s.evidenceLink.sourceId,s.sourceRecord.id);
  assert.equal(s.rightsRecords.length,s.rightsSha256.length);
  s.rightsRecords.forEach((r,i)=>{assert.equal(canonicalChecksum(r),s.rightsSha256[i]);assert.equal(r.status,'eligible');assert(r.permittedUses.includes('learner-projection'));});
  assert.equal(s.internalProjection.status,'eligible for lexical facts only');
  assert(s.licenseUrl&&s.attribution&&s.pinnedRevision&&s.pinnedSourceSha256&&s.permittedInternalScope);
  assert.equal(s.publicClearance,'pending');
 }
 for(const f of e.findings){
  if(f.severity==='S2'){
   assert.equal(f.disposition,'fixed');assert.equal(f.fixSha256,sha(f.fixReference));
   assert.equal(f.independentRecheck.result,'verified');
   assert.equal(f.independentRecheck.actorId,(f.fixReference===routePath?routeReport:report).reviewer.actorId);
   assert((f.fixReference===routePath?routeReport:report).findings.some(x=>x.id===f.fixFinding&&x.recheck.result==='verified'));
  }
 }
 for(const r of e.records.filter(r=>r.supersedes)){
  const old=bySubject.get(r.supersedes.subjectId)?.find(x=>x.sourcePath===r.supersedes.sourcePath&&x.objectSha256===r.supersedes.objectSha256);
  assert(old,'Missing superseded record '+r.subjectId);
 }
 for(const r of e.records.filter(r=>r.decision==='revise')){
  assert(e.records.some(x=>x.supersedes?.subjectId===r.subjectId&&x.supersedes.objectSha256===r.objectSha256&&x.decision==='approve'),
   'Unresolved subject '+r.subjectId);
 }
}
const evidence=read(dir+'/evidence.json');
validate(evidence);
if(process.argv.includes('--self-test')){
 const mutations=[
  x=>{x.records[0].objectSha256='0'.repeat(64);},
  x=>{x.records[0].reviewer.actorId='/root/eng04_finish';},
  x=>{x.records.shift();},
  x=>{x.records[0].sourceEvidence[0].sha256='0'.repeat(64);},
  x=>{x.sources[0].rightsRecords[0].status='unknown';},
  x=>{x.findings.find(f=>f.severity==='S2').disposition='open';},
  x=>{x.records.find(r=>r.supersedes).supersedes.objectSha256='0'.repeat(64);}
 ];
 for(const mutate of mutations){
  const copy=globalThis.structuredClone(evidence);mutate(copy);
  assert.throws(()=>validate(copy),undefined,'Negative fixture was accepted');
 }
 console.log('Passed '+mutations.length+' negative fixtures.');
}
console.log('Validated '+evidence.records.length+' records, '+evidence.sources.length+' source records; '+(hasGit?'Git and file pins':'archive file pins')+' verified.');
