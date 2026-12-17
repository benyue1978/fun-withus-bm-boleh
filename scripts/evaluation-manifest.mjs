import { packContentChecksum } from './canonical-content.mjs';

// The schema validator and content audit use the same browser-safe identity as evaluation.
export { typedResponseIdentity } from '../src/domain/response-evaluator.ts';

export function buildEvaluationManifest(sourcePack) {
  if (['1.2.0', '1.3.0'].includes(sourcePack.schemaVersion)) {
    return {
      format: 'bm-boleh-evaluation-manifest',
      manifestVersion: sourcePack.schemaVersion,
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
