import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { packContentChecksum } from './canonical-content.mjs';
import { projectLearnerPack } from './learner-projection.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contractPath = path.join(root, 'content/templates/puzzle-template-contracts.v1.0.0.json');
const fixtureOutputPath = path.join(root, 'content/templates/arc03/v1.0.0/conformance-cases.json');
const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const readJson = (filename) => JSON.parse(readFileSync(filename, 'utf8'));

function sameTemplateRef(left, right) {
  return left?.id === right?.id && left?.version === right?.version;
}

function getUnsupportedResponse(response) {
  switch (response.kind) {
    case 'situation-register-choice': return { ...response, optionId: 'arc03-unknown-option' };
    case 'word-form-meaning': return { ...response, meaningId: 'arc03-unknown-meaning' };
    case 'sentence-ordering': return { ...response, orderedItemIds: response.orderedItemIds.map((id, index) => index === 0 ? 'arc03-unknown-item' : id) };
    case 'context-expression-matching': return {
      ...response,
      pairs: response.pairs.map((pair, index) => index === 0 ? { ...pair, rightItemId: 'arc03-unknown-expression' } : pair),
    };
    default: throw new Error(`Unsupported ARC-03 response kind ${response.kind}.`);
  }
}

function getWrongKindResponse(response) {
  const otherKinds = [
    'situation-register-choice',
    'word-form-meaning',
    'sentence-ordering',
    'context-expression-matching',
  ].filter((kind) => kind !== response.kind);
  return { ...response, kind: otherKinds[0] };
}

function expectedSourceRoute(variants, response) {
  const route = variants.find(({ response: candidate }) => JSON.stringify(candidate) === JSON.stringify(response));
  if (!route) return { outcome: 'unmatched' };
  return {
    outcome: route.decision === 'accept' ? 'accepted' : 'rejected',
    feedbackRefId: route.feedbackRefId,
  };
}

