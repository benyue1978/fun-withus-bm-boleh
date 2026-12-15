import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { build } from 'vite';
import { buildEvaluationManifest, typedResponseIdentity as toolingIdentity } from '../../scripts/evaluation-manifest.mjs';
import { canonicalChecksum, packContentChecksum } from '../../scripts/canonical-content.mjs';
import { auditContentPack } from '../../tools/content-audit/audit.mjs';
import { projectLearnerPack } from '../../scripts/learner-projection.mjs';
import { bindEvaluationManifest, evaluateResponse, typedResponseIdentity } from '../../src/domain/response-evaluator.ts';

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const pack = read('../../content/schema/fixtures/v1.2.0/valid-complete-pack.json').pack;
const manifest = buildEvaluationManifest(pack);
const projection = projectLearnerPack(pack);
const fixture = read('../../content/templates/arc03/v1.0.0/conformance-cases.json');
const bound = bindEvaluationManifest(manifest, projection);
const unmatched = { outcome: 'unmatched' };

function requestFor(template, response) {
  const puzzle = manifest.puzzles.find((item) => item.id === template.sourceRef.puzzleId);
  return { contentRef: manifest.contentRef, puzzleId: puzzle.id, stepId: template.sourceRef.stepId,
    templateRef: puzzle.templateRef, response };
}

test('all independent ARC-03 expected cases use the browser evaluator', () => {
  assert.ok(bound);
  let count = 0;
  for (const template of fixture.templates) {
    for (const example of template.cases) {
      assert.deepEqual(evaluateResponse(bound, requestFor(template, example.response)), example.expected, example.caseId);
      count += 1;
    }
  }
  assert.equal(count, 25);
});

test('reject malformed shapes, extra keys, duplicate IDs and sparse arrays without feedback', () => {
  const template = fixture.templates[0];
  const request = requestFor(template, template.cases[0].response);
  const responses = [
    null, [], {}, { ...request.response, extra: true }, { ...request.response, optionId: '' },
    { ...request.response, optionId: ' A ' }, { ...request.response, optionId: 'unknown' },
    { ...request.response, [Symbol('extra')]: true },
    Object.defineProperty({}, 'kind', { enumerable: true, get() { throw Error('getter invoked'); } }),
    { kind: 'sentence-ordering', orderedItemIds: ['a', 'a'] },
    { kind: 'sentence-ordering', orderedItemIds: Array(2) },
    { kind: 'context-expression-matching', pairs: [{ leftItemId: 'a', rightItemId: 'b' }, { leftItemId: 'c', rightItemId: 'b' }] },
  ];
  for (const response of responses) assert.deepEqual(evaluateResponse(bound, { ...request, response }), unmatched);
  assert.equal(typedResponseIdentity(responses[8]), null);
  assert.equal(typedResponseIdentity(responses[9]), null);
  assert.equal(typedResponseIdentity(responses[10]), null);
  assert.equal(typedResponseIdentity(responses[11]), null);
});

test('reject wrong pack, puzzle, step, template and request keys', () => {
  const template = fixture.templates[0];
  const request = requestFor(template, template.cases[0].response);
  for (const bad of [
    { ...request, puzzleId: 'unknown' }, { ...request, stepId: 'unknown' },
    { ...request, templateRef: { ...request.templateRef, version: 2 } },
    { ...request, templateRef: { ...request.templateRef, id: 'word-form-meaning.v1' } },
    ...['packId', 'packVersion', 'checksum', 'schemaVersion'].map((key) => ({ ...request, contentRef: { ...request.contentRef, [key]: 'wrong' } })),
    { ...request, extra: true }, { ...request, templateRef: { ...request.templateRef, extra: true } },
  ]) assert.deepEqual(evaluateResponse(bound, bad), unmatched);
  assert.deepEqual(evaluateResponse(null, request), unmatched);
});

