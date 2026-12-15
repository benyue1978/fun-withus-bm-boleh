import { applyPuzzleBalance } from '../CNT-19/apply.mjs';
import process from 'node:process';
import console from 'node:console';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildEvaluationManifest } from '../../scripts/evaluation-manifest.mjs';
import { projectLearnerPack } from '../../scripts/learner-projection.mjs';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import { bindEvaluationManifest, evaluateResponse, typedResponseIdentity } from '../../src/domain/response-evaluator.ts';
import { countWords } from './word-count.mjs';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const sha = p => createHash('sha256').update(readFileSync(p)).digest('hex');
const graph = read('content/drafts/cnt-16-capstones.json');
const allocation = read('artifacts/CNT-16/allocation.json');
const refs = read('artifacts/CNT-16/source-references.json'), copy = read('artifacts/CNT-16/copy.json');
const previous = allocation.priorGraphs.map(read);
const targets = previous.flatMap(g => g.targets);
const promptPaths = ['cnt-03-puzzles-transfer','cnt-05-puzzles-sparks','cnt-07-puzzles-sparks']
 .map(n=>'content/drafts/'+n+'.json');
const prompts = [...previous, ...promptPaths.map(read)].flatMap(g => g.reviewPrompts ?? []);
assert.equal(targets.length, 140); assert.equal(new Set(targets.map(t=>t.id)).size, 140);
assert.equal(prompts.length, 140); assert.equal(new Set(prompts.map(p=>p.targetId)).size, 140);
assert.equal(graph.targets.length, 0); assert.equal(graph.reviewPrompts.length, 0);
assert.equal(graph.puzzleInstances.length, 2);
for (const [i, a] of allocation.steps.entries()) {
 const p=graph.puzzleInstances.find(p=>p.id===a.puzzleId), s=p.steps.find(s=>s.id===a.stepId);
 const ref=refs[i], origin=read(ref.graphPath), target=origin.targets.find(t=>t.id===s.targetId);
 assert(target && target.id===a.targetId && target.forms.includes(copy[i].form));
 assert(prompts.some(r=>r.targetId===target.id));
 assert.equal(ref.sourceId,a.sourceId);
 const source=origin.sources.find(x=>x.id===ref.sourceId), right=origin.rightsRecords.find(x=>x.id===ref.rightsId);
 assert(source && right && source.rightsRecordIds.includes(right.id) && right.status==='eligible');
 assert(right.permittedUses.includes('structured lexical facts'));
 assert.equal(source.canonicalUrl,ref.pin.url);
 const evidence=graph.evidenceLinks.find(e=>e.subjectId===s.id);
 assert.equal(evidence.sourceId,source.id);
 assert.equal(s.sequence,i%5+1); assert.equal(s.hints.map(h=>h.level).join(','),'1,2');
 const accepted=s.answerVariants.find(v=>v.decision==='accept'), rejected=s.answerVariants.find(v=>v.decision==='reject');
 assert(typedResponseIdentity(accepted.response)!==typedResponseIdentity(rejected.response));
 const left=new Map(s.interaction.leftItems.map(x=>[x.id,x.text])), rightItems=new Map(s.interaction.rightItems.map(x=>[x.id,x.text]));
 assert.deepEqual(accepted.response.pairs.map(x=>left.get(x.leftItemId)),copy[i].left);
 assert.deepEqual(accepted.response.pairs.map(x=>rightItems.get(x.rightItemId)),copy[i].right);
 assert(s.feedbackMessages.some(f=>f.id===accepted.feedbackRefId));
 assert(s.feedbackMessages.some(f=>f.id===rejected.feedbackRefId));
}
for (const p of graph.puzzleInstances) {
 assert.equal(p.steps.length,5); assert.deepEqual(p.stepIds,p.steps.map(s=>s.id));
 assert.deepEqual(p.targetIds,p.steps.map(s=>s.targetId));
}
// The evaluator requires a 30-puzzle projection. Surrounding fixture content is synthetic.
const pack=read('content/schema/fixtures/v1.2.0/valid-complete-pack.json').pack;
for (const [day,p] of graph.puzzleInstances.entries()) {
 const old=pack.puzzleInstances[28+day], version=pack.contentVersions.find(v=>v.entityType==='puzzle'&&v.entityId===old.id);
 version.entityId=p.id; version.checksum=canonicalChecksum(p);
 pack.editions[28+day].puzzleInstanceId=p.id; pack.puzzleInstances[28+day]=p;
}
const manifest=buildEvaluationManifest(pack);
pack.contentVersions.find(v=>v.entityType==='pack'&&v.entityId===pack.packId).checksum=manifest.contentRef.checksum;
const projection=projectLearnerPack(pack), bound=bindEvaluationManifest(manifest,projection);
assert(bound);
let routes=0;
for (const p of graph.puzzleInstances) for (const s of p.steps) for (const v of s.answerVariants) {
 const result=evaluateResponse(bound,{contentRef:manifest.contentRef,puzzleId:p.id,stepId:s.id,templateRef:p.templateRef,response:v.response});
 assert.deepEqual(result,{outcome:v.decision==='accept'?'accepted':'rejected',feedbackRefId:v.feedbackRefId}); routes++;
}
const projected=JSON.stringify(projection.puzzles.slice(28));
assert(!projected.includes('rationale') && !projected.includes('editorialReviewIds') && !projected.includes('sourceId'));
const priorPuzzles=[...previous, ...promptPaths.map(read)].flatMap(g=>g.puzzleInstances??[]);
assert.equal(priorPuzzles.length,28);
const templateCounts=[...priorPuzzles,...graph.puzzleInstances].reduce((c,p)=>{
 c[p.templateRef.id]=(c[p.templateRef.id]??0)+1; return c;
},{});
const baseTemplateCounts=templateCounts;
const overlay=read('content/overrides/cnt-19-template-balance.json');
const effective=applyPuzzleBalance({puzzleInstances:priorPuzzles,editorialReviews:
 [...previous,...promptPaths.map(read)].flatMap(g=>g.editorialReviews??[])},overlay);
