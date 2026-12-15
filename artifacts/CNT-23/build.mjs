import fs from 'node:fs';
import process from 'node:process';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import { applyPuzzleBalance } from '../CNT-19/apply.mjs';
import { applyTransferModels } from '../CNT-27/apply.mjs';
import { originalGraph } from '../CNT-27/graph.mjs';
import { applyAnswerRoutes } from '../CNT-28/apply.mjs';
import { originalGraph as routeGraph } from '../CNT-28/graph.mjs';
import { countWords } from '../CNT-15/word-count.mjs';

const dir = 'artifacts/CNT-23';
const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const digest = data => createHash('sha256').update(data).digest('hex');
const fileHash = p => digest(fs.readFileSync(p));
const inputPins = read(dir + '/inputs.json');
for (const p of inputPins) assert.equal(fileHash(p.path), p.sha256, 'Changed input ' + p.path);
const pinFor = path => {
  const pin = inputPins.find(p => p.path === path);
  assert(pin, 'Unpinned file ' + path);
  return pin;
};
const graphPath = 'content/drafts/cnt-14-arc4.json';
const sparkPath = 'content/drafts/cnt-15-sparks.json';
const overridePath = 'content/overrides/cnt-19-template-balance.json';
const original = read(graphPath);
const sparks = read(sparkPath);
const override = read(overridePath);
for (const [reportPath, contentPath] of [
  ['artifacts/CNT-14/review.json', graphPath], ['artifacts/CNT-15/review.json', sparkPath],
  ['artifacts/CNT-19/review.json', overridePath]
]) {
  const report = read(reportPath);
  assert.equal(report.content.sha256, fileHash(contentPath), 'Stale independent review ' + reportPath);
  assert.notEqual(report.author.actorId, report.reviewer.actorId);
}

const effective = applyPuzzleBalance(original, override);
const transferOverridePath = 'content/overrides/cnt-27-transfer-models.json';
const transferOverride = read(transferOverridePath);
const correctedGraph = applyTransferModels(originalGraph(), transferOverride);
const correctedTransfer = correctedGraph.reviewPrompts.find(p => p.id === 'edition-28-review-3');
const oldTransfer = original.reviewPrompts.find(p => p.id === correctedTransfer?.id);
const routeOverridePath = 'content/overrides/cnt-28-answer-routes.json';
const routeOverride = read(routeOverridePath);
const routeCorrected = applyAnswerRoutes(routeGraph(), routeOverride);
const routeReview = read('artifacts/CNT-28/review.json');
assert.equal(routeReview.content.sha256, fileHash(routeOverridePath));
assert.notEqual(routeReview.author.actorId, '/root/content_ops02');
const correctionReview = read('artifacts/CNT-27/review.json');
assert(correctedTransfer && oldTransfer && correctionReview.verdict === 'pass');
assert.equal(correctionReview.content.sha256, fileHash(transferOverridePath));
assert.notEqual(correctionReview.author.actorId, '/root/content_ops02');
assert.equal(correctedTransfer.answerModel, 'Boleh jururawat bantu saya?');
for (const k of ['id','targetId','transferContext','introducedByEditionId']) assert.equal(correctedTransfer[k], oldTransfer[k]);

