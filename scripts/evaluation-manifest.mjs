import { packContentChecksum } from './canonical-content.mjs';

export function buildEvaluationManifest(sourcePack) {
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
