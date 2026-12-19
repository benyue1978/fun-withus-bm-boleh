import { beginnerPackChecksum, resolveBeginnerScaffold } from "./beginner-scaffolds.ts";

// The original scaffold text is preserved. Its reuse is explicitly bound to
// the successor candidate; a new candidate requires a new review.
export const currentBeginnerPackChecksum = "c698520b69344b3d563dab89aae09e8dedd401f78ab15467990b278785c0bc88";

export function resolveCurrentBeginnerScaffold(checksum: string, puzzleId: string, stepId: string) {
  if (checksum !== currentBeginnerPackChecksum) return null;
  return resolveBeginnerScaffold(beginnerPackChecksum, puzzleId, stepId);
}