test('sequence order matters and pair-record order does not', () => {
  const sequence = fixture.templates.find((item) => item.interactionKind === 'sentence-ordering');
  const matching = fixture.templates.find((item) => item.interactionKind === 'context-expression-matching');
  const seq = sequence.cases.find((item) => item.caseId === 'accepted-route').response;
  const pairs = matching.cases.find((item) => item.caseId === 'accepted-route').response;
  assert.notEqual(typedResponseIdentity(seq), typedResponseIdentity({ ...seq, orderedItemIds: [...seq.orderedItemIds].reverse() }));
  assert.equal(typedResponseIdentity(pairs), typedResponseIdentity({ ...pairs, pairs: [...pairs.pairs].reverse() }));
  assert.deepEqual(evaluateResponse(bound, requestFor(matching, { ...pairs, pairs: [...pairs.pairs].reverse() })), { outcome: 'accepted', feedbackRefId: matching.cases[0].expected.feedbackRefId });
});

test('binding rejects duplicate, missing, stale and cross-step routes and copies input data', () => {
  const corruptions = [
    (m) => m.puzzles.push(m.puzzles[0]),
    (m) => { m.puzzles[1].id = m.puzzles[0].id; },
    (m) => { m.puzzles[0].steps[1].id = m.puzzles[0].steps[0].id; },
    (m) => { m.puzzles[0].steps[0].responseRoutes.push(globalThis.structuredClone(m.puzzles[0].steps[0].responseRoutes[0])); },
    (m) => { m.puzzles[0].steps[0].responseRoutes[0].feedbackRefId = 'unknown'; },
    (m) => { m.puzzles[0].steps[0].responseRoutes[0].response.optionId = 'unknown'; },
    (m) => { m.puzzles[0].templateRef.version = 2; },
    (m) => { m.contentRef.checksum = '0'.repeat(64); },
    (m) => { m.manifestVersion = '1.1.0'; },
    (m) => {
      const step = m.puzzles.flatMap((p) => p.steps).find((s) => s.responseRoutes[0].response.kind === 'sentence-ordering');
      step.responseRoutes[0].response.orderedItemIds.pop();
    },
    (m) => {
      const step = m.puzzles.flatMap((p) => p.steps).find((s) => s.responseRoutes[0].response.kind === 'context-expression-matching');
      step.responseRoutes[0].response.pairs.pop();
    },
  ];
  for (const corrupt of corruptions) {
    const copy = globalThis.structuredClone(manifest);
    corrupt(copy);
    assert.equal(bindEvaluationManifest(copy, projection), null);
  }
  const copy = globalThis.structuredClone(manifest);
  const snapshot = bindEvaluationManifest(copy, projection);
  const template = fixture.templates[0];
  const request = requestFor(template, template.cases[0].response);
  copy.puzzles.length = 0;
  assert.deepEqual(evaluateResponse(snapshot, request), template.cases[0].expected);
});

test('results and learner projection exclude answer routes and workflow metadata', () => {
  const forbidden = ['answerVariants', 'responseRoutes', 'decision', 'rationale', 'feedbackRefId', 'workflowStatus', 'releaseStatus'];
  function walk(value) {
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      assert.ok(!forbidden.includes(key), key);
      walk(child);
    }
  }
  walk(projection);
  const template = fixture.templates[0];
  assert.deepEqual(Object.keys(evaluateResponse(bound, requestFor(template, template.cases[0].response))).sort(), ['feedbackRefId', 'outcome']);
  assert.deepEqual(Object.keys(evaluateResponse(bound, requestFor(template, {}))), ['outcome']);
});

