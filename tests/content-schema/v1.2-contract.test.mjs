import assert from 'node:assert/strict';
import Ajv2020 from 'ajv/dist/2020.js';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildEvaluationManifest, evaluateResponse } from '../../scripts/evaluation-manifest.mjs';
import { projectLearnerPack } from '../../scripts/learner-projection.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const schemaDir = path.join(root, 'content/schema');
const fixtureDir = path.join(schemaDir, 'fixtures/v1.2.0');
const checksum = 'a'.repeat(64);
const feedback = (id, text) => ({ id, locale: 'ms-MY', text });

function readJson(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function makePack() {
  const cases = [
    {
      id: 'choice-step', kind: 'situation-register-choice',
      interaction: { kind: 'situation-register-choice', options: [{ id: 'casual', label: 'Synthetic casual', register: 'casual' }, { id: 'formal', label: 'Synthetic formal', register: 'formal' }] },
      accepted: { kind: 'situation-register-choice', optionId: 'formal' },
      rejected: { kind: 'situation-register-choice', optionId: 'casual' },
    },
    {
      id: 'meaning-step', kind: 'word-form-meaning',
      interaction: { kind: 'word-form-meaning', forms: [{ id: 'form', text: 'Synthetic form' }], meanings: [{ id: 'meaning-a', text: 'Synthetic meaning A' }, { id: 'meaning-b', text: 'Synthetic meaning B' }] },
      accepted: { kind: 'word-form-meaning', formId: 'form', meaningId: 'meaning-b' },
      rejected: { kind: 'word-form-meaning', formId: 'form', meaningId: 'meaning-a' },
    },
    {
      id: 'ordering-step', kind: 'sentence-ordering',
      interaction: { kind: 'sentence-ordering', items: [{ id: 'first', text: 'Synthetic first' }, { id: 'second', text: 'Synthetic second' }] },
      accepted: { kind: 'sentence-ordering', orderedItemIds: ['first', 'second'] },
      rejected: { kind: 'sentence-ordering', orderedItemIds: ['second', 'first'] },
    },
    {
      id: 'matching-step', kind: 'context-expression-matching',
      interaction: { kind: 'context-expression-matching', leftItems: [{ id: 'left-a', text: 'Synthetic context A' }, { id: 'left-b', text: 'Synthetic context B' }], rightItems: [{ id: 'right-a', text: 'Synthetic expression A' }, { id: 'right-b', text: 'Synthetic expression B' }] },
      accepted: { kind: 'context-expression-matching', pairs: [{ leftItemId: 'left-a', rightItemId: 'right-a' }, { leftItemId: 'left-b', rightItemId: 'right-b' }] },
      rejected: { kind: 'context-expression-matching', pairs: [{ leftItemId: 'left-a', rightItemId: 'right-b' }, { leftItemId: 'left-b', rightItemId: 'right-a' }] },
    },
  ];

  const puzzleInstances = cases.map(({ id, interaction, accepted, rejected }, index) => {
    const puzzleId = `puzzle-${index + 1}`;
    return {
      id: puzzleId, editionId: `edition-${index + 1}`,
      templateRef: { id: `template-${index + 1}`, version: 1 },
      authoringLocale: 'en', learningLocale: 'ms-MY', prompt: 'Synthetic prompt',
      steps: [{
        id, sequence: 1, targetId: `target-${index + 1}`, prompt: 'Synthetic step prompt', interaction,
        hints: [
          { id: `${id}-hint-1`, level: 1, locale: 'ms-MY', text: 'Notice the relationship.' },
          { id: `${id}-hint-2`, level: 2, locale: 'ms-MY', text: 'Compare the context and register.' },
        ],
        feedbackMessages: [feedback(`${id}-accepted`, 'The response fits this context.'), feedback(`${id}-rejected`, 'Try a different relationship.')],
        answerVariants: [
          { id: `${id}-answer-accepted`, response: accepted, decision: 'accept', feedbackRefId: `${id}-accepted`, rationale: 'Internal accepted rationale.' },
          { id: `${id}-answer-rejected`, response: rejected, decision: 'reject', feedbackRefId: `${id}-rejected`, rationale: 'Internal rejected rationale.' },
        ],
      }],
    };
  });
  const contentVersions = [
    { id: 'pack-version-1', entityType: 'pack', entityId: 'pack-v12', checksum },
    ...puzzleInstances.map(({ id }) => ({ id: `${id}-version-1`, entityType: 'puzzle', entityId: id, checksum })),
  ];
  return {
    format: 'bm-boleh-content-pack', schemaVersion: '1.2.0', packId: 'pack-v12', packVersion: '1.2.0', locale: 'en',
    contentVersions, editionTimezone: 'Asia/Kuala_Lumpur', editionReleaseLocalTime: '07:00',
    editions: puzzleInstances.map((puzzle, index) => ({ id: puzzle.editionId, releaseLocalDate: `2026-12-${String(index + 1).padStart(2, '0')}`, editionType: 'daily', arcId: null, puzzleInstanceId: puzzle.id, sparkId: `spark-${index + 1}` })),
    targets: [], puzzleInstances, sparks: [], highlightRefs: [], reviewPrompts: [],
  };
}

test('v1.2 projection exposes authored hints and feedback but no answer routing or internal rationale', () => {
  const pack = makePack();
  const projection = projectLearnerPack(pack);

  assert.equal(projection.schemaVersion, '1.2.0');
  assert.deepEqual(projection.contentVersionRef, { id: 'pack-version-1', checksum });
  for (const puzzle of projection.puzzles) {
    const sourceStep = pack.puzzleInstances.find(({ id }) => id === puzzle.id).steps[0];
    const projectedStep = puzzle.steps[0];
    assert.deepEqual(projectedStep.hints, sourceStep.hints);
    assert.deepEqual(projectedStep.feedbackMessages, sourceStep.feedbackMessages);
    assert.equal(puzzle.contentVersionRef.checksum, checksum);
    assert.equal('answerVariants' in projectedStep, false);
    assert.equal('rationale' in projectedStep, false);
    assert.equal('decision' in projectedStep, false);
    assert.equal('feedbackRefId' in projectedStep, false);
    assert.equal('contentVersionRef' in projectedStep, false);
  }
});

test('v1.2 projection rebuilds each hint and feedback record from its explicit allowlist', () => {
  const pack = makePack();
  const step = pack.puzzleInstances[0].steps[0];
  step.hints[0].authorNote = 'internal author note';
  step.feedbackMessages[0].rightsStatus = 'unverified';
  step.feedbackMessages[0].releaseStatus = 'agent-reviewed';

  const projected = projectLearnerPack(pack).puzzles[0].steps[0];
  assert.deepEqual(projected.hints[0], {
    id: 'choice-step-hint-1', level: 1, locale: 'ms-MY', text: 'Notice the relationship.',
  });
  assert.deepEqual(projected.feedbackMessages[0], {
    id: 'choice-step-accepted', locale: 'ms-MY', text: 'The response fits this context.',
  });
});

test('v1.2 evaluator returns only accepted/rejected feedback references or explicit unmatched', () => {
  const pack = makePack();
  const manifest = buildEvaluationManifest(pack);

  assert.equal(manifest.manifestVersion, '1.2.0');
  assert.match(manifest.contentRef.checksum, /^[a-f0-9]{64}$/);
  const expected = [
    ['puzzle-1', 'choice-step', { kind: 'situation-register-choice', optionId: 'formal' }, { outcome: 'accepted', feedbackRefId: 'choice-step-accepted' }],
    ['puzzle-2', 'meaning-step', { kind: 'word-form-meaning', formId: 'form', meaningId: 'meaning-a' }, { outcome: 'rejected', feedbackRefId: 'meaning-step-rejected' }],
    ['puzzle-3', 'ordering-step', { kind: 'sentence-ordering', orderedItemIds: ['second', 'first'] }, { outcome: 'rejected', feedbackRefId: 'ordering-step-rejected' }],
    ['puzzle-4', 'matching-step', { kind: 'context-expression-matching', pairs: [{ leftItemId: 'left-b', rightItemId: 'right-b' }, { leftItemId: 'left-a', rightItemId: 'right-a' }] }, { outcome: 'accepted', feedbackRefId: 'matching-step-accepted' }],
  ];
  for (const [puzzleId, stepId, response, result] of expected) {
    assert.deepEqual(evaluateResponse(manifest, puzzleId, stepId, response), result);
  }
  assert.deepEqual(
    evaluateResponse(manifest, 'puzzle-1', 'choice-step', { kind: 'situation-register-choice', optionId: 'unknown' }),
    { outcome: 'unmatched' },
  );
  assert.deepEqual(
    evaluateResponse(manifest, 'puzzle-1', 'choice-step', { kind: 'situation-register-choice', optionId: 'formal', feedbackRefId: 'forged-reference' }),
    { outcome: 'unmatched' },
    'a response with fields outside the typed contract must not match a valid route',
  );
  assert.deepEqual(
    evaluateResponse({ puzzles: 'malformed' }, 'puzzle-1', 'choice-step', { kind: 'situation-register-choice', optionId: 'formal' }),
    { outcome: 'unmatched' },
    'malformed evaluator input must recover as unmatched instead of crashing the learner flow',
  );

  const serializedResult = JSON.stringify(expected.map(([puzzleId, stepId, response]) => evaluateResponse(manifest, puzzleId, stepId, response)));
  assert.doesNotMatch(serializedResult, /answer-accepted|answer-rejected|rationale|optionId|formId|orderedItemIds|pairs/);
  const serializedProjection = JSON.stringify(projectLearnerPack(pack));
  assert.doesNotMatch(serializedProjection, /answer-accepted|answer-rejected|Internal accepted rationale|Internal rejected rationale|"decision"|"feedbackRefId"/);
});

test('v1.2 schemas accept the complete four-interaction fixture and reject allowlist violations', () => {
  const fixture = readJson(path.join(fixtureDir, 'valid-complete-pack.json'));
  const contentSchema = readJson(path.join(schemaDir, 'content.schema.v1.2.0.json'));
  const projectionSchema = readJson(path.join(schemaDir, 'learner-projection.v1.2.0.schema.json'));
  const evaluatorSchema = readJson(path.join(schemaDir, 'evaluation-manifest.v1.2.0.schema.json'));
  const evaluator = readJson(path.join(fixtureDir, fixture.evaluationManifestFile));
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  ajv.addSchema(contentSchema);
  const validatePack = ajv.compile(contentSchema);
  const validateProjection = ajv.compile(projectionSchema);
  const validateEvaluator = ajv.compile(evaluatorSchema);

  assert.equal(validatePack(fixture.pack), true, ajv.errorsText(validatePack.errors));
  assert.equal(validateProjection(fixture.learnerProjection), true, ajv.errorsText(validateProjection.errors));
  assert.equal(validateEvaluator(evaluator), true, ajv.errorsText(validateEvaluator.errors));

  const interactionKinds = new Set(fixture.pack.puzzleInstances.flatMap((puzzle) => puzzle.steps.map((step) => step.interaction.kind)));
  assert.deepEqual([...interactionKinds].sort(), [
    'context-expression-matching', 'sentence-ordering', 'situation-register-choice', 'word-form-meaning',
  ]);
  for (const puzzle of fixture.pack.puzzleInstances) for (const step of puzzle.steps) {
    assert.deepEqual(step.hints.map(({ level }) => level), [1, 2]);
    assert.ok(step.answerVariants.some(({ decision }) => decision === 'accept'));
    assert.ok(step.answerVariants.some(({ decision }) => decision === 'reject'));
  }

  const missingHint = structuredClone(fixture.pack);
  missingHint.puzzleInstances[0].steps[0].hints.pop();
  assert.equal(validatePack(missingHint), false, 'exactly two hint records are required');
  const missingRouteReference = structuredClone(fixture.pack);
  delete missingRouteReference.puzzleInstances[0].steps[0].answerVariants[0].feedbackRefId;
  assert.equal(validatePack(missingRouteReference), false, 'every answer route requires a feedback reference');
  const leakedProjection = structuredClone(fixture.learnerProjection);
  leakedProjection.puzzles[0].steps[0].answerVariants = [];
  assert.equal(validateProjection(leakedProjection), false, 'answer routing cannot enter the learner projection');
  const leakedEvaluator = structuredClone(evaluator);
  leakedEvaluator.puzzles[0].steps[0].responseRoutes[0].rationale = 'private source rationale';
  assert.equal(validateEvaluator(leakedEvaluator), false, 'evaluator routes cannot carry author rationale');
});

test('rights withdrawal redacts historical feedback and never substitutes the new snapshot text', () => {
  const example = readJson(path.join(fixtureDir, 'examples/rights-withdrawal-redaction.v1.2.0.json'));
  const fixture = readJson(path.join(fixtureDir, 'valid-complete-pack.json'));
  const oldHistory = example.oldAttemptAfterWithdrawal;
  const newProjectionText = JSON.stringify(example.newProjectionExcerpt);
  const sourcePuzzle = fixture.pack.puzzleInstances.find(({ id }) => id === oldHistory.puzzleRef.id);
  const sourcePuzzleVersion = fixture.pack.contentVersions.find(({ entityType, entityId }) => entityType === 'puzzle' && entityId === sourcePuzzle.id);

  assert.equal(example.oldAttemptBeforeWithdrawal.feedbackText, example.restrictedText);
  assert.equal(oldHistory.feedbackText, null);
  assert.equal(oldHistory.historyStatus, 'rights-redacted');
  assert.equal(oldHistory.feedbackRefId, example.oldAttemptBeforeWithdrawal.feedbackRefId, 'redaction preserves the original message reference for attribution');
  assert.equal(oldHistory.feedbackRefStatus, 'redacted', 'consumers must not resolve a withdrawn message from another snapshot');
  assert.ok(oldHistory.redactedMessageIds.includes(example.oldAttemptBeforeWithdrawal.feedbackRefId));
  assert.equal(oldHistory.packRef.checksum, example.oldProjectionRef.checksum, 'the original attempt pin is preserved');
  assert.deepEqual(oldHistory.puzzleRef, {
    id: sourcePuzzle.id, contentVersionId: sourcePuzzleVersion.id, checksum: sourcePuzzleVersion.checksum,
  }, 'the attempt pins the exact puzzle version containing its displayed hint and feedback records');
  assert.deepEqual(oldHistory.templateRef, sourcePuzzle.templateRef, 'the attempt pins the exact interaction template revision');
  assert.notEqual(example.newProjectionRef.checksum, example.oldProjectionRef.checksum, 'the new pack snapshot has a new checksum');
  assert.doesNotMatch(newProjectionText, new RegExp(example.restrictedText));
  assert.match(newProjectionText, /Synthetic replacement after rights withdrawal/);
  assert.equal(example.expected.replacementTextAppliedToOldAttempt, false);
});
