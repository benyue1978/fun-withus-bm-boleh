import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { bindEvaluationManifest, evaluateResponse, typedResponseIdentity } from '../src/domain/response-evaluator.ts';
import { openAttemptContext, initialAttempt, transitionAttempt, resumeAttempt } from '../src/domain/puzzle-attempt.ts';
import { buildEvaluationManifest } from './evaluation-manifest.mjs';
import { projectLearnerPack } from './learner-projection.mjs';
import { sentenceOrderData } from '../tests/browser/fixtures/sentence-order-data.mjs';
import { createWordFormData } from '../tests/browser/fixtures/word-form-data.mjs';

const read = p => readFileSync(p);
const sha = p => createHash('sha256').update(read(p)).digest('hex');
const fixture = JSON.parse(read('content/schema/fixtures/v1.2.0/valid-complete-pack.json'));
const base = { manifest: buildEvaluationManifest(fixture.pack), projection: projectLearnerPack(fixture.pack) };
const vectors = JSON.parse(read('content/templates/arc03/v1.0.0/conformance-cases.json'));
export function runConformance() {
  const results = [];
  function check(id, expected, actual) {
    results.push({ id, expected, actual, pass: JSON.stringify(expected) === JSON.stringify(actual) });
  }
  const bound = bindEvaluationManifest(base.manifest, base.projection);
  if (!bound) throw Error('Fixture binding failed');
  for (const t of vectors.templates) {
    const puzzle = base.manifest.puzzles.find(p => p.id === t.sourceRef.puzzleId);
    for (const c of t.cases) {
      const actual = evaluateResponse(bound, { contentRef: base.manifest.contentRef, puzzleId: puzzle.id,
        stepId: t.sourceRef.stepId, templateRef: t.templateRef, response: c.response });
      check(t.templateRef.id + '/' + c.caseId, c.expected, actual);
    }
    const ctx = openAttemptContext(base.manifest, base.projection, puzzle.id, t.sourceRef.stepId);
    if (!ctx) throw Error('Missing context');
    let s = initialAttempt(ctx);
    for (let level = 1; level <= 2; level++) {
      const next = transitionAttempt(ctx, s, { kind: 'hint' }); s = next.state;
      check(t.templateRef.id + '/hint-' + level, [level, 'hint-' + level + '-shown'], [s.hintLevel, s.phase]);
    }
    check(t.templateRef.id + '/hint-limit', 2, transitionAttempt(ctx, s, { kind: 'hint' }).state.hintLevel);
    s = transitionAttempt(ctx, s, { kind: 'edit', draft: t.cases[1].response }).state;
    s = transitionAttempt(ctx, s, { kind: 'submit', id: 'qa-attempt-1', submittedAtUtc: '2027-02-01T00:00:00Z' }).state;
    check(t.templateRef.id + '/rejected', 'rejected', s.phase);
    s = transitionAttempt(ctx, s, { kind: 'retry' }).state;
    check(t.templateRef.id + '/retry', ['input-in-progress', 2, 1], [s.phase, s.hintLevel, s.submissionCount]);
    s = transitionAttempt(ctx, s, { kind: 'edit', draft: t.cases[0].response }).state;
    s = transitionAttempt(ctx, s, { kind: 'submit', id: 'qa-attempt-2', submittedAtUtc: '2027-02-01T00:00:01Z' }).state;
    check(t.templateRef.id + '/accepted-after-retry', ['accepted', 2], [s.phase, s.submissionCount]);
    const exited = transitionAttempt(ctx, s, { kind: 'exit' }).state;
    check(t.templateRef.id + '/resume', 'accepted', resumeAttempt(ctx, exited).state?.phase ?? 'unavailable');
  }
  // IDs carry identity. Display punctuation, whitespace and case never normalize into an ID.
  for (const optionId of ['edition-01-step-1-option-a.', 'Edition-01-step-1-option-a', ' edition-01-step-1-option-a ']) {
    const t = vectors.templates[0];
    check('exact-id/' + optionId, { outcome: 'unmatched' }, evaluateResponse(bound, { contentRef: base.manifest.contentRef,
      puzzleId: t.sourceRef.puzzleId, stepId: t.sourceRef.stepId, templateRef: t.templateRef, response: { kind: 'situation-register-choice', optionId } }));
  }
  const pair = vectors.templates[3].cases[0].response;
  check('matching/pair-order', typedResponseIdentity(pair), typedResponseIdentity({ ...pair, pairs: [...pair.pairs].reverse() }));
  for (const [name, data, puzzleId, stepId] of [
    ['word-form', createWordFormData(), 'edition-02-puzzle', 'edition-02-step-1'],
    ['sentence', sentenceOrderData(), 'edition-03-puzzle', 'edition-03-step-1'],
  ]) {
    const b = bindEvaluationManifest(data.manifest, data.projection);
    const p = data.manifest.puzzles.find(x => x.id === puzzleId);
    const step = p.steps.find(x => x.id === stepId);
    const route = step.responseRoutes.find(x => x.outcome === 'accepted');
    const req = { contentRef: data.manifest.contentRef, puzzleId, stepId, templateRef: p.templateRef, response: route.response };
    check(name + '/bound-accept', 'accepted', evaluateResponse(b, req).outcome);
    if (name === 'sentence') {
      const alternate = step.responseRoutes.filter(x => x.outcome === 'accepted')[1];
      check('sentence/explicit-alternate', 'accepted', evaluateResponse(b, { ...req, response: alternate.response }).outcome);
    }
  }
  return results;
}
export function report() {
  const pins = ['content/templates/puzzle-template-contracts.v1.0.0.json',
    'content/templates/arc03/v1.0.0/conformance-cases.json',
    'content/schema/fixtures/v1.2.0/valid-complete-pack.json',
    'src/domain/response-evaluator.ts', 'src/domain/puzzle-attempt.ts',
    'src/components/WordFormMeaning.tsx', 'src/components/SentenceOrderingPuzzle.tsx',
    'tests/browser/fixtures/word-form-data.mjs', 'tests/browser/fixtures/sentence-order-data.mjs']
    .map(path => ({ path, sha256: sha(path), revision: path === 'src/components/SentenceOrderingPuzzle.tsx'
      ? 'sha256:' + sha(path) : '8e9f296d92ce7bb30bf05b1291c8f2a562257c6d' }));
  return { format: 'bm-boleh-qa02-conformance', version: 1, pins,
    normalization: 'Typed IDs are exact and case/punctuation sensitive. Display text is not an answer identity. Matching pairs are sorted by ID; sentence order is significant.',
    results: runConformance() };
}
if (process.argv[1] && import.meta.url === new URL('file://' + process.argv[1]).href) {
  const result = report();
  const file = 'artifacts/QA-02/expected-actual.json';
  if (process.argv.includes('--write')) writeFileSync(file, JSON.stringify(result, null, 2) + '\n');
  else if (JSON.stringify(JSON.parse(read(file))) !== JSON.stringify(result)) throw Error('Stale QA-02 report');
  if (result.results.some(r => !r.pass)) throw Error('Conformance failure');
  console.log(result.results.length + ' vectors passed');
}
