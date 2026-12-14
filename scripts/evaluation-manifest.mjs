import { packContentChecksum } from './canonical-content.mjs';

function hasExactKeys(value, keys) {
  return Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}

export function typedResponseIdentity(response) {
  if (!response || typeof response !== 'object' || Array.isArray(response)) return null;
  switch (response.kind) {
    case 'situation-register-choice':
      return hasExactKeys(response, ['kind', 'optionId']) && typeof response.optionId === 'string'
        ? JSON.stringify([response.kind, response.optionId]) : null;
    case 'word-form-meaning':
      return hasExactKeys(response, ['kind', 'formId', 'meaningId']) && typeof response.formId === 'string' && typeof response.meaningId === 'string'
        ? JSON.stringify([response.kind, response.formId, response.meaningId]) : null;
    case 'sentence-ordering':
      return hasExactKeys(response, ['kind', 'orderedItemIds']) && Array.isArray(response.orderedItemIds) && response.orderedItemIds.every((id) => typeof id === 'string')
        ? JSON.stringify([response.kind, response.orderedItemIds]) : null;
    case 'context-expression-matching': {
      if (!hasExactKeys(response, ['kind', 'pairs']) || !Array.isArray(response.pairs) || response.pairs.some((pair) => (
        !pair || typeof pair !== 'object' || Array.isArray(pair)
        || !hasExactKeys(pair, ['leftItemId', 'rightItemId'])
        || typeof pair.leftItemId !== 'string' || typeof pair.rightItemId !== 'string'
      ))) return null;
      const pairs = [...response.pairs].sort((left, right) => (
        left.leftItemId < right.leftItemId ? -1 : left.leftItemId > right.leftItemId ? 1
          : left.rightItemId < right.rightItemId ? -1 : left.rightItemId > right.rightItemId ? 1 : 0
      ));
      return JSON.stringify([response.kind, pairs.map(({ leftItemId, rightItemId }) => [leftItemId, rightItemId])]);
    }
    default:
      return null;
  }
}

export function buildEvaluationManifest(sourcePack) {
  if (sourcePack.schemaVersion === '1.2.0') {
    return {
      format: 'bm-boleh-evaluation-manifest',
      manifestVersion: '1.2.0',
      contentRef: {
        schemaVersion: sourcePack.schemaVersion,
        packId: sourcePack.packId,
        packVersion: sourcePack.packVersion,
        checksum: packContentChecksum(sourcePack),
      },
      puzzles: sourcePack.puzzleInstances.map(({ id, templateRef, steps }) => ({
        id, templateRef,
        steps: steps.map(({ id: stepId, answerVariants }) => ({
          id: stepId,
          responseRoutes: answerVariants.map(({ response, decision, feedbackRefId }) => ({
            response, outcome: decision === 'accept' ? 'accepted' : 'rejected', feedbackRefId,
          })),
        })),
      })),
    };
  }
  if (sourcePack.schemaVersion !== '1.1.0') throw new Error(`No evaluator manifest contract for ${sourcePack.schemaVersion}.`);
  return {
    format: 'bm-boleh-evaluation-manifest',
    manifestVersion: '1.1.0',
    contentRef: {
      schemaVersion: sourcePack.schemaVersion,
      packId: sourcePack.packId,
      packVersion: sourcePack.packVersion,
      checksum: packContentChecksum(sourcePack),
    },
    puzzles: sourcePack.puzzleInstances.map(({ id, templateRef, steps }) => ({
      id, templateRef,
      steps: steps.map(({ id: stepId, answerVariants }) => ({
        id: stepId,
        acceptedResponses: answerVariants.filter(({ decision }) => decision === 'accept').map(({ response }) => response),
      })),
    })),
  };
}

export function evaluateResponse(manifest, puzzleId, stepId, response) {
  const identity = typedResponseIdentity(response);
  if (identity === null) return { outcome: 'unmatched' };
  const puzzles = Array.isArray(manifest?.puzzles) ? manifest.puzzles : [];
  const puzzle = puzzles.find((candidate) => candidate?.id === puzzleId);
  const steps = Array.isArray(puzzle?.steps) ? puzzle.steps : [];
  const step = steps.find((candidate) => candidate?.id === stepId);
  const routes = Array.isArray(step?.responseRoutes) ? step.responseRoutes : [];
  const route = routes.find((candidate) => typedResponseIdentity(candidate?.response) === identity);
  if (!route || !['accepted', 'rejected'].includes(route.outcome) || typeof route.feedbackRefId !== 'string') return { outcome: 'unmatched' };
  return { outcome: route.outcome, feedbackRefId: route.feedbackRefId };
}
