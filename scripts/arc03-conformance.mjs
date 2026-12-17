import Ajv2020 from 'ajv/dist/2020.js';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { buildArc03Fixture } from './build-arc03-fixtures.mjs';
import { buildEvaluationManifest } from './evaluation-manifest.mjs';
import { bindEvaluationManifest, evaluateResponse } from '../src/domain/response-evaluator.ts';
import { projectLearnerPack } from './learner-projection.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contractPath = path.join(root, 'content/templates/puzzle-template-contracts.v1.0.0.json');
const fixturePath = path.join(root, 'content/templates/arc03/v1.0.0/conformance-cases.json');
const readBytes = (filename) => readFileSync(filename);
const readJson = (filename) => JSON.parse(readBytes(filename).toString('utf8'));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

function getTemplateSchemaValidator(ajv, sourceSchema, reference) {
  const [filename, pointer] = reference.split('#');
  assert.equal(filename, path.basename('content/schema/content.schema.v1.2.0.json'), `Unexpected schema source for ${reference}.`);
  assert.ok(pointer?.startsWith('/$defs/'), `Invalid schema pointer ${reference}.`);
  const ref = `${sourceSchema.$id}#${pointer}`;
  return ajv.compile({ $ref: ref });
}

function validateSourcePins(contract) {
  for (const pin of [
    contract.sourceContract.contentSchema,
    contract.sourceContract.learnerProjectionSchema,
    contract.sourceContract.evaluationManifestSchema,
    contract.sourceContract.sourceFixture,
    contract.sourceContract.schemaValidator,
    contract.sourceContract.learnerProjectionTool,
    contract.sourceContract.evaluationManifestTool,
    contract.sourceContract.canonicalContentTool,
    contract.sourceContract.portableContract,
    contract.sourceContract.sourceEvidencePacket,
    contract.sourceContract.sourceEvidenceManifest,
  ]) {
    // Preserve the source revisions pinned by the immutable ARC-03 contract.
    const historicalTools = new Map([
      [contract.sourceContract.schemaValidator, 'artifacts/SCHEMA-01/historical/schema-validate.v1.2.mjs.txt'],
      [contract.sourceContract.learnerProjectionTool, 'artifacts/SCHEMA-01/historical/learner-projection.v1.2.mjs.txt'],
      [contract.sourceContract.evaluationManifestTool, 'artifacts/ENG-01/historical/evaluation-manifest.v1.2.mjs.txt'],
    ]);
    const sourcePath = historicalTools.get(pin) ?? pin.path;
    const bytes = readBytes(path.join(root, sourcePath));
    assert.equal(sha256(bytes), pin.sha256, `SHA-256 pin mismatch for ${pin.path}.`);
  }
}

function assertProjectionWorkflowSafe(value, contract, location = '$') {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertProjectionWorkflowSafe(item, contract, `${location}[${index}]`));
    return;
  }
  if (!value || typeof value !== 'object') {
    if (typeof value === 'string') assert.equal(contract.internalValuesNeverRendered.includes(value), false, `Internal workflow value leaked at ${location}.`);
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    assert.equal(contract.internalFieldsNeverRendered.includes(key), false, `Internal field ${key} leaked at ${location}.`);
    assertProjectionWorkflowSafe(child, contract, `${location}.${key}`);
  }
}

