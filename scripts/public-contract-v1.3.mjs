import { projectLearnerPack as projectLegacy } from './learner-projection.mjs';
import { packContentChecksum } from './canonical-content.mjs';
export { typedResponseIdentity } from './evaluation-manifest.mjs';

function assertVersion(pack) {
  if (pack?.schemaVersion !== '1.3.0') throw new Error('Expected public content schema 1.3.0.');
}

export function projectLearnerPack(pack) {
  assertVersion(pack);
  return { ...projectLegacy({ ...pack, schemaVersion: '1.2.0' }), schemaVersion: '1.3.0' };
}

export function buildEvaluationManifest(pack) {
  assertVersion(pack);
  return {
    format: 'bm-boleh-evaluation-manifest',
    manifestVersion: '1.3.0',
    contentRef: { schemaVersion: pack.schemaVersion, packId: pack.packId,
      packVersion: pack.packVersion, checksum: packContentChecksum(pack) },
    puzzles: pack.puzzleInstances.map(({ id, templateRef, steps }) => ({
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
