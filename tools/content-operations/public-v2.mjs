import { validatePublicRunVersion, readArtifact } from './public-v1.3.mjs';

// Version 2 records use observed dispatch evidence with unavailable model-run IDs.
export function validateObservedPublicRun(record, read = readArtifact) {
  return validatePublicRunVersion(record, read, true);
}