export function runArc03Conformance() {
  const contract = readJson(contractPath);
  const fixture = readJson(fixturePath);
  assert.equal(contract.format, 'bm-boleh-puzzle-template-contracts');
  assert.equal(contract.contractVersion, '1.0.0');
  assert.equal(contract.schemaVersion, '1.2.0');
  for (const required of ['pack.schemaVersion', 'pack.contentVersionId', 'pack.checksum', 'puzzle.id', 'puzzle.contentVersionId', 'puzzle.checksum', 'templateRef.id', 'templateRef.version', 'stepId', 'response', 'submittedAtUtc']) {
    assert.ok(contract.attemptSnapshotRequired.includes(required), `Attempt snapshot is missing ${required}.`);
  }
  validateSourcePins(contract);
  assert.deepEqual(fixture, buildArc03Fixture(), 'Committed conformance fixture is stale; regenerate it with pnpm template:fixtures:arc03.');

  const sourceFixture = readJson(path.join(root, contract.sourceContract.sourceFixture.path));
  const pack = sourceFixture.pack;
  const sourceSchema = readJson(path.join(root, contract.sourceContract.contentSchema.path));
  const projectionSchema = readJson(path.join(root, contract.sourceContract.learnerProjectionSchema.path));
  const evaluatorSchema = readJson(path.join(root, contract.sourceContract.evaluationManifestSchema.path));
  const ajv = new Ajv2020({ allErrors: true, strict: true });
  ajv.addSchema(sourceSchema);
  ajv.addSchema(projectionSchema);
  ajv.addSchema(evaluatorSchema);
  const validatePack = ajv.compile(sourceSchema);
  const validateProjection = ajv.compile(projectionSchema);
  const validateEvaluator = ajv.compile(evaluatorSchema);
  const validateResult = ajv.compile(contract.evaluatorResultSchema);
  const evaluationManifest = buildEvaluationManifest(pack);
  const learnerProjection = projectLearnerPack(pack);

  assert.equal(validatePack(pack), true, ajv.errorsText(validatePack.errors));
  assert.equal(validateProjection(learnerProjection), true, ajv.errorsText(validateProjection.errors));
  assert.equal(validateEvaluator(evaluationManifest), true, ajv.errorsText(validateEvaluator.errors));
  assertProjectionWorkflowSafe(learnerProjection, contract);
  const bound = bindEvaluationManifest(evaluationManifest, learnerProjection);
  assert.ok(bound, 'Validated v1.2 manifest and projection must bind without ambiguity.');
  assert.equal(evaluationManifest.contentRef.schemaVersion, contract.schemaVersion);
  assert.equal(evaluationManifest.contentRef.checksum, fixture.sourceRef.contentChecksum);
  assert.equal(fixture.sourceRef.acceptedMergeCommit, contract.sourceContract.acceptedMergeCommit);
  assert.equal(fixture.sourceRef.sourceFixtureSha256, contract.sourceContract.sourceFixture.sha256);

  const expectedKinds = new Set([
    'situation-register-choice',
    'word-form-meaning',
    'sentence-ordering',
    'context-expression-matching',
  ]);
  assert.equal(contract.templates.length, expectedKinds.size, 'Exactly four MVP templates are required.');
  assert.equal(pack.templates.length, contract.templates.length, 'The pinned source pack must declare exactly the four MVP templates.');
  for (const requiredState of ['step-ready', 'hint-1-shown', 'hint-2-shown', 'submitted', 'accepted', 'rejected', 'unmatched', 'retry-or-exit', 'debrief-or-exit', 'recovered-from-interruption']) {
    assert.ok(contract.journeyStates.includes(requiredState), `Journey contract is missing ${requiredState}.`);
  }
  assert.equal(fixture.templates.length, contract.templates.length);
  assert.deepEqual(new Set(contract.templates.map(({ interactionKind }) => interactionKind)), expectedKinds);
  assert.equal(new Set(contract.templates.map(({ templateRef }) => `${templateRef.id}@${templateRef.version}`)).size, contract.templates.length);
  assert.deepEqual(
    new Set(pack.templates.map(({ id, version }) => `${id}@${version}`)),
    new Set(contract.templates.map(({ templateRef }) => `${templateRef.id}@${templateRef.version}`)),
    'Contract and source fixture template IDs/versions differ.',
  );

  let caseCount = 0;
  const outcomes = { accepted: 0, rejected: 0, unmatched: 0 };
  for (let index = 0; index < contract.templates.length; index += 1) {
    const template = contract.templates[index];
    const examples = fixture.templates[index];
    for (const field of ['objective', 'completionRule', 'identityRule', 'keyboardSemantics', 'invalidInputRule']) {
      assert.ok(typeof template[field] === 'string' && template[field].trim().length > 0, `${template.templateRef.id} is missing ${field}.`);
    }
    assert.deepEqual(examples.templateRef, template.templateRef);
    assert.equal(examples.interactionKind, template.interactionKind);
    assert.equal(examples.interaction.kind, template.interactionKind);

    const contentTemplate = pack.templates.find(({ id, version }) => id === template.templateRef.id && version === template.templateRef.version);
    assert.ok(contentTemplate, `Missing schema-bound template ${template.templateRef.id}@${template.templateRef.version}.`);
    for (const field of ['interactionKind', 'normalizationPolicy', 'evaluationPolicy', 'a11yContract']) {
      assert.equal(contentTemplate[field], template[field], `${field} does not match the accepted v1.2.0 template record.`);
    }
    const validateInteraction = getTemplateSchemaValidator(ajv, sourceSchema, template.interactionSchemaRef);
    const validateResponse = getTemplateSchemaValidator(ajv, sourceSchema, template.responseSchemaRef);
    assert.equal(validateInteraction(examples.interaction), true, ajv.errorsText(validateInteraction.errors));

    const sourcePuzzle = pack.puzzleInstances.find(({ id }) => id === examples.sourceRef.puzzleId);
    const projectionPuzzle = learnerProjection.puzzles.find(({ id }) => id === examples.sourceRef.puzzleId);
    const sourceStep = sourcePuzzle?.steps.find(({ id }) => id === examples.sourceRef.stepId);
    const projectedStep = projectionPuzzle?.steps.find(({ id }) => id === examples.sourceRef.stepId);
    assert.ok(sourceStep && projectedStep, `Source/projection step not found for ${template.templateRef.id}.`);
    assert.deepEqual(sourceStep.interaction, examples.interaction, 'Fixture interaction must be copied from the pinned source pack.');
    assert.ok(examples.cases.some(({ caseId }) => caseId === 'accepted-route'));
    assert.ok(examples.cases.some(({ caseId }) => caseId === 'rejected-route'));
    assert.ok(examples.cases.some(({ caseId }) => caseId === 'unknown-item-id'));
    assert.ok(examples.cases.some(({ caseId }) => caseId === 'wrong-interaction-kind'));
    assert.ok(examples.cases.some(({ caseId }) => caseId === 'unexpected-response-field'));
    if (template.interactionKind === 'sentence-ordering') assert.ok(examples.cases.some(({ caseId }) => caseId === 'partial-sequence-is-incomplete'));
    if (template.interactionKind === 'context-expression-matching') assert.ok(examples.cases.some(({ caseId }) => caseId === 'partial-matching-is-incomplete'));

    for (const example of examples.cases) {
      caseCount += 1;
      const responseIsValid = validateResponse(example.response);
      assert.equal(responseIsValid, example.responseSchemaValid, `${template.templateRef.id}/${example.caseId}: typed response schema result differs.`);
      const actual = evaluateResponse(bound, { contentRef: evaluationManifest.contentRef, puzzleId: sourcePuzzle.id, stepId: sourceStep.id, templateRef: sourcePuzzle.templateRef, response: example.response });
      assert.deepEqual(actual, example.expected, `${template.templateRef.id}/${example.caseId}: evaluator output differs.`);
      assert.equal(validateResult(actual), true, ajv.errorsText(validateResult.errors));
      outcomes[actual.outcome] += 1;

      if (actual.feedbackRefId) {
        const projectedMessage = projectedStep.feedbackMessages.find(({ id }) => id === actual.feedbackRefId);
        assert.ok(projectedMessage, `${template.templateRef.id}/${example.caseId}: feedback ID does not resolve in the learner projection.`);
        assert.equal(example.expectedFeedbackText, projectedMessage.text, `${template.templateRef.id}/${example.caseId}: feedback text differs from the pinned projection.`);
      } else {
        assert.equal(Object.hasOwn(example, 'expectedFeedbackText'), false, 'Unmatched response cannot carry feedback text.');
      }

      if (example.caseId === 'reversed-order-is-distinct') assert.notEqual(actual.outcome, 'accepted');
      if (example.caseId === 'pair-record-order-is-insignificant') assert.equal(actual.outcome, 'accepted');
      if (example.caseId === 'reused-context-is-invalid') assert.equal(actual.outcome, 'unmatched');
      if (['unknown-item-id', 'wrong-interaction-kind', 'unexpected-response-field', 'reused-context-is-invalid', 'partial-sequence-is-incomplete', 'partial-matching-is-incomplete'].includes(example.caseId)) {
        assert.deepEqual(actual, { outcome: 'unmatched' }, 'Invalid or unresolved input must not carry a feedback reference.');
      }
    }
  }

  assert.ok(outcomes.accepted >= 4, 'Each template needs one accepted conformance route.');
  assert.ok(outcomes.rejected >= 4, 'Each template needs one rejected conformance route.');
  assert.ok(outcomes.unmatched >= 14, 'Every template needs malformed, incomplete, or unresolved recovery examples.');
  return { templates: contract.templates.length, cases: caseCount, outcomes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = runArc03Conformance();
  process.stdout.write(`ARC-03 v${'1.0.0'} conformance passed: ${result.templates} templates, ${result.cases} response cases; accepted=${result.outcomes.accepted}, rejected=${result.outcomes.rejected}, unmatched=${result.outcomes.unmatched}.\n`);
}
