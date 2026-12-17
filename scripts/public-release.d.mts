import type { JourneyBundleMetadata, PackAsset } from './production-pack.mjs';
export function preparePublicPack(root: string): Promise<{ metadata: JourneyBundleMetadata; assets: PackAsset[] }>;
export function buildFingerprint(root: string): string;

export function publicBuildId(root: string, metadata: JourneyBundleMetadata): string;