export function buildArc03Fixture() {
  const contract = readJson(contractPath);
  const sourceFixturePath = path.join(root, contract.sourceContract.sourceFixture.path);
  const sourceFixtureBytes = readFileSync(sourceFixturePath);
  const sourceFixture = JSON.parse(sourceFixtureBytes.toString('utf8'));
  const pack = sourceFixture.pack;
  const actualFixtureChecksum = sha256(sourceFixtureBytes);
  if (actualFixtureChecksum !== contract.sourceContract.sourceFixture.sha256) {
    throw new Error(`ARC-02B source fixture pin mismatch: expected ${contract.sourceContract.sourceFixture.sha256}, got ${actualFixtureChecksum}.`);
  }
  if (pack.schemaVersion !== contract.schemaVersion) throw new Error(`ARC-03 requires schema ${contract.schemaVersion}; fixture contains ${pack.schemaVersion}.`);

  const templates = pack.templates ?? [];
  const contentChecksum = packContentChecksum(pack);
  const learnerProjection = projectLearnerPack(pack);
  const cases = contract.templates.map((templateContract) => {
    const sourceTemplate = templates.find((item) => sameTemplateRef(item, templateContract.templateRef));
    if (!sourceTemplate) throw new Error(`Pinned source pack does not contain ${templateContract.templateRef.id}@${templateContract.templateRef.version}.`);
    for (const field of ['interactionKind', 'normalizationPolicy', 'evaluationPolicy', 'a11yContract']) {
      if (sourceTemplate[field] !== templateContract[field]) {
        throw new Error(`${field} mismatch for ${templateContract.templateRef.id}: expected ${templateContract[field]}, got ${sourceTemplate[field]}.`);
      }
    }
    const puzzle = pack.puzzleInstances.find((item) => sameTemplateRef(item.templateRef, templateContract.templateRef));
    const projectionPuzzle = learnerProjection.puzzles.find((item) => item.id === puzzle?.id);
    if (!puzzle || !projectionPuzzle) throw new Error(`No source and learner-projection puzzle for ${templateContract.templateRef.id}.`);
    const sourceStep = puzzle.steps.find((item) => item.interaction.kind === templateContract.interactionKind
      && item.answerVariants.some(({ decision }) => decision === 'accept')
      && item.answerVariants.some(({ decision }) => decision === 'reject'));
    if (!sourceStep) throw new Error(`No accepted and rejected v1.2.0 routes for ${templateContract.templateRef.id}.`);
    const projectedStep = projectionPuzzle.steps.find(({ id }) => id === sourceStep.id);
    if (!projectedStep) throw new Error(`No projected step ${sourceStep.id}.`);

    const accepted = sourceStep.answerVariants.find(({ decision }) => decision === 'accept');
    const rejected = sourceStep.answerVariants.find(({ decision }) => decision === 'reject');
    const templatesCases = [];
    const addCase = (caseId, response, expected, responseSchemaValid = true) => {
      const expectedFeedback = expected.feedbackRefId
        ? projectedStep.feedbackMessages.find(({ id }) => id === expected.feedbackRefId)
        : null;
      if (expected.feedbackRefId && !expectedFeedback) throw new Error(`Unresolved feedback route ${expected.feedbackRefId}.`);
      templatesCases.push({
        caseId,
        response,
        responseSchemaValid,
        expected,
        ...(expectedFeedback ? { expectedFeedbackText: expectedFeedback.text } : {}),
      });
    };

    addCase('accepted-route', accepted.response, expectedSourceRoute(sourceStep.answerVariants, accepted.response));
    addCase('rejected-route', rejected.response, expectedSourceRoute(sourceStep.answerVariants, rejected.response));
    addCase('unknown-item-id', getUnsupportedResponse(accepted.response), { outcome: 'unmatched' });
    addCase('wrong-interaction-kind', getWrongKindResponse(accepted.response), { outcome: 'unmatched' }, false);
    addCase('unexpected-response-field', { ...accepted.response, arc03UnexpectedField: true }, { outcome: 'unmatched' }, false);

    if (templateContract.interactionKind === 'sentence-ordering') {
      const reversed = { ...accepted.response, orderedItemIds: [...accepted.response.orderedItemIds].reverse() };
      if (JSON.stringify(reversed.orderedItemIds) !== JSON.stringify(accepted.response.orderedItemIds)) {
        const reversedExpected = expectedSourceRoute(sourceStep.answerVariants, reversed);
        if (reversedExpected.outcome === 'accepted') throw new Error('Reversing an accepted sentence order must not remain accepted.');
        addCase('reversed-order-is-distinct', reversed, reversedExpected);
      }
      addCase('partial-sequence-is-incomplete', { ...accepted.response, orderedItemIds: accepted.response.orderedItemIds.slice(1) }, { outcome: 'unmatched' });
    }

    if (templateContract.interactionKind === 'context-expression-matching') {
      const reorderedPairs = { ...accepted.response, pairs: [...accepted.response.pairs].reverse() };
      addCase('pair-record-order-is-insignificant', reorderedPairs, expectedSourceRoute(sourceStep.answerVariants, accepted.response));
      const repeatedEndpoint = { ...accepted.response, pairs: accepted.response.pairs.map((pair) => ({ ...pair })) };
      if (repeatedEndpoint.pairs.length > 1) repeatedEndpoint.pairs[1].leftItemId = repeatedEndpoint.pairs[0].leftItemId;
      addCase('reused-context-is-invalid', repeatedEndpoint, { outcome: 'unmatched' });
      addCase('partial-matching-is-incomplete', { ...accepted.response, pairs: accepted.response.pairs.slice(1) }, { outcome: 'unmatched' });
    }

    return {
      templateRef: templateContract.templateRef,
      interactionKind: templateContract.interactionKind,
      sourceRef: { puzzleId: puzzle.id, stepId: sourceStep.id },
      interaction: sourceStep.interaction,
      cases: templatesCases,
    };
  });

  return {
    format: 'bm-boleh-puzzle-template-conformance-fixture',
    fixtureVersion: '1.0.0',
    sourceRef: {
      acceptedMergeCommit: contract.sourceContract.acceptedMergeCommit,
      schemaVersion: pack.schemaVersion,
      packId: pack.packId,
      packVersion: pack.packVersion,
      sourceFixturePath: contract.sourceContract.sourceFixture.path,
      sourceFixtureSha256: actualFixtureChecksum,
      contentChecksum,
    },
    templates: cases,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const output = `${JSON.stringify(buildArc03Fixture(), null, 2)}\n`;
  mkdirSync(path.dirname(fixtureOutputPath), { recursive: true });
  writeFileSync(fixtureOutputPath, output);
  process.stdout.write(`Generated ${path.relative(root, fixtureOutputPath)} from pinned ARC-02B v1.2.0 fixture.\n`);
}