test('schema/audit tooling and evaluator share strict response identity', () => {
  assert.equal(toolingIdentity, typedResponseIdentity);
  const bad = [
    { kind: 'situation-register-choice', optionId: ' formal ' },
    { kind: 'sentence-ordering', orderedItemIds: ['a', 'a'] },
    { kind: 'context-expression-matching', pairs: [
      { leftItemId: 'a', rightItemId: 'x' }, { leftItemId: 'b', rightItemId: 'x' },
    ] },
  ];
  for (const response of bad) {
    assert.equal(toolingIdentity(response), null);
    const copy = globalThis.structuredClone(manifest);
    const route = copy.puzzles[0].steps[0].responseRoutes[0];
    route.response = response;
    assert.equal(bindEvaluationManifest(copy, projection), null);
    assert.deepEqual(evaluateResponse(bound, requestFor(fixture.templates[0], response)), unmatched);
  }
  const copy = globalThis.structuredClone(pack);
  const step = copy.puzzleInstances.flatMap((puzzle) => puzzle.steps)
    .find((item) => item.interaction.kind === 'context-expression-matching');
  const answer = step.answerVariants[0];
  const invalid = globalThis.structuredClone(copy);
  const invalidStep = invalid.puzzleInstances.flatMap((puzzle) => puzzle.steps)
    .find((item) => item.interaction.kind === 'context-expression-matching');
  invalidStep.answerVariants[0].response.pairs[1].rightItemId = invalidStep.answerVariants[0].response.pairs[0].rightItemId;
  assert.ok(auditContentPack({ pack: invalid }).errorIds.includes('INTERACTION-ANSWER-IDENTITY-001'));
  step.answerVariants.push({ ...globalThis.structuredClone(answer), id: 'conflicting-pair-route',
    decision: answer.decision === 'accept' ? 'reject' : 'accept',
    response: { ...answer.response, pairs: [...answer.response.pairs].reverse() } });
  assert.ok(auditContentPack({ pack: copy }).errorIds.includes('INTERACTION-ANSWER-CONFLICT-001'));
});

test('partial rejected ordering and matching routes do not invalidate the pack or match input', () => {
  const copy = globalThis.structuredClone(pack);
  const cases = [];
  for (const kind of ['sentence-ordering', 'context-expression-matching']) {
    const puzzle = copy.puzzleInstances.find((item) => item.steps[0].interaction.kind === kind);
    const step = puzzle.steps[0];
    const rejected = step.answerVariants.find((item) => item.decision === 'reject');
    if (kind === 'sentence-ordering') rejected.response.orderedItemIds.pop();
    else rejected.response.pairs.pop();
    cases.push({ puzzle, step, partial: rejected.response, accepted: step.answerVariants.find((item) => item.decision === 'accept') });
    const version = copy.contentVersions.find((item) => item.entityType === 'puzzle' && item.entityId === puzzle.id);
    version.checksum = canonicalChecksum(puzzle);
  }
  copy.contentVersions.find((item) => item.entityType === 'pack').checksum = packContentChecksum(copy);
  assert.equal(auditContentPack({ pack: copy }).structuralStatus, 'pass');
  const rebuilt = buildEvaluationManifest(copy);
  const binding = bindEvaluationManifest(rebuilt, projectLearnerPack(copy));
  assert.ok(binding);
  for (const { puzzle, step, partial, accepted } of cases) {
    const request = { contentRef: rebuilt.contentRef, puzzleId: puzzle.id, stepId: step.id, templateRef: puzzle.templateRef };
    assert.deepEqual(evaluateResponse(binding, { ...request, response: partial }), unmatched);
    assert.deepEqual(evaluateResponse(binding, { ...request, response: accepted.response }), {
      outcome: 'accepted', feedbackRefId: accepted.feedbackRefId,
    });
  }
});

test('Vite builds the evaluator for browsers and the resulting module runs without Node imports', async () => {
  const result = await build({ configFile: false, logLevel: 'silent', build: {
    lib: { entry: 'src/domain/response-evaluator.ts', formats: ['es'] }, write: false,
  } });
  const outputs = (Array.isArray(result) ? result : [result]).flatMap((item) => item.output);
  const chunk = outputs.find((item) => item.type === 'chunk' && item.isEntry);
  assert.ok(chunk);
  assert.deepEqual(chunk.imports, []);
  const module = await import('data:text/javascript;base64,' + Buffer.from(chunk.code).toString('base64'));
  const browserBound = module.bindEvaluationManifest(manifest, projection);
  const template = fixture.templates[0];
  assert.deepEqual(module.evaluateResponse(browserBound, requestFor(template, template.cases[0].response)), template.cases[0].expected);
});
