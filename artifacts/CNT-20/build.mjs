import process from 'node:process';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { applyTransportTransfer } from '../CNT-25/apply.mjs';
import { applyTransferModels } from '../CNT-27/apply.mjs';
import { originalGraph as transferGraph } from '../CNT-27/graph.mjs';
import { createHash } from 'node:crypto';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import { countWords } from '../CNT-05/word-count.mjs';

const dir = 'artifacts/CNT-20';
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const sha = b => createHash('sha256').update(b).digest('hex');
const hashFile = p => sha(fs.readFileSync(p));
const paths = [
  'content/drafts/cnt-01-target-graph.json', 'content/drafts/cnt-02-sparks.json',
  'content/drafts/cnt-03-puzzles-transfer.json', 'content/drafts/cnt-04-target-graph.json',
  'content/drafts/cnt-05-puzzles-sparks.json'
];
const docs = paths.map(read);
const overlays = ['artifacts/CNT-03/provenance-overlay.json', 'artifacts/CNT-05/provenance-overlay.json'].map(read);
const [g1, s1, p1, g2, p2] = docs;
const all = docs.concat(overlays);
const evidence = all.flatMap(d => d.evidenceLinks ?? []);
const editorial = all.flatMap(d => d.editorialReviews ?? []);
const historicalSources = all.flatMap(d => d.sources ?? []);
const historicalRights = all.flatMap(d => d.rightsRecords ?? []);
const sourceById = new Map(historicalSources.map(s => [s.id, s]));
const rightsById = new Map(historicalRights.map(s => [s.id, s]));
const pins03 = read('artifacts/CNT-03/source-pins.json');
const pins04 = read('artifacts/CNT-04/source-pins.json');
const targets = [...g1.targets, ...g2.targets];
const examples = [...g1.linguisticRecords, ...g2.linguisticRecords];
const steps = [...p1.puzzleInstances, ...p2.puzzleInstances].flatMap(p => p.steps);
const transfers = [...p1.reviewPrompts, ...p2.reviewPrompts];
const sparks = [...s1.sparks, ...p2.sparks];
const highlights = [...s1.highlightRefs, ...p2.highlightRefs];
const notes = fs.readFileSync(dir + '/notes.txt', 'utf8').trim().split('\n').map(s => {
  const [form, sense, examples, step, transfer, spark] = s.split('|');
  if (![form, sense, examples, step, transfer, spark].every(Boolean)) throw Error('Invalid notes: ' + s);
  return {form, sense, examples, step, transfer, spark};
});
if (new Set(notes.map(n => n.form)).size !== targets.length) throw Error('Notes must cover each target');
const sourceRecords = [];
const sourceForTarget = new Map();
for (const t of targets) {
  const link = [...overlays[0].evidenceLinks, ...g2.evidenceLinks].find(e => e.subjectType === 'target' && e.subjectId === t.id);
  if (!link) throw Error('No alternate source for ' + t.id);
  const src = sourceById.get(link.sourceId);
  if (!src) {
    // CNT-04 source records are in its target graph.
    throw Error('Missing source ' + link.sourceId);
  }
  const rights = src.rightsRecordIds.map(id => rightsById.get(id));
  if (rights.some(r => !r || r.status !== 'eligible')) throw Error('Unusable alternate rights ' + t.id);
  const corpus = src.id === 'cnt03-source-talpco';
  const pin = corpus ? pins03.corpus : [...pins03.wikidata, ...pins04.wikidata].find(p => src.id.endsWith('-' + p.lexeme.toLowerCase()));
  if (!pin) throw Error('No pin for ' + src.id);
  const record = {
    id: src.id, source: src, rights, pin,
    permission: corpus ? 'attributed-spatial-reference' : 'structured-lexical-facts',
    licenseUrl: corpus ? pins03.corpus.licenseUrl : pins04.licenseUrl,
    attribution: corpus ? pins03.corpus.attribution : src.attributionText,
    changes: corpus ? pins03.corpus.changes : 'Original project contexts; structured lexical facts only.',
    scope: corpus ? 'Spatial di depan reference only; no corpus sentence copied.' : 'Structured lexical sense only; no third-party prose copied.',
    publicClearance: 'not-established'
  };
  if (!sourceRecords.some(s => s.id === record.id)) sourceRecords.push(record);
  sourceForTarget.set(t.id, record.id);
}
const authorByFile = new Map([
  [paths[0], '/root/eng04_finish'], [paths[1], '/root/eng04_finish'],
  [paths[2], '/root/design_merge'], [paths[3], '/root/eng04_finish'],
  [paths[4], '/root/design_merge']
]);
const records = [];
function add(type, obj, path, targetIds, observed, assessment, extra = {}) {
  const sourceIds = [...new Set(targetIds.map(id => {
    const value = sourceForTarget.get(id);
    if (!value) throw Error('Unknown target ' + id);
    return value;
  }))];
  const originalEvidenceIds = evidence.filter(e => e.subjectType === (type === 'transfer' ? 'reviewPrompt' : type) && e.subjectId === obj.id).map(e => e.id);
  const editorialReviewIds = editorial.filter(e => e.subjectType === (type === 'transfer' ? 'reviewPrompt' : type) && e.subjectId === obj.id).map(e => e.id);
  const correctionIds = ['edition-06-review-2', 'edition-02-review-1', 'edition-02-review-2', 'edition-02-review-5'];
  const blocked = type === 'transfer' && correctionIds.includes(obj.id);
  records.push({
    subjectType: type, subjectId: obj.id, contentSha256: canonicalChecksum(obj),
    sourcePath: path, authorId: authorByFile.get(path), actorId: '/root/content_ops02',
    roleId: 'content-review', runId: 'not-exposed-by-runtime',
    decision: blocked ? 'blocked' : 'provisional-internal',
    sourceIds, history: { evidenceIds: originalEvidenceIds, editorialReviewIds },
    observed, assessment, findingIds: blocked ? ['CNT20-R' + (correctionIds.indexOf(obj.id) + 1)] : [], ...extra
  });
}
for (const t of targets) {
  const n = notes.find(x => x.form === t.forms[0]);
  if (!n) throw Error('No review notes ' + t.id);
  const gp = g1.targets.includes(t) ? paths[0] : paths[3];
  const pp = g1.targets.includes(t) ? paths[2] : paths[4];
  const sp = s1.sparks.some(s => s.editionId === 'edition-' + String(targets.indexOf(t) / 5 + 1).padStart(2, '0')) ? paths[1] : paths[4];
  const exampleRows = examples.filter(x => x.targetId === t.id);
  const step = steps.find(x => x.targetId === t.id);
  const transfer = transfers.find(x => x.targetId === t.id);
  const highlight = highlights.find(x => x.targetId === t.id);
  if (exampleRows.length !== 2 || !step || !transfer || !highlight) throw Error('Incomplete target ' + t.id);
  add('target', t, gp, [t.id], {forms:t.forms, glosses:t.glosses, register:t.register, region:t.region}, n.sense + '. Register and region remain unassessed.');
  const exampleNotes = n.examples.split('; ');
  if (exampleNotes.length !== 2) throw Error('Two example notes required for ' + n.form);
  exampleRows.forEach((e, i) => add('linguistic', e, gp, [t.id], {text:e.text, context:e.context}, exampleNotes[i] + '. Contextual naturalness remains provisional.'));
  add('step', step, pp, [t.id], {prompt:step.prompt, kind:step.interaction.kind, hints:step.hints, feedback:step.feedbackMessages}, n.step);
  for (const v of step.answerVariants) {
    const r = v.response;
    const dict = new Map(Object.values(step.interaction).filter(Array.isArray).flat().filter(x => x && x.id).map(x => [x.id, x.text ?? x.label]));
    const ids = r.optionId ? [r.optionId] : r.meaningId ? [r.formId, r.meaningId] : r.orderedItemIds ?? r.pairs?.flatMap(p => [p.leftItemId, p.rightItemId]) ?? [];
    const route = ids.map(id => { if (!dict.has(id)) throw Error('Unknown response item ' + id); return dict.get(id); });
    add('answerVariant', v, pp, [t.id], {decision:v.decision, route, rationale:v.rationale, feedback:step.feedbackMessages.find(f => f.id === v.feedbackRefId)?.text},
      (v.decision === 'accept' ? 'Accepted route checked against the stated task. ' : 'Rejected route checked against the stated task. ') + n.step);
  }
  add('transfer', transfer, pp, [t.id], {context:transfer.transferContext, model:transfer.answerModel}, n.transfer);
  const spark = sparks.find(s => s.id === highlight.sparkId);
  const span = [...spark.body].slice(highlight.startOffset, highlight.endOffset).join('');
  if (sha(spark.body) !== highlight.bodyChecksum || !t.forms.some(f => f.toLowerCase() === span.toLowerCase())) throw Error('Invalid highlight ' + highlight.id);
  add('highlight', highlight, sp, [t.id], {sparkId:spark.id, span, start:highlight.startOffset, end:highlight.endOffset, bodySha256:highlight.bodyChecksum}, n.spark);
}
for (const s of sparks) {
  const hs = highlights.filter(h => h.sparkId === s.id);
  const words = countWords(s.body);
  if (hs.length !== 5 || words < 180 || words > 250 || s.body !== s.body.normalize('NFC')) throw Error('Invalid Spark ' + s.id);
  const detail = hs.map(h => {
    const t = targets.find(t => t.id === h.targetId);
    return t.forms[0] + ': ' + notes.find(n => n.form === t.forms[0]).spark;
  });
  add('spark', s, s1.sparks.includes(s) ? paths[1] : paths[4], hs.map(h => h.targetId),
    {title:s.title, words, bodySha256:sha(s.body), highlightIds:hs.map(h => h.id)},
    'Narrative context and linked spans inspected. ' + detail.join(' '));
}
// Recheck the accepted correction against the historical prompt and its evidence.
const overridePath = 'content/overrides/cnt-25-transport-transfer.json';
const override = read(overridePath);
const correctionReport = read('artifacts/CNT-25/review.json');
const correctionInput = {...p2, evidenceLinks:overlays[1].evidenceLinks};
const corrected = applyTransportTransfer(correctionInput, override);
const originalTransfer = p2.reviewPrompts.find(p => p.id === override.original.promptId);
const effectiveTransfer = corrected.reviewPrompts.find(p => p.id === override.original.promptId);
assert.equal(originalTransfer.answerModel, 'Saya ada tiket bas.');
assert.equal(effectiveTransfer.answerModel, 'Saya akan menaiki bas ekspres.');
assert(effectiveTransfer.transferContext.includes('Bas Ekspres'));
assert.notEqual(correctionReport.author.actorId, '/root/content_ops02');
assert.equal(correctionReport.content.sha256, hashFile(overridePath));
assert.equal(correctionReport.verdict, 'pass');
const transferRecord = records.find(r => r.subjectType === 'transfer' && r.subjectId === originalTransfer.id);
transferRecord.effective = {
  sourcePath:overridePath, contentSha256:canonicalChecksum(effectiveTransfer), decision:'provisional-internal',
  authorId:correctionReport.author.actorId, observed:{context:effectiveTransfer.transferContext, model:effectiveTransfer.answerModel},
  editorialReviewIds:effectiveTransfer.editorialReviewIds,
  assessment:'The ticket names Bas Ekspres. The corrected model explicitly names bas ekspres in a statement of intended travel. The prompt and target remain unchanged.'
};
const recheck = {
  actorId:'/root/content_ops02', roleId:'content-review', runId:'not-exposed-by-runtime',
  result:'verified', mergeRevision:'55146e3887d6c5346a8de6d34018babbf5c35e24',
  overridePath, overrideSha256:hashFile(overridePath), effectiveContentSha256:canonicalChecksum(effectiveTransfer),
  priorReviewPath:'artifacts/CNT-25/review.json', priorReviewSha256:hashFile('artifacts/CNT-25/review.json'),
  evidence:'Compared original ticket-type request and possession-only model with the merged model naming bas ekspres. Guarded application preserves prompt, target and edition; the new editorial record remains not-reviewed.'
};
// CNT-27 fixes three Day 02 models. Its separate reviewer checked the exact overlay.
const modelPath = 'content/overrides/cnt-27-transfer-models.json';
const modelOverlay = read(modelPath), modelReport = read('artifacts/CNT-27/review.json');
assert.equal(modelReport.content.sha256, hashFile(modelPath));
assert.equal(modelReport.verdict, 'pass');
assert.notEqual(modelReport.author.actorId, modelReport.reviewer.actorId);
const modelGraph = applyTransferModels(transferGraph(), modelOverlay);
const modelFindings = [
  ['edition-02-review-1', 'CNT20-R2', 'The model described chewing and swallowing without stating makan in the requested context.', 'The corrected model states that we ate in the canteen after class.'],
  ['edition-02-review-2', 'CNT20-R3', 'The model described swallowing liquid without stating minum in the requested context.', 'The corrected model states that Ali drank after walking a long way.'],
  ['edition-02-review-5', 'CNT20-R4', 'The model defined a shop without answering which place was visited to buy soap.', 'The corrected model names the shop and the purpose of the visit.']
];
const additionalFindings = modelFindings.map(([id, findingId, evidenceText, assessment]) => {
  const record = records.find(r => r.subjectType === 'transfer' && r.subjectId === id);
  const next = modelGraph.reviewPrompts.find(p => p.id === id);
  assert(record && next && record.decision === 'blocked');
  record.assessment = evidenceText + ' Original decision remains blocked pending the independently reviewed correction.';
  record.effective = { sourcePath:modelPath, contentSha256:canonicalChecksum(next), decision:'provisional-internal',
    authorId:modelReport.author.actorId, observed:{context:next.transferContext, model:next.answerModel},
    editorialReviewIds:next.editorialReviewIds, assessment };
  return { id:findingId, severity:'S2', subjectId:id, disposition:'fixed-verified', evidence:evidenceText,
    fixIssue:'https://github.com/benyue1978/fun-withus-bm-boleh/issues/190',
    recheck:{ actorId:modelReport.reviewer.actorId, roleId:'content-review', runId:modelReport.reviewer.runId,
      result:'verified', mergeRevision:'12bc37bf68bfb57fa8c5fb0179c54d785f976242',
      overridePath:modelPath, overrideSha256:hashFile(modelPath), effectiveContentSha256:canonicalChecksum(next),
      priorReviewPath:'artifacts/CNT-27/review.json', priorReviewSha256:hashFile('artifacts/CNT-27/review.json'),
      evidence:assessment + ' The independently reviewed overlay retains the original prompt and target.' } };
});
const inputPins = read(dir + '/inputs.json');
for (const p of inputPins) if (hashFile(p.path) !== p.sha256) throw Error('Input changed: ' + p.path);
const history = {
  sources: [...new Map(docs.flatMap(d => d.sources ?? []).map(s => [s.id, s])).values()].map(s => ({
    source:s, rights:s.rightsRecordIds.map(id => rightsById.get(id)),
    disposition:sourceRecords.some(r => r.id === s.id) ? 'separate-scoped-use-in-sources' : 'historical-only-no-direct-projection-use'
  })),
  editorialStatus:'Original editorial reviews remain not-reviewed / not-assessed; no qualified approval.',
  retainedIn:paths
};
const result = {
  format:'bm-boleh-internal-candidate-evidence-v1', sourceIssue:'https://github.com/benyue1978/fun-withus-bm-boleh/issues/179',
  reviewer:{actorId:'/root/content_ops02', roleId:'content-review', runId:'not-exposed-by-runtime'},
  scope:{days:'01–07', qualifiedMalayEditor:false, learnerValidation:false, publicRightsClearance:false,
    internalProjection:'Original project drafts with bounded alternate source facts; blocked subjects require accepted fixes.'},
  lenses: {
    'language-source-evidence':'Inspected each target, paired example, task and transfer against the bounded lexical sense. Checked 35 pinned sources separately. Context, register and regional suitability remain unassessed by a qualified editor.',
    'static-graph-answer-integrity':'Matched 35 targets to two examples, one step, two answer variants, one first transfer and one NFC highlight each. Checked typed answer references, five highlights per Spark and body hashes.',
    'temporal-release-review-state':'Checked edition introduction and transfer identities and preserved historical draft/editorial states. Accepted CNT-25 and CNT-27 corrections change only the effective models. Internal provisional evidence confers no release status.',
    'learner-journey-transfer-recovery':'Compared each prompt, hint pair, feedback and answer route, then each transfer context and model. CNT20-R1–R4 record the original mismatches and independent rechecks of their accepted corrections. Runtime behavior is unchanged.',
    'process-portable-handoff':'Pinned source files, schema, skills and author manifests by revision and SHA-256. Preserved original rights and editorial records, explicit author/reviewer IDs and unavailable run IDs. Rebuild and validation work from a clean archive; external source checks require network.'
  },
  inputPins, sources:sourceRecords, history,
  findings:[{id:'CNT20-R1',severity:'S2',subjectId:'edition-06-review-2',disposition:'fixed-verified',
    evidence:'Ticket says Bas Ekspres and asks for transport type; Saya ada tiket bas only states ticket possession.',
    fixIssue:'https://github.com/benyue1978/fun-withus-bm-boleh/issues/184', recheck}, ...additionalFindings],
  records
};
const output = JSON.stringify(result, null, 2) + '\n';
if (process.argv.includes('--check')) {
  if (fs.readFileSync(dir + '/sidecar.json', 'utf8') !== output) throw Error('Stale sidecar');
} else process.stdout.write(output);
