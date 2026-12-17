export interface PackAsset { path: string; sha256: string; bytes: Buffer }
export interface JourneyBundleMetadata {
  storyTopics?: Record<string, string>;
  wordChallenges?: readonly { kind: "root-affix" | "reduplication"; pack: { schemaVersion: string; packId: string; packVersion: string; checksum: string }; editionId: string; puzzleId: string; targets: { stepId: string; targetId: string; form: string }[] }[];
  formatVersion: 1;
  packId: string;
  packVersion: string;
  contentVersionId: string;
  contentChecksum: string;
  projection: { path: string; sha256: string };
  evaluator: { path: string; sha256: string };
}
export function prepareProductionPack(root: string, mode?: string): Promise<{
  metadata: JourneyBundleMetadata; assets: PackAsset[];
} | null>;
