import console from 'node:console';
import process from 'node:process';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {canonicalChecksum as hash} from '../../scripts/canonical-content.mjs';
const dir='artifacts/CNT-24',read=p=>JSON.parse(readFileSync(p,'utf8'));
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const input=read(dir+'/inputs.json'), graph=read('content/drafts/cnt-16-capstones.json'), sparks=read('content/drafts/cnt-17-sparks.json');
const evidence=read(dir+'/evidence.json'), refs=read('artifacts/CNT-16/source-references.json');
const objects=new Map(), expectedSources=new Map();
function add(type,obj,path,author) { const key=type+':'+obj.id; assert(!objects.has(key)); objects.set(key,{obj,path,author}); }
for(const p of graph.puzzleInstances) {
  add('puzzle',p,'content/drafts/cnt-16-capstones.json','/root/content_ops02');
  expectedSources.set(p.id,p.targetIds.map(id=>refs.find(r=>r.targetId===id).sourceId));
  assert.deepEqual(p.stepIds,p.steps.map(s=>s.id));
  assert.deepEqual(p.targetIds,p.steps.map(s=>s.targetId));
  for(const s of p.steps) {
    add('step',s,'content/drafts/cnt-16-capstones.json','/root/content_ops02');
    const sid=refs.find(r=>r.targetId===s.targetId).sourceId;
    expectedSources.set(s.id,[sid]);
    for(const v of s.answerVariants) {
      add('answerVariant',v,'content/drafts/cnt-16-capstones.json','/root/content_ops02');
      expectedSources.set(v.id,[sid]);
    }
    assert.notEqual(hash(s.answerVariants[0].response),hash(s.answerVariants[1].response));
  }
}
for(const s of sparks.sparks) {
  add('spark',s,'content/drafts/cnt-17-sparks.json','/root/design_merge');
  assert.equal(s.body,s.body.normalize('NFC'));
  const sparkSources=[];
  for(const id of s.highlightRefIds) {
    const h=sparks.highlightRefs.find(x=>x.id===id); assert(h && h.sparkId===s.id);
    assert.equal(h.bodyChecksum,createHash('sha256').update(s.body).digest('hex'));
    const ref=refs.find(r=>r.targetId===h.targetId);
    assert.equal([...s.body].slice(h.startOffset,h.endOffset).join('').toLowerCase(),ref.pin.lemma.toLowerCase());
    add('highlight',h,'content/drafts/cnt-17-sparks.json','/root/design_merge');
    expectedSources.set(h.id,[ref.sourceId]); sparkSources.push(ref.sourceId);
  }
  expectedSources.set(s.id,sparkSources);
}
function validate(e,ready=false) {
  assert.equal(e.format,'cnt24-internal-evidence-v1'); assert.deepEqual(e.inputs,input);
  assert.equal(e.qualifiedMalayEditor,false); assert.equal(e.learnerValidation,false);
  assert.equal(e.publicClearance,'not-established');
  for(const [p,pin] of Object.entries(input.files)) assert.equal(sha(p),pin.sha256,p);
  assert.equal(objects.size,44); assert.equal(e.records.length,44);
  const seen=new Set(),sourceIds=new Set(e.sources.map(s=>s.sourceId));
  assert.equal(sourceIds.size,10); assert.equal(e.reuse.length,10);
  for(const r of e.records) {
    const key=r.subjectType+':'+r.subjectId, entry=objects.get(key);
    assert(entry && !seen.has(key),key); seen.add(key);
    assert.equal(r.sourcePath,entry.path); assert.equal(r.sourceRevision,input.files[entry.path].revision);
    assert.equal(r.sourceFileSha256,input.files[entry.path].sha256);
    assert.equal(r.objectSha256,hash(entry.obj)); assert.notEqual(r.reviewer.actorId,entry.author);
    assert.equal(r.reviewer.roleId,'content-review'); assert(r.reviewer.runId);
    assert(r.evidence.length>20 && r.sourceIds.every(id=>sourceIds.has(id)));
    assert.deepEqual(r.sourceIds,expectedSources.get(r.subjectId),'Source mapping '+key);
    assert.equal(r.original.id,r.subjectId); assert.equal(r.original.sha256,r.objectSha256);
    const original=read(entry.path).editorialReviews.filter(x=>x.subjectId===r.subjectId);
    assert.deepEqual(r.originalEditorial.map(x=>x.record),original);
    for(const x of r.originalEditorial) assert.equal(hash(x.record),x.sha256);
    const originalEvidence=read(entry.path).evidenceLinks.filter(e=>e.subjectId===r.subjectId ||
      (r.subjectType==='puzzle' && entry.obj.stepIds.includes(e.subjectId)) ||
      (r.subjectType==='highlight' && e.subjectId===entry.obj.sparkId));
    assert.deepEqual(r.originalEvidence.map(x=>x.record),originalEvidence);
    for(const x of r.originalEvidence) assert.equal(hash(x.record),x.sha256);
    assert(r.findingIds.every(id=>e.findings.some(f=>f.id===id)));
    if(r.decision==='revise') assert(r.findingIds.includes('CNT24-R1'));
  }
  if(e.fix.acceptedMainRevision) {
    assert.equal(sha(e.fix.overlayPath),e.fix.overlaySha256);
    assert.equal(sha(e.fix.reviewPath),e.fix.reviewSha256);
    const overlay=read(e.fix.overlayPath), review=read(e.fix.reviewPath);
    assert.equal(review.content.sha256,e.fix.overlaySha256);
    assert.notEqual(review.author.actorId,review.reviewer.actorId);
    assert.notEqual(review.author.actorId,e.fix.recheck.actorId);
    const replacement=overlay.replacements.find(r=>r.id==='edition-30-puzzle-01-step-05');
    const original=graph.puzzleInstances.find(p=>p.id==='edition-30-puzzle-01');
    const effective=globalThis.structuredClone(original);
    const i=effective.steps.findIndex(s=>s.id===replacement.id);
    assert.equal(overlay.pins.find(p=>p.id===replacement.id).checksum,hash(effective.steps[i]));
    effective.steps[i]=replacement.value;
    assert.equal(replacement.value.interaction.rightItems.find(x=>x.id.endsWith('expression-2')).text,'Adakah baju itu berwarna biru?');
    for(const r of e.records.filter(r=>r.decision==='revise')) {
      const value=r.subjectType==='puzzle'?effective:r.subjectType==='step'?replacement.value:replacement.value.answerVariants.find(v=>v.id===r.subjectId);
      assert(value && r.superseding); assert.equal(r.superseding.sha256,hash(value));
      assert.equal(r.superseding.review.result,'verified');
    }
  }
  for(const s of e.sources) {
    const graph=read(s.sourcePath);
    assert.deepEqual(s.source,graph.sources.find(x=>x.id===s.sourceId));
    assert.deepEqual(s.originalRights,graph.rightsRecords.find(x=>x.id===s.originalRights.id));
    assert.equal(s.sourceSha256,hash(s.source)); assert.equal(s.originalRightsSha256,hash(s.originalRights));
    assert.equal(s.pinSha256,hash(s.pin)); assert.equal(s.source.canonicalUrl,s.pin.url);
    assert.equal(s.originalRights.status,'eligible'); assert(s.originalRights.permittedUses.includes('structured lexical facts'));
    assert.equal(s.publicClearance,'not-established'); assert.equal(s.licenseUrl,'https://www.wikidata.org/wiki/Wikidata:Licensing');
    if(s.permissionEvidence) {
      const p=s.permissionEvidence, dep=e.dependencies[String(s.dependencyIssue)];
      assert.equal(p.path,dep.path); assert.equal(sha(p.path),p.fileSha256);
      assert.equal(p.acceptedMainRevision,dep.acceptedMainRevision);
      const matched=read(p.path).sources.find(x=>(x.sourceId ?? x.id ?? x.sourceRecord?.id ?? x.sourceObject?.id ?? x.source?.id)===s.sourceId);
      assert(matched); assert.equal(hash(matched),p.recordSha256);
      assert.equal(matched.pin.revision,s.pin.revision); assert.equal(matched.pin.sense,s.pin.sense);
      assert.equal(matched.pin.entityJsonSha256,s.pin.entityJsonSha256);
    } else if(ready) assert.fail('Missing permission evidence '+s.sourceId);
  }
  for(const link of e.reuse) {
    assert(sourceIds.has(link.sourceId)); assert.equal(link.objects.length,4);
    for(const obj of link.objects) {
      const original=read(obj.path);
      const found=[...(original.targets??[]),...(original.linguisticRecords??[]),...(original.reviewPrompts??[])].find(x=>x.id===obj.id);
      assert(found); assert.equal(hash(found),obj.sha256); assert.equal(obj.revision,input.files[obj.path].revision);
      if(obj.review.status==='bound') {
        const dep=e.dependencies[String(obj.review.issue)];
        assert.equal(obj.review.path,dep.path); assert.equal(sha(dep.path),dep.sha256);
        assert.equal(obj.review.acceptedMainRevision,dep.acceptedMainRevision);
        const data=read(dep.path), records=data.records ?? data.subjects;
        const record=records.find(r=>r.subjectId===obj.id &&
          (r.objectSha256 ?? r.contentSha256 ?? r.sha256)===obj.sha256);
        assert(record); assert.equal(hash(record),obj.review.recordSha256);
        assert.equal(record.objectSha256 ?? record.contentSha256 ?? record.sha256,obj.sha256);
        assert.equal(record.sourcePath ?? record.path,obj.path);
        assert.equal(record.reviewer?.actorId ?? record.actorId,obj.review.actorId);
        const author=read('artifacts/CNT-'+obj.path.match(/cnt-(\d+)-/)[1]+'/author-manifest.json').actorId;
        assert.notEqual(record.reviewer?.actorId ?? record.actorId,author);
        if(record.decision==='revise') {
          const effective=records.find(r=>r.supersedes?.subjectId===obj.id &&
            r.supersedes.objectSha256===obj.sha256 && r.decision==='approve');
          assert(effective && obj.review.effectiveReview);
          assert.equal(hash(effective),obj.review.effectiveReview.recordSha256);
          assert.equal(effective.objectSha256,obj.review.effectiveReview.objectSha256);
          assert.equal(sha(effective.reviewEvidence),effective.reviewEvidenceSha256);
        }
      }
      if(ready) assert.equal(obj.review.status,'bound',obj.id);
    }
  }
  if(ready) {
    assert.equal(e.status,'provisional-internal');
    assert(e.fix.acceptedMainRevision && e.fix.overlaySha256 && e.fix.recheck);
    assert(e.findings.every(f=>f.severity!=='S2' || f.disposition==='fixed'));
    assert(Object.values(e.dependencies).every(d=>d.acceptedMainRevision && d.sha256));
    assert(e.records.every(r=>r.decision==='approve' || r.superseding?.review?.result==='verified'));
  }
}
validate(evidence,process.argv.includes('--ready'));
const mutations=[
  e=>e.records.pop(),
  e=>e.records[0].objectSha256='0'.repeat(64),
  e=>e.records[0].reviewer.actorId=objects.get(e.records[0].subjectType+':'+e.records[0].subjectId).author,
  e=>e.sources[0].originalRights.status='unknown',
  e=>e.findings.find(f=>f.id==='CNT24-R1').disposition='open',
  e=>e.dependencies['179'].acceptedMainRevision=null,
  e=>e.records.find(r=>r.superseding).superseding.sha256='0'.repeat(64)
];
for(const mutate of mutations) {
  const copy=globalThis.structuredClone(evidence); mutate(copy); assert.throws(()=>validate(copy,true));
}
console.log('CNT-24 verified 44 new objects, 10 reuse links and',mutations.length,'negative cases; status',evidence.status);
