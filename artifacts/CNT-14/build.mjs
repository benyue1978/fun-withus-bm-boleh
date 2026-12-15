import console from 'node:console';
import { readFileSync, writeFileSync } from 'node:fs';
import Ajv2020 from 'ajv/dist/2020.js';
import { typedResponseIdentity } from '../../src/domain/response-evaluator.ts';
import { countWords } from './word-count.mjs';

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const write = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + '\n');
const copy = read('artifacts/CNT-14/copy.json');
const pins = read('artifacts/CNT-14/source-pins.json').wikidata;
const priorPaths = ['cnt-01-target-graph', 'cnt-04-target-graph', 'cnt-06-target-graph', 'cnt-08-arc3', 'cnt-10-arc3', 'cnt-12-arc4'];
const prior = priorPaths.map((p) => read('content/drafts/' + p + '.json'));
if (copy.length !== 20 || pins.length !== 20) throw Error('Batch size');
const targets = [], linguisticRecords = [], evidenceLinks = [], sources = [], rightsRecords = [];
const puzzleInstances = [], reviewPrompts = [], editorialReviews = [], allocation = [];
function editorial(subjectType, subjectId) {
  const id = subjectId + '-editorial';
  editorialReviews.push({ id, subjectType, subjectId, locale: 'ms-MY', reviewerQualification: 'not-assessed',
    decision: 'not-reviewed', date: null, notes: 'Original provisional agent draft. Context and register remain unverified.' });
  return id;
}
for (const [i, row] of copy.entries()) {
  const pin = pins[i];
  if (pin.lemma !== row.form || pin.language !== 'Q9237') throw Error('Source mismatch ' + row.form);
  const id = 'lex-bm-' + row.form + '-001', sourceId = 'cnt14-source-' + pin.lexeme.toLowerCase(), right = sourceId + '-rights';
  const day = Math.floor(i / 5), edition = 'edition-' + (25 + day), seq = i % 5 + 1;
  const step = edition + '-puzzle-01-step-0' + seq;
  const locator = pin.sense + ', revision ' + pin.revision, ev = 'cnt14-evidence-' + row.form;
  sources.push({ id: sourceId, title: 'Wikidata Lexeme ' + pin.lexeme, creatorAttribution: 'Wikidata contributors',
    publisher: 'Wikimedia Foundation', canonicalUrl: pin.url, accessDate: '2026-12-16',
    attributionText: 'Wikidata contributors, ' + locator, usageMode: 'CC0 structured Lexeme sense only', rightsRecordIds: [right] });
  rightsRecords.push({ id: right, subjectType: 'sourceRecord', subjectId: sourceId,
    licenseOrConsent: 'Wikidata structured Lexeme data, CC0 1.0',
    attribution: 'Wikidata contributors; https://www.wikidata.org/wiki/Wikidata:Licensing',
    permittedUses: ['structured lexical facts', 'learner-projection'], status: 'eligible' });
  evidenceLinks.push({ id: ev, subjectType: 'target', subjectId: id, sourceId, locator,
    claim: 'Lexical sense reference for ' + row.form + ': ' + pin.sourceGloss + '. Context and register remain unverified.' });
  targets.push({ id, kind: 'word', forms: [row.form], glosses: [{ locale: 'en', text: row.gloss }],
    register: ['unreviewed'], region: ['unspecified'], introducedByStepId: step, evidenceLinkIds: [ev] });
  const linguisticIds = [], evidenceIds = [ev];
  for (const [j, [text, context]] of row.examples.entries()) {
    const lid = id + '-ling-' + (j + 1), eid = ev + '-ling-' + (j + 1);
    linguisticRecords.push({ id: lid, targetId: id, kind: 'example', locale: 'ms-MY', text, context, evidenceLinkIds: [eid] });
    evidenceLinks.push({ id: eid, subjectType: 'linguisticRecord', subjectId: lid, sourceId, locator,
      claim: 'Lexical reference only. The original example and context remain unreviewed.' });
    linguisticIds.push(lid); evidenceIds.push(eid);
  }
  let interaction, accepted, rejected;
  if (day === 0) {
    const ids = [step + '-option-a', step + '-option-b'], correct = i % 2;
    const labels = correct ? [row.reject, row.accept] : [row.accept, row.reject];
    interaction = { kind: 'situation-register-choice', options: ids.map((id, j) => ({ id, label: labels[j], register: 'neutral' })) };
    accepted = { kind: interaction.kind, optionId: ids[correct] };
    rejected = { kind: interaction.kind, optionId: ids[1 - correct] };
  } else if (day === 1) {
    const formId = step + '-form', ids = [step + '-meaning-1', step + '-meaning-2'], correct = i % 2;
    const labels = correct ? [row.distractor, row.meaning] : [row.meaning, row.distractor];
    interaction = { kind: 'word-form-meaning', forms: [{ id: formId, text: row.form }],
      meanings: ids.map((id, j) => ({ id, text: labels[j] })) };
    accepted = { kind: interaction.kind, formId, meaningId: ids[correct] };
    rejected = { kind: interaction.kind, formId, meaningId: ids[1 - correct] };
  } else if (day === 2) {
    const ids = row.segments.map((_, j) => step + '-item-' + (j + 1));
    const order = [1, 0, ...ids.slice(2).map((_, j) => j + 2)];
    interaction = { kind: 'sentence-ordering', items: order.map((j) => ({ id: ids[j], text: row.segments[j] })) };
    accepted = { kind: interaction.kind, orderedItemIds: ids };
    rejected = { kind: interaction.kind, orderedItemIds: [0, 2, 1, ...ids.slice(3).map((_, j) => j + 3)].map((j) => ids[j]) };
  } else {
    const left = [1, 2].map((n) => step + '-context-' + n);
    const right = [1, 2].map((n) => step + '-expression-' + n);
    const order = i % 2 ? [1, 0] : [0, 1];
    interaction = { kind: 'context-expression-matching',
      leftItems: left.map((id, j) => ({ id, text: row.left[j] })),
      rightItems: order.map((j) => ({ id: right[j], text: row.right[j] })) };
    accepted = { kind: interaction.kind, pairs: left.map((leftItemId, j) => ({ leftItemId, rightItemId: right[j] })) };
    rejected = { kind: interaction.kind, pairs: left.map((leftItemId, j) => ({ leftItemId, rightItemId: right[1 - j] })) };
  }
  const fa = step + '-feedback-accept', fr = step + '-feedback-reject';
  const variants = [
    { id: step + '-answer-accept', response: accepted, decision: 'accept', rationale: row.acceptReason, feedbackRefId: fa },
    { id: step + '-answer-reject', response: rejected, decision: 'reject', rationale: row.rejectReason, feedbackRefId: fr },
  ];
  for (const v of variants) v.editorialReviewIds = [editorial('answerVariant', v.id)];
  editorial('step', step);
  const item = { id: step, sequence: seq, targetId: id, prompt: row.prompt, interaction, answerVariants: variants,
    hints: [{ id: step + '-hint-1', level: 1, locale: 'ms-MY', text: row.hint1 },
      { id: step + '-hint-2', level: 2, locale: 'ms-MY', text: row.hint2 }],
    feedbackMessages: [{ id: fa, locale: 'ms-MY', text: row.acceptReason }, { id: fr, locale: 'ms-MY', text: row.rejectReason }] };
  if (!puzzleInstances[day]) {
    const template = ['situation-register.v1', 'word-form-meaning.v1', 'sentence-ordering.v1', 'context-expression-matching.v1'][day];
    puzzleInstances.push({ id: edition + '-puzzle-01', editionId: edition, templateRef: { id: template, version: 1 },
      authoringLocale: 'ms-MY', learningLocale: 'ms-MY',
      prompt: ['Pilih ayat yang sesuai dengan situasi.', 'Padankan perkataan dengan maksudnya.',
        'Susun perkataan untuk membina ayat.', 'Padankan setiap situasi dengan ayat yang sesuai.'][day],
      stepIds: [], targetIds: [], steps: [] });
  }
  const puzzle = puzzleInstances[day];
  puzzle.stepIds.push(step); puzzle.targetIds.push(id); puzzle.steps.push(item);
  const reviewId = edition + '-review-' + seq;
  reviewPrompts.push({ id: reviewId, targetId: id, transferContext: row.transfer, answerModel: row.model,
    introducedByEditionId: edition, editorialReviewIds: [editorial('reviewPrompt', reviewId)] });
  for (const [subjectType, subjectId] of [['step', step], ['reviewPrompt', reviewId]]) {
    const eid = 'cnt14-evidence-' + subjectId;
    evidenceLinks.push({ id: eid, subjectType, subjectId, sourceId, locator,
      claim: 'Lexical reference for ' + row.form + '. Original wording and context remain unreviewed.' });
    evidenceIds.push(eid);
  }
  allocation.push({ editionId: edition, puzzleId: puzzle.id, targetId: id, firstStepId: step, reviewPromptId: reviewId,
    linguisticRecordIds: linguisticIds, evidenceLinkIds: evidenceIds });
}
const graph = { targets, linguisticRecords, evidenceLinks, sources, rightsRecords, puzzleInstances, reviewPrompts, editorialReviews };
const ajv = new Ajv2020({ strict: false, validateFormats: false });
ajv.addSchema(read('content/schema/content.schema.v1.2.0.json'), 'pack');
for (const [collection, def] of Object.entries({ targets: 'target', linguisticRecords: 'linguisticRecord',
  evidenceLinks: 'evidenceLink', sources: 'source', rightsRecords: 'rightsRecord', puzzleInstances: 'puzzle',
  reviewPrompts: 'reviewPrompt', editorialReviews: 'editorialReview' })) {
  const validate = ajv.compile({ $ref: 'pack#/$defs/' + def });
  for (const item of graph[collection]) if (!validate(item)) throw Error(collection + ' ' + JSON.stringify(validate.errors));
}
const all = [...Object.values(graph).flat(), ...puzzleInstances.flatMap((p) => p.steps)];
const ids = new Set(all.map((x) => x.id));
if (ids.size !== all.length) throw Error('Duplicate ID');
const forms = [...prior.flatMap((g) => g.targets), ...targets].flatMap((t) => t.forms.map((f) => f.toLocaleLowerCase('ms-MY').normalize('NFC')));
if (new Set(forms).size !== forms.length) throw Error('Prior target collision');
for (const e of evidenceLinks) if (!ids.has(e.subjectId) || !ids.has(e.sourceId)) throw Error('Evidence ' + e.id);
for (const p of puzzleInstances) for (const s of p.steps) {
  if (s.hints.map((h) => h.level).join() !== '1,2' || s.answerVariants.some((v) =>
    !typedResponseIdentity(v.response) || !s.feedbackMessages.some((f) => f.id === v.feedbackRefId))) throw Error('Step ' + s.id);
}
write('content/drafts/cnt-14-arc4.json', graph);
write('artifacts/CNT-14/allocation.json', { priorGraphs: priorPaths.map((p) => 'content/drafts/' + p + '.json'), current: allocation });
write('artifacts/CNT-14/graph-report.json', { result: 'pass', schemaVersion: '1.2.0', targets: 20, linguisticRecords: 40,
  evidenceLinks: evidenceLinks.length, puzzles: 4, steps: 20, transferPrompts: 20, priorDistinctFormsChecked: 120,
  cumulativeDistinctForms: 140, editionCounts: { 'edition-25': 5, 'edition-26': 5, 'edition-27': 5, 'edition-28': 5 },
  promptWordCounts: puzzleInstances.flatMap((p) => p.steps.map((s) => ({ id: s.id, words: countWords(s.prompt) }))),
  limits: 'No Spark is authored here. Word counts for step prompts are informational; Spark bounds apply to CNT-15.' });
console.log('Validated 20 targets, 40 examples, 4 puzzles and 20 transfers');
