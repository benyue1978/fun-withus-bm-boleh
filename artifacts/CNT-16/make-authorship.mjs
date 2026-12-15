import { readFileSync, writeFileSync } from 'node:fs';
const graph=JSON.parse(readFileSync('content/drafts/cnt-16-capstones.json','utf8'));
const steps=graph.puzzleInstances.flatMap(p=>p.steps);
const items=[...steps.map(s=>({id:s.id,kind:'step'})),
 ...steps.flatMap(s=>s.answerVariants.map(v=>({id:v.id,kind:'answerVariant'})))]
 .map(x=>({...x,rightsStatus:'pending',editorialDecision:'not-reviewed'}));
writeFileSync('artifacts/CNT-16/authorship.json',JSON.stringify({
 actorId:'/root/content_ops02',roleId:'content-author',runId:'not-exposed-by-runtime',
 origin:'Original provisional synthesis copy. Reused target lexical references and rights are pinned separately.',
 permittedUses:['internal draft evaluation'],items,
 limits:'Original text remains pending rights reconciliation and qualified editorial review. No public release authorized.'
},null,2)+'\n');
