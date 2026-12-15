import console from 'node:console';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {canonicalChecksum as hash} from '../../scripts/canonical-content.mjs';
const dir='artifacts/CNT-22';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const draft=(n,kind)=>'content/drafts/cnt-'+String(n).padStart(2,'0')+'-'+kind+'.json';
const artifact=(n,name)=>'artifacts/CNT-'+String(n).padStart(2,'0')+'/'+name+'.json';
const input=read(dir+'/input-pins.json');
const objects=new Map(), expectedSources=new Map(), editorial=new Map();
function add(type,obj,path,author) {
  const key=type+':'+obj.id;
  assert(!objects.has(key),key);
  objects.set(key,{obj,path,author});
  editorial.set(key,read(path).editorialReviews.filter(e=>e.subjectId===obj.id));
}
for (const [path,pin] of Object.entries(input)) assert.equal(sha(readFileSync(path)),pin.sha256,path);
for (const n of [8,10,12]) {
  const path=draft(n,n===12?'arc4':'arc3'), g=read(path), author=read(artifact(n,'author-manifest')).actorId;
  const evidenceLinks=new Map(g.evidenceLinks.map(e=>[e.id,e]));
  for (const t of g.targets) {
    const day=Number(t.introducedByStepId.match(/edition-(\d+)/)[1]);
    if(day<16 || day>24) continue;
    const sid=evidenceLinks.get(t.evidenceLinkIds[0]).sourceId;
    const step=g.puzzleInstances.flatMap(p=>p.steps).find(s=>s.id===t.introducedByStepId);
    const transfer=g.reviewPrompts.find(r=>r.targetId===t.id);
    const examples=g.linguisticRecords.filter(l=>l.targetId===t.id);
    for(const obj of [t,...examples,step,...step.answerVariants,transfer]) expectedSources.set(obj.id,[sid]);
    add('target',t,path,author);
    for (const l of g.linguisticRecords.filter(l=>l.targetId===t.id)) add('linguisticRecord',l,path,author);
    assert.equal(step.targetId,t.id);
    add('step',step,path,author);
    for (const v of step.answerVariants) add('answerVariant',v,path,author);
    add('transfer',g.reviewPrompts.find(r=>r.targetId===t.id),path,author);
  }
}
for (const n of [9,11,13]) {
  const path=draft(n,'sparks'), x=read(path), author=read(artifact(n,'author-manifest')).actorId;
  const overlay=read(artifact(n,'provenance-overlay')).evidenceLinks;
  for (const s of x.sparks) {
    const day=Number(s.editionId.split('-')[1]);
    if(day<16 || day>24) continue;
    add('spark',s,path,author);
    assert.equal(s.body,s.body.normalize('NFC'));
    const sids=[];
    for (const [index,id] of s.highlightRefIds.entries()) {
      const h=x.highlightRefs.find(h=>h.id===id);
      assert.equal(h.bodyChecksum,sha(s.body));
      assert([...s.body].slice(h.startOffset,h.endOffset).join(''));
      const source=overlay.find(e=>e.id===s.evidenceLinkIds[index]).sourceId;
      sids.push(source); expectedSources.set(h.id,[source]);
      add('highlight',h,path,author);
    }
    expectedSources.set(s.id,sids);
  }
}
function validate(e) {
  assert.equal(e.format,'cnt22-internal-evidence-v1');
  assert.equal(e.publicClearance,'not-established');
  assert.equal(e.qualifiedMalayEditor,false);
  assert.equal(e.learnerValidation,false);
  assert.deepEqual(e.inputs,input);
  assert.deepEqual(e.baseline,read(dir+'/baseline.json'));
  assert(/^[a-f0-9]{40}$/.test(e.baseline.acceptedMainRevision));
  assert.equal(objects.size,369);
  assert.equal(e.records.length,objects.size,'complete subject coverage');
  const seen=new Set(), sourceIds=new Set(), findings=new Set(e.findings.map(f=>f.id));
  for (const s of e.sources) {
    assert(!sourceIds.has(s.sourceId)); sourceIds.add(s.sourceId);
    assert.equal(s.sourceObject.id,s.sourceId);
    assert.equal(s.sourceObjectSha256,hash(s.sourceObject));
    assert.equal(s.originalRightsSha256,hash(s.originalRights));
    assert.equal(s.originalRights.subjectId,s.sourceId);
    assert.equal(s.originalRights.status,'eligible');
    assert(s.originalRights.permittedUses.includes('structured lexical facts'));
    assert(s.originalRights.permittedUses.includes('learner-projection'));
    assert.equal(s.pinSha256,hash(s.pin));
    assert.equal(input[s.pinPath].revision,s.pinRevision);
    const pinned=read(s.pinPath).wikidata.find(p=>p.url===s.sourceObject.canonicalUrl);
    assert.deepEqual(s.pin,pinned,'pinned source '+s.sourceId);
    assert.equal(s.pin.url,s.sourceObject.canonicalUrl);
    assert.equal(s.licenseUrl,'https://www.wikidata.org/wiki/Wikidata:Licensing');
    assert.equal(s.publicClearance,'not-established');
    assert(s.permittedScope.includes('Structured lexical sense facts only'));
    const g=read(s.sourcePath);
    assert.deepEqual(s.sourceObject,g.sources.find(x=>x.id===s.sourceId));
    assert.deepEqual(s.originalRights,g.rightsRecords.find(x=>x.id===s.originalRights.id));
  }
  assert.equal(sourceIds.size,45);
  for (const r of e.records) {
    const key=r.subjectType+':'+r.subjectId, entry=objects.get(key);
    assert(entry,key); assert(!seen.has(key),key); seen.add(key);
    assert.equal(r.sourcePath,entry.path,key);
    assert.equal(r.sourceRevision,input[entry.path].revision,key);
    assert.equal(r.sourceFileSha256,input[entry.path].sha256,key);
    assert.equal(r.objectSha256,hash(entry.obj),key);
    assert(r.reviewer.actorId && r.reviewer.roleId==='content-review' && r.reviewer.runId,key);
    assert.notEqual(r.reviewer.actorId,entry.author,'author cannot review '+key);
    assert(['approve','revise','reject'].includes(r.decision),key);
    assert(typeof r.evidence==='string' && r.evidence.trim().length>20,key);
    assert(r.sourceIds?.length && r.sourceIds.every(id=>sourceIds.has(id)),key);
    assert.deepEqual(r.sourceIds,expectedSources.get(r.subjectId),key+' source mapping');
    assert.deepEqual((r.originalEditorial ?? []).map(o=>o.record),editorial.get(key),key+' editorial history');
    assert(r.findingIds?.every(id=>findings.has(id)),key);
    for (const original of r.originalEditorial ?? []) assert.equal(hash(original.record),original.sha256,key);
    assert.equal(r.original.id,r.subjectId,key);
    assert.equal(r.original.sha256,r.objectSha256,key);
    assert.equal(r.superseding,null,'No overrides in this batch');
  }
}
const evidence=read(dir+'/evidence.json');
validate(evidence);
// Negative checks exercise tamper, omission, self review and widened rights.
for (const mutate of [
  x=>x.records.pop(),
  x=>x.records[0].objectSha256='0'.repeat(64),
  x=>x.records[0].reviewer.actorId=objects.get(x.records[0].subjectType+':'+x.records[0].subjectId).author,
  x=>x.sources[0].originalRights.status='unknown'
]) {
  const copy=globalThis.structuredClone(evidence); mutate(copy); assert.throws(()=>validate(copy));
}
console.log('CNT-22 verified 369 subject records, 45 source records and 4 negative cases');
