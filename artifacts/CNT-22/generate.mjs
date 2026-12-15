import process from 'node:process';
import console from 'node:console';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { canonicalChecksum as hash } from '../../scripts/canonical-content.mjs';
import assert from 'node:assert/strict';

const dir = 'artifacts/CNT-22';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const sha = b => createHash('sha256').update(b).digest('hex');
const pins = read(dir + '/input-pins.json');
for (const [p, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(p)), pin.sha256, p);
const file = (n, kind) => 'content/drafts/cnt-' + String(n).padStart(2,'0') + '-' + kind + '.json';
const artifact = (n, name) => 'artifacts/CNT-' + String(n).padStart(2,'0') + '/' + name + '.json';
const graph = new Map([8,10,12].map(n => [n, read(file(n,n===12?'arc4':'arc3'))]));
const notes = new Map(readFileSync(dir+'/observations.tsv','utf8').trim().split('\n').map(line => {
  const i=line.indexOf('|'); assert(i>0); return [line.slice(0,i),line.slice(i+1)];
}));
const sparkNotes = read(dir+'/spark-observations.json');
const own = {actorId:'/root/eng04_finish',roleId:'content-review',runId:'not-exposed-by-runtime'};
const sources = new Map(), targetSource = new Map(), subjectSource = new Map(), records = [];
const editorialByPath = new Map();
for (const n of [8,9,10,11,12,13]) {
  const path=file(n,[9,11,13].includes(n)?'sparks':n===12?'arc4':'arc3');
  editorialByPath.set(path, read(path).editorialReviews);
}
const record = (subjectType, obj, path, evidence, sourceIds, reviewer=own) => ({
  subjectType, subjectId:obj.id, objectSha256:hash(obj), sourcePath:path,
  sourceRevision:pins[path].revision, sourceFileSha256:pins[path].sha256,
  reviewer, decision:'approve', evidence, sourceIds, findingIds:['CNT22-R1'],
  originalEditorial: (editorialByPath.get(path) ?? []).filter(e=>e.subjectId===obj.id).map(e=>({record:e,sha256:hash(e)})),
  original:{id:obj.id,sha256:hash(obj)}, superseding:null
});
for (const [n,g] of graph) {
  const pinPath=artifact(n,'source-pins'), pp=read(pinPath);
  const author=read(artifact(n,'author-manifest')).actorId;
  const path=file(n,n===12?'arc4':'arc3');
  for (const [index,t] of g.targets.entries()) {
    const form=t.forms[0], ev=g.evidenceLinks.find(e=>e.id===t.evidenceLinkIds[0]);
    const src=g.sources.find(s=>s.id===ev.sourceId);
    const right=g.rightsRecords.find(r=>r.id===src.rightsRecordIds[0]);
    const pin=pp.wikidata[index];
    assert.equal(pin.lemma,form); assert.equal(pin.url,src.canonicalUrl);
    assert.equal(pin.language,'Q9237'); assert.equal(right.status,'eligible');
    assert(right.permittedUses.includes('structured lexical facts') && right.permittedUses.includes('learner-projection'));
    const sourceRecord={
      sourceId:src.id, sourcePath:path, sourceRevision:pins[path].revision,
      sourceObject:src, sourceObjectSha256:hash(src), originalRights:right, originalRightsSha256:hash(right),
      pinPath, pinRevision:pins[pinPath].revision, pin, pinSha256:hash(pin),
      licenseUrl:'https://www.wikidata.org/wiki/Wikidata:Licensing',
      license:'CC0 1.0 structured Lexeme data', attribution:right.attribution,
      permittedScope:'Structured lexical sense facts only for internal candidate projection. Original prose, examples, register and source-page text are excluded.',
      changes:'No source text copied. Original authored contexts remain provisional.',
      publicClearance:'not-established', evidenceLink:ev
    };
    const inScope=Number(t.introducedByStepId.match(/edition-(\d+)/)[1])>=16;
    if (!inScope) continue;
    assert(!sources.has(src.id)); sources.set(src.id,sourceRecord); targetSource.set(t.id,src.id);
    const step=g.puzzleInstances.flatMap(p=>p.steps).find(s=>s.id===t.introducedByStepId);
    assert(step && step.targetId===t.id);
    const transfer=g.reviewPrompts.find(r=>r.targetId===t.id);
    assert(transfer && transfer.introducedByEditionId===t.introducedByStepId.split('-puzzle-')[0]);
    const examples=g.linguisticRecords.filter(l=>l.targetId===t.id);
    for (const obj of [t,...examples,step,...step.answerVariants,transfer]) subjectSource.set(obj.id,src.id);
    if (n===8) continue; // CNT-08 is delegated to a distinct reviewer.
    assert.notEqual(author,own.actorId);
    const note=notes.get(form); assert(note,form);
    const ids=[src.id];
    records.push(record('target',t,path,form+' = '+t.glosses[0].text+'; pinned '+pin.sense+' ('+pin.sourceGloss+'). '+note,ids));
    for (const l of examples) records.push(record('linguisticRecord',l,path,'Example “'+l.text+'”. '+note+' Lexical source does not validate this original sentence.',ids));
    records.push(record('step',step,path,'Prompt “'+step.prompt+'”. '+note+' Hints: '+step.hints.map(h=>h.level+': '+h.text).join(' / ')+'. Feedback: '+step.feedbackMessages.map(f=>f.text).join(' / ')+'.',ids));
    for (const v of step.answerVariants) {
      const response=v.response, it=step.interaction;
      let rendered;
      if(it.kind==='situation-register-choice') rendered=it.options.find(o=>o.id===response.optionId).label;
      else if(it.kind==='word-form-meaning') rendered=it.forms.find(o=>o.id===response.formId).text+' → '+it.meanings.find(o=>o.id===response.meaningId).text;
      else if(it.kind==='sentence-ordering') rendered=response.orderedItemIds.map(id=>it.items.find(o=>o.id===id).text).join(' ');
      else if(it.kind==='context-expression-matching') rendered=response.pairs.map(p=>it.leftItems.find(o=>o.id===p.leftItemId).text+' → '+it.rightItems.find(o=>o.id===p.rightItemId).text).join(' | ');
      else throw Error(it.kind);
      const fb=step.feedbackMessages.find(f=>f.id===v.feedbackRefId); assert(fb);
      records.push(record('answerVariant',v,path,v.decision+' response “'+rendered+'”; feedback “'+fb.text+'”. '+note,ids));
    }
    records.push(record('transfer',transfer,path,'New context “'+transfer.transferContext+'”; model “'+transfer.answerModel+'”. '+note+' Model is illustrative, with learner self-check for free text.',ids));
  }
}
for (const n of [9,11,13]) {
  const path=file(n,'sparks'), x=read(path), overlay=read(artifact(n,'provenance-overlay'));
  const author=read(artifact(n,'author-manifest')).actorId; assert.notEqual(author,own.actorId);
  for (const spark of x.sparks) {
    const day=Number(spark.editionId.split('-')[1]); if(day<16 || day>24) continue;
    const highlights=spark.highlightRefIds.map(id=>x.highlightRefs.find(h=>h.id===id));
    assert.equal(highlights.length,5);
    const ids=[];
    for (const [i,h] of highlights.entries()) {
      const sourceId=targetSource.get(h.targetId); assert(sourceId,h.targetId);
      const link=overlay.evidenceLinks.find(e=>e.id===spark.evidenceLinkIds[i]);
      assert.equal(link.sourceId,sourceId); assert.equal(link.subjectId,spark.id);
      const text=[...spark.body].slice(h.startOffset,h.endOffset).join('');
      assert.equal(h.bodyChecksum,sha(spark.body)); assert.equal(h.sparkId,spark.id);
      ids.push(sourceId);
      const snippet=[...spark.body].slice(Math.max(0,h.startOffset-24),Math.min([...spark.body].length,h.endOffset+28)).join('');
      records.push(record('highlight',h,path,'Highlight “'+text+'” occurs in “'+snippet+'”; linked to '+h.targetId+'. Lexical sense only.',[sourceId]));
    }
    records.push(record('spark',spark,path,sparkNotes[spark.id]+' Five linked highlights and body checksums checked. Narrative and register remain provisional.',ids));
  }
}
const delegatedPath=dir+'/delegated-review.json';
const delegated=read(delegatedPath);
for (const r of delegated) {
  assert.notEqual(r.reviewer.actorId,'/root/eng04_finish');
  assert.equal(r.sourcePath,file(8,'arc3'));
  assert.equal(r.sourceRevision,pins[r.sourcePath].revision);
  const sourceId=subjectSource.get(r.subjectId); assert(sourceId,r.subjectId);
  records.push({...r, subjectType:r.subjectType==='reviewPrompt'?'transfer':r.subjectType, sourceFileSha256:pins[r.sourcePath].sha256, sourceIds:[sourceId],
    original:{id:r.subjectId,sha256:r.objectSha256}, superseding:null,
    originalEditorial:(editorialByPath.get(r.sourcePath) ?? []).filter(e=>e.subjectId===r.subjectId)
      .map(e=>({record:e,sha256:hash(e)}))});
}
records.sort((a,b)=>a.subjectId.localeCompare(b.subjectId,'en'));
const result={
  format:'cnt22-internal-evidence-v1',issue:'https://github.com/benyue1978/fun-withus-bm-boleh/issues/181',
  scope:'Editions 16–24, provisional internal agent review only',
  hashMethod:'SHA-256 of UTF-8 canonical JSON using scripts/canonical-content.mjs; file hashes cover exact bytes',
  publicClearance:'not-established',qualifiedMalayEditor:false,learnerValidation:false,
  baseline:read(dir+'/baseline.json'), inputs:pins, sources:[...sources.values()].sort((a,b)=>a.sourceId.localeCompare(b.sourceId,'en')),
  findings:read(dir+'/findings.json'), records
};
const out=JSON.stringify(result,null,2)+'\n';
if(process.argv.includes('--check')) assert.equal(readFileSync(dir+'/evidence.json','utf8'),out,'Generated evidence differs');
else writeFileSync(dir+'/evidence.json',out);
console.log('CNT-22 evidence',records.length,'subjects,',sources.size,'source records');