const effectivePuzzles=[...effective.puzzleInstances,...graph.puzzleInstances];
const effectiveCounts=effectivePuzzles.reduce((c,p)=>{
 c[p.templateRef.id]=(c[p.templateRef.id]??0)+1; return c;
},{});
const wholePackTemplateBalance=Object.values(effectiveCounts).every(n=>n>=7&&n<=8);
assert(wholePackTemplateBalance);
const recheck=read('artifacts/CNT-16/template-balance-recheck.json');
assert.equal(recheck.overlaySha256,sha('content/overrides/cnt-19-template-balance.json'));
assert.equal(recheck.capstoneSha256,sha('content/drafts/cnt-16-capstones.json'));
assert.deepEqual(effectiveCounts,recheck.counts);
assert.equal(new Set(effectivePuzzles.map(p=>p.id)).size,30);
assert.equal(new Set(effectivePuzzles.flatMap(p=>p.steps.map(s=>s.id))).size,150);
const result={result:'pass',draftSha256:sha('content/drafts/cnt-16-capstones.json'),puzzles:2,steps:10,reusedTargets:10,
 baseTemplateCounts,templateCounts:effectiveCounts,wholePackTemplateBalance,newTargets:0,newFirstTransferPrompts:0,priorUniqueTargets:140,priorFirstTransferPrompts:140,typedRoutes:routes,
 wordCounts:graph.puzzleInstances.flatMap(p=>p.steps.map(s=>({stepId:s.id,prompt:countWords(s.prompt),
  hints:s.hints.map(h=>countWords(h.text)),feedback:s.feedbackMessages.map(f=>countWords(f.text))}))),
 scope:'Direct graph, source and target references checked against accepted graphs. Real evaluator uses an otherwise synthetic 30-puzzle projection. No Spark text is authored.'};
if (process.argv.includes('--write')) writeFileSync('artifacts/CNT-16/verification.json',JSON.stringify(result,null,2)+'\n');
console.log('Verified 10 reused targets, 0 new transfers and',routes,'typed routes');