const sourcePins = read('artifacts/CNT-14/source-pins.json');
const sparkPins = read('artifacts/CNT-15/source-pins.json').sources;
const sparkLinks = read('artifacts/CNT-15/provenance-overlay.json').evidenceLinks;
const notes = fs.readFileSync(dir + '/notes.txt', 'utf8').trim().split('\n').map(line => {
  const [form, sense, examples, step, transfer, spark] = line.split('|');
  assert([form, sense, examples, step, transfer, spark].every(Boolean), 'Bad note');
  return {form, sense, examples, step, transfer, spark};
});
assert.equal(new Set(notes.map(n => n.form)).size, original.targets.length);
const sources = [];
const records = [];
const findings = [
  {id:'CNT23-R1', subjectId:'edition-28-review-3', evidence:'The task asks for help from nursing staff. Boleh saya bercakap dengan jururawat? requests a conversation, leaving the request for help unstated.'},
  {id:'CNT23-R2', subjectId:'edition-27-puzzle-01-step-01', evidence:'The prompt asks when he coughs. Sejak pagi dia batuk is a natural time-first order missing from accepted routes.'},
  {id:'CNT23-R3', subjectId:'edition-27-puzzle-01-step-02', evidence:'The prompt asks about his condition now. Sekarang dia sudah sihat is a natural time-first order missing from accepted routes.'},
  {id:'CNT23-R4', subjectId:'edition-27-puzzle-01-step-03', evidence:'The prompt asks for recovery. Semalam dia mula sembuh is a natural time-first order missing from accepted routes.'},
  {id:'CNT23-R5', subjectId:'edition-27-puzzle-01-step-04', evidence:'The prompt asks where he receives treatment. Di klinik dia menerima rawatan is a natural place-first order missing from accepted routes.'}
].map(f => ({...f, severity:'S2', disposition:'blocked-awaiting-independent-fix', fixReference:null, recheck:null}));
Object.assign(findings[0], {
  disposition:'fixed-verified',
  fixReference:{path:transferOverridePath, revision:pinFor(transferOverridePath).revision,
    mergeRevision:'12bc37bf68bfb57fa8c5fb0179c54d785f976242', sha256:fileHash(transferOverridePath)},
  recheck:{actorId:'/root/content_ops02', roleId:'content-review', runId:'not-exposed-by-runtime',
    result:'verified', contentSha256:canonicalChecksum(correctedTransfer),
    evidence:'The merged model Boleh jururawat bantu saya? explicitly requests help from a nurse. The original prompt, target and edition remain unchanged; the replacement editorial record is not-reviewed.'}
});
for (const [index, expected] of [
  'sejak pagi dia batuk', 'sekarang dia sudah sihat', 'semalam dia mula sembuh', 'di klinik dia menerima rawatan'
].entries()) {
  const finding = findings[index + 1];
  const step = routeCorrected.puzzleInstances.flatMap(p => p.steps).find(s => s.id === finding.subjectId);
  assert(step && step.interaction.kind === 'sentence-ordering');
  const words = new Map(step.interaction.items.map(i => [i.id, i.text]));
  const routes = step.answerVariants.filter(v => v.decision === 'accept').map(v =>
    v.response.orderedItemIds.map(id => words.get(id)).join(' ').toLocaleLowerCase('ms-MY'));
  assert(routes.includes(expected), 'Missing natural order ' + expected);
  assert(step.answerVariants.some(v => v.decision === 'reject'));
  Object.assign(finding, {
    disposition:'fixed-verified',
    fixReference:{path:routeOverridePath, revision:pinFor(routeOverridePath).revision,
      mergeRevision:'18e5847e1bfb3b8f0e78129d34716e921ad94464', sha256:fileHash(routeOverridePath)},
    recheck:{actorId:'/root/content_ops02', roleId:'content-review', runId:'not-exposed-by-runtime',
      result:'verified', contentSha256:canonicalChecksum(step),
      evidence:'The accepted typed routes include ' + expected + '. A rejected route remains, and the original step and target identities are preserved.'}
  });
}
const editorialRecords = (items, id) => items.filter(e => e.subjectId === id).map(record => ({record, sha256:canonicalChecksum(record)}));
const getHistory = (obj, path, evidenceIds = []) => ({
  subjectId:obj.id, sha256:canonicalChecksum(obj), path, revision:pinFor(path).revision,
  editorialReviewIds:obj.editorialReviewIds ?? [], editorial:editorialRecords(original.editorialReviews, obj.id), evidenceIds
});
const actor = {actorId:'/root/content_ops02', roleId:'content-review', runId:'not-exposed-by-runtime'};
function add(type, obj, path, targetIds, observed, evidence, options = {}) {
  const sourceIds = [...new Set(targetIds.map(id => {
    const s = sources.find(s => s.targetId === id);
    assert(s, 'Missing source ' + id);
    return s.sourceId;
  }))];
  const finding = findings.find(f => f.subjectId === obj.id);
  const blocked = Boolean(finding && !finding.recheck);
  const authorId = path === sparkPath ? '/root/design_merge' : '/root';
  assert.notEqual(authorId, actor.actorId);
  records.push({
    subjectType:type, subjectId:obj.id, sha256:canonicalChecksum(obj),
    path, revision:pinFor(path).revision, authorId, reviewer:actor,
    decision:blocked ? 'revise' : 'approve', decisionScope:'internal-provisional',
    sourceIds, observed, evidence, editorial:editorialRecords(path === overridePath ? override.editorialReviews : path === transferOverridePath ? transferOverride.editorialReviews : path === routeOverridePath ? routeOverride.editorialReviews : path === sparkPath ? sparks.editorialReviews : original.editorialReviews, obj.id), findingIds:finding ? [finding.id] : [], history:options.history ?? null
  });
}
for (const target of original.targets) {
  const note = notes.find(n => n.form === target.forms[0]);
  assert(note, 'Missing note ' + target.id);
  const link = original.evidenceLinks.find(e => e.id === target.evidenceLinkIds[0]);
  const source = original.sources.find(s => s.id === link?.sourceId);
  const rights = original.rightsRecords.find(r => r.id === source?.rightsRecordIds[0]);
  const pin = sourcePins.wikidata.find(p => p.url === source?.canonicalUrl);
  const sparkPin = sparkPins.find(p => p.targetId === target.id);
  assert(source && rights && pin && sparkPin);
  assert.equal(rights.status, 'eligible');
  assert(rights.licenseOrConsent.includes('CC0') && rights.permittedUses.includes('structured lexical facts'));
  assert.equal(pin.lemma, target.forms[0]);
  assert.equal(sparkPin.sourceId, source.id);
  for (const key of ['lexeme','revision','sense','url','entityJsonSha256']) assert.equal(pin[key], sparkPin[key]);
  sources.push({
    targetId:target.id, sourceId:source.id, source, rights, pin,
    licenseUrl:sourcePins.licenseUrl, attribution:source.attributionText,
    permission:'structured-lexical-facts', permittedScope:'Pinned structured lexical sense only. Original project wording is provisional.',
    changes:'Original contexts and narrative; no source prose copied.', publicClearance:'not-established'
  });
  add('target', target, graphPath, [target.id], {forms:target.forms, glosses:target.glosses, register:target.register, region:target.region},
    note.sense + '. Context, register and regional suitability remain provisional.');
  const examples = original.linguisticRecords.filter(x => x.targetId === target.id);
  const exampleNotes = note.examples.split('; ');
  assert.equal(examples.length, 2);
  assert.equal(exampleNotes.length, 2);
  examples.forEach((x, j) => add('linguistic', x, graphPath, [target.id], {text:x.text, context:x.context}, exampleNotes[j] + '.'));
  const balancedStep = effective.puzzleInstances.flatMap(p => p.steps).find(s => s.targetId === target.id);
  assert(balancedStep);
  const routedStep = routeCorrected.puzzleInstances.flatMap(p => p.steps).find(s => s.id === balancedStep.id);
  const routeOverridden = routeOverride.replacements.some(r => r.kind === 'step' && r.id === balancedStep.id);
  const step = routeOverridden ? routedStep : balancedStep;
  const oldStep = original.puzzleInstances.flatMap(p => p.steps).find(s => s.id === step?.id);
  assert(step && oldStep);
  const overridden = routeOverridden || override.puzzleInstances.some(p => p.stepIds.includes(step.id));
  const stepPath = routeOverridden ? routeOverridePath : overridden ? overridePath : graphPath;
  const oldEvidence = original.evidenceLinks.filter(e => e.subjectId === oldStep.id).map(e => e.id);
  const oldStepHistory = overridden ? getHistory(oldStep, graphPath, oldEvidence) : null;
  if (routeOverridden) oldStepHistory.decision = 'revise';
  add('step', step, stepPath, [target.id], {prompt:step.prompt, interaction:step.interaction, hints:step.hints, feedback:step.feedbackMessages},
    routeOverridden ? 'Natural fronted and subject-first orders are accepted. ' + note.step : note.step, {history:oldStepHistory});
  for (const variant of step.answerVariants) {
    const oldVariant = oldStep.answerVariants.find(v => v.id === variant.id) ??
      (!routeOverridden && overridden ? oldStep.answerVariants.find(v => v.decision === variant.decision) : null);
    const r = variant.response;
    const dict = new Map(Object.values(step.interaction).filter(Array.isArray).flat().filter(x => x?.id).map(x => [x.id, x.text ?? x.label]));
    const routeIds = r.optionId ? [r.optionId] : r.meaningId ? [r.formId, r.meaningId] :
      r.orderedItemIds ?? r.pairs?.flatMap(p => [p.leftItemId,p.rightItemId]) ?? [];
    const route = routeIds.map(id => { assert(dict.has(id), 'Unknown route ' + id); return dict.get(id); });
    const feedback = step.feedbackMessages.find(f => f.id === variant.feedbackRefId);
    assert(feedback);
    add('answerVariant', variant, stepPath, [target.id], {decision:variant.decision, response:r, route, rationale:variant.rationale, feedback:feedback.text},
      (variant.decision === 'accept' ? 'Accepted pairing/order. ' : 'Rejected pairing/order. ') + note.step,
      {history:overridden && oldVariant ? getHistory(oldVariant, graphPath) : null});
  }
  const originalTransfer = original.reviewPrompts.find(r => r.targetId === target.id);
  assert(originalTransfer);
  const isCorrectedTransfer = originalTransfer.id === correctedTransfer.id;
  const transfer = isCorrectedTransfer ? correctedTransfer : originalTransfer;
  const transferHistory = isCorrectedTransfer ? {
    ...getHistory(originalTransfer, graphPath, original.evidenceLinks.filter(e => e.subjectId === originalTransfer.id).map(e => e.id)),
    decision:'revise'
  } : null;
  add('transfer', transfer, isCorrectedTransfer ? transferOverridePath : graphPath, [target.id],
    {context:transfer.transferContext, model:transfer.answerModel},
    isCorrectedTransfer ? 'The model explicitly asks a nurse for help, matching the request. The old model only asked to speak with a nurse.' : note.transfer,
    {history:transferHistory});
  const highlight = sparks.highlightRefs.find(h => h.targetId === target.id);
  const spark = sparks.sparks.find(s => s.id === highlight?.sparkId);
  assert(spark && highlight);
  const span = [...spark.body].slice(highlight.startOffset, highlight.endOffset).join('');
  assert.equal(digest(spark.body), highlight.bodyChecksum);
  assert(target.forms.some(f => f.toLowerCase() === span.toLowerCase()), 'Invalid span');
  add('highlight', highlight, sparkPath, [target.id], {sparkId:spark.id, span, start:highlight.startOffset, end:highlight.endOffset, bodySha256:highlight.bodyChecksum},
    note.spark);
}
for (const spark of sparks.sparks) {
  const highlights = sparks.highlightRefs.filter(h => h.sparkId === spark.id);
  const words = countWords(spark.body);
  assert.equal(highlights.length, 5);
  assert(words >= 180 && words <= 250 && spark.body === spark.body.normalize('NFC'));
  const notesForSpark = highlights.map(h => {
    const target = original.targets.find(t => t.id === h.targetId);
    return notes.find(n => n.form === target.forms[0]).spark;
  });
  const sourceEvidence = sparkLinks.filter(e => e.subjectId === spark.id).map(e => e.id);
  assert.equal(sourceEvidence.length, 5);
  add('spark', spark, sparkPath, highlights.map(h => h.targetId), {title:spark.title, words, bodySha256:digest(spark.body),
    highlightIds:highlights.map(h => h.id), evidenceIds:sourceEvidence}, 'Narrative and linked spans inspected. ' + notesForSpark.join(' '));
}
const result = {
  format:'bm-boleh-internal-candidate-evidence-v1', sourceIssue:'https://github.com/benyue1978/fun-withus-bm-boleh/issues/182',
  hashAlgorithm:'sha256-canonical-json-v1', reviewer:actor,
  scope:{days:'25–28', qualifiedMalayEditor:false, learnerValidation:false, publicRightsClearance:false},
  inputPins, sources, records,
  findings,
  lenses:{
    'language-source-evidence':'Compared the 20 lexical senses, 40 examples and original contexts with the pinned structured facts. Qualified contextual and register review remains pending.',
    'static-graph-answer-integrity':'Matched 20 targets to examples, steps, variants, first transfers and spans. Verified all typed route references and four five-span body hashes.',
    'temporal-release-review-state':'Checked edition introductions, transfer identities and preserved superseded editorial records. Internal decisions confer no release or external approval.',
    'learner-journey-transfer-recovery':'Compared effective matching and ordering routes, hint pairs, feedback and transfer models. CNT23-R1 is rechecked against CNT-27. CNT23-R2–R5 are rechecked against CNT-28, which accepts natural fronted orders.',
    'process-portable-handoff':'Pinned inputs, skills, schema and authors. Applied CNT-19 against original hashes and retained superseded object IDs/hashes. Replay works without Git history.'
  }
};
const output = JSON.stringify(result, null, 2) + '\n';
if (process.argv.includes('--check')) assert.equal(fs.readFileSync(dir + '/sidecar.json', 'utf8'), output, 'Stale sidecar');
else process.stdout.write(output);
