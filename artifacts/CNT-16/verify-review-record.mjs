import assert from 'node:assert/strict';
import console from 'node:console';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import Ajv2020 from 'ajv/dist/2020.js';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const review=read('artifacts/CNT-16/review.json'), manifest=read('artifacts/CNT-16/author-manifest.json');
const validate=new Ajv2020({strict:false}).compile(read('content/reviews/review-report.schema.json'));
assert(validate(review),JSON.stringify(validate.errors));
assert.equal(review.content.sha256,sha(review.content.path));
assert.equal(review.author.actorId,manifest.actorId);
assert.notEqual(review.author.actorId,review.reviewer.actorId);
assert.equal(review.verdict,'pass');
assert.deepEqual(review.dependencies,manifest.dependencies);
for(const p of [review.schema,review.authorSkill,review.reviewerSkill])assert.equal(sha(p.path),p.sha256);
for(const f of review.findings){
 assert.equal(f.recheck.contentSha256,review.content.sha256);
 if(['S1','S2'].includes(f.severity)){
  assert.equal(f.disposition,'fixed');assert.equal(f.recheck.result,'verified');
  assert.notEqual(f.recheck.actorId,review.author.actorId);
 }
}
for(const f of manifest.reviewFindings){
 const r=review.findings.find(x=>x.id===f.id);assert(r);
 assert.equal(f.disposition,r.disposition==='fixed'&&r.recheck.result==='verified'?'fixed-verified':r.disposition);
}
const evidence=read('artifacts/CNT-16/template-balance-recheck.json');
assert.equal(evidence.capstoneSha256,review.content.sha256);
assert.equal(evidence.overlaySha256,sha('content/overrides/cnt-19-template-balance.json'));
assert.deepEqual(evidence.counts,read('artifacts/CNT-16/verification.json').templateCounts);
assert.equal(evidence.puzzles,30);assert.equal(evidence.steps,150);
assert.equal(evidence.uniqueTargets,140);assert.equal(evidence.uniqueFirstTransfers,140);
assert.equal(evidence.newFirstTransfers,0);
console.log('Independent review, findings and integrated template evidence verified');
