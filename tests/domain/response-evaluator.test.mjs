import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { URL } from 'node:url';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { build } from 'vite';
import { buildEvaluationManifest } from '../../scripts/evaluation-manifest.mjs';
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
