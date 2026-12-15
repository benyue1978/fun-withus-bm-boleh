import console from 'node:console';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { typedResponseIdentity } from '../../src/domain/response-evaluator.ts';
import Ajv2020 from 'ajv/dist/2020.js';
import { countWords } from './word-count.mjs';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const write = (p, x) => writeFileSync(p, JSON.stringify(x, null, 2) + '\n');
const files = [
 ['01','cnt-01-target-graph'], ['04','cnt-04-target-graph'], ['06','cnt-06-target-graph'],
 ['08','cnt-08-arc3'], ['10','cnt-10-arc3'], ['12','cnt-12-arc4'], ['14','cnt-14-arc4']
];
const prior = files.map(([n,p]) => ({ n, path: 'content/drafts/' + p + '.json', graph: read('content/drafts/' + p + '.json') }));
const rows = read('artifacts/CNT-16/copy.json');
assert.equal(rows.length, 10);
const targets = [], evidenceLinks = [], editorialReviews = [], puzzleInstances = [], references = [], allocation = [];
function editorial(subjectType, subjectId) {
 const id = subjectId + '-editorial';
 editorialReviews.push({ id, subjectType, subjectId, locale: 'ms-MY', reviewerQualification: 'not-assessed',
  decision: 'not-reviewed', date: null, notes: 'Original provisional synthesis copy. Context and register remain unverified.' });
 return id;
}
for (const [i, row] of rows.entries()) {
 const origin = prior.find(p => p.graph.targets.some(t => t.forms.includes(row.form)));
 assert(origin, 'Unknown target ' + row.form);
 const target = origin.graph.targets.find(t => t.forms.includes(row.form));
 const ev = origin.graph.evidenceLinks.find(e => target.evidenceLinkIds.includes(e.id));
 const source = origin.graph.sources.find(s => s.id === ev.sourceId);
 const rights = origin.graph.rightsRecords.find(r => r.subjectId === source.id);
 assert.equal(rights.status, 'eligible');
 const pinFile = 'artifacts/CNT-' + origin.n + '/source-pins.json';
 const pins = read(pinFile).wikidata ?? read(pinFile).entries;
 const pin = pins.find(p => p.url === source.canonicalUrl);
 assert(pin && pin.sense && pin.entityJsonSha256, 'Missing lexical pin ' + row.form);
 references.push({ targetId: target.id, graphPath: origin.path, sourceId: source.id, rightsId: rights.id,
  rightsStatus: rights.status, pinPath: pinFile, pin });
 const day = Math.floor(i / 5), seq = i % 5 + 1, editionId = 'edition-' + (29 + day);
 const id = editionId + '-puzzle-01-step-0' + seq;
 const left = [1,2].map(n => id + '-context-' + n), right = [1,2].map(n => id + '-expression-' + n);
 const order = i % 2 ? [1,0] : [0,1];
 const interaction = { kind: 'context-expression-matching',
  leftItems: left.map((x,j) => ({ id:x, text:row.left[j] })),
  rightItems: order.map(j => ({ id:right[j], text:row.right[j] })) };
 const variants = [0,1].map(j => {
  const decision = j ? 'reject' : 'accept', variantId = id + '-answer-' + decision;
  return { id:variantId, decision, response:{ kind:interaction.kind,
   pairs:left.map((leftItemId,k) => ({ leftItemId, rightItemId:right[j ? 1-k : k] })) },
   rationale:j ? row.rejectReason : row.acceptReason, feedbackRefId:id + '-feedback-' + decision,
   editorialReviewIds:[editorial('answerVariant', variantId)] };
 });
 editorial('step', id);
 const step = { id, sequence:seq, targetId:target.id, prompt:'Padankan setiap situasi dengan ayat yang sesuai.',
  interaction, answerVariants:variants,
  hints:[{id:id+'-hint-1',level:1,locale:'ms-MY',text:row.hint1},{id:id+'-hint-2',level:2,locale:'ms-MY',text:row.hint2}],
  feedbackMessages:variants.map(v => ({id:v.feedbackRefId,locale:'ms-MY',text:v.rationale})) };
 assert(variants.every(v => typedResponseIdentity(v.response)));
 const eid = 'cnt16-evidence-' + id;
 evidenceLinks.push({id:eid,subjectType:'step',subjectId:id,sourceId:source.id,locator:ev.locator,
  claim:'Lexical sense reference for ' + row.form + '. Original synthesis wording and context remain unreviewed.'});
 if (!puzzleInstances[day]) puzzleInstances.push({id:editionId+'-puzzle-01',editionId,
  templateRef:{id:'context-expression-matching.v1',version:1},authoringLocale:'ms-MY',learningLocale:'ms-MY',
  prompt:'Padankan setiap situasi dengan ayat yang sesuai.',stepIds:[],targetIds:[],steps:[]});
 const p = puzzleInstances[day];p.stepIds.push(id);p.targetIds.push(target.id);p.steps.push(step);
 allocation.push({editionId,puzzleId:p.id,stepId:id,targetId:target.id,evidenceId:eid,sourceId:source.id});
 targets.push(target.id);
}
assert.equal(new Set(targets).size, 10);
const graph = {targets:[],linguisticRecords:[],sources:[],rightsRecords:[],reviewPrompts:[],puzzleInstances,evidenceLinks,editorialReviews};
const ajv = new Ajv2020({strict:false,validateFormats:false});
ajv.addSchema(read('content/schema/content.schema.v1.2.0.json'),'pack');
for (const [key,def] of Object.entries({puzzleInstances:'puzzle',evidenceLinks:'evidenceLink',editorialReviews:'editorialReview'})) {
 const validate=ajv.compile({$ref:'pack#/$defs/'+def});
 for (const item of graph[key]) assert(validate(item), JSON.stringify(validate.errors));
}
write('content/drafts/cnt-16-capstones.json',graph);
write('artifacts/CNT-16/source-references.json',references);
write('artifacts/CNT-16/allocation.json',{priorGraphs:prior.map(p=>p.path),steps:allocation});
write('artifacts/CNT-16/graph-report.json',{result:'pass',puzzles:2,steps:10,newTargets:0,newFirstTransferPrompts:0,
 reusedTargetIds:targets,wordCounts:puzzleInstances.flatMap(p=>p.steps.map(s=>({stepId:s.id,prompt:countWords(s.prompt)}))),
 scope:'Only synthesis puzzles and step evidence. Earlier targets, source records and first-transfer prompts remain unchanged.'});
console.log('Validated 2 synthesis puzzles, 10 steps, 0 new targets or first-transfer prompts');
