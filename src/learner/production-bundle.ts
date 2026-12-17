import { bindEvaluationManifest } from "../domain/runtime-evaluation";
import type { JourneyBundleMetadata } from "../../scripts/production-pack.mjs";

export type { JourneyBundleMetadata };
export type JourneyBundle = { projection: unknown; manifest: unknown };

const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function validAsset(asset: JourneyBundleMetadata["projection"], kind: "projection" | "evaluator") {
  return !!asset && /^[a-f0-9]{64}$/.test(asset.sha256)
    && asset.path === `content/learner/${kind}-${asset.sha256}.json`;
}

/** Load the exact pair embedded in this build. Offline requests are served by
 * the versioned service-worker cache and checked again before use. */
export async function loadVerifiedJourneyBundle(metadata: JourneyBundleMetadata, base: URL, signal?: AbortSignal): Promise<JourneyBundle> {
  if (!metadata || metadata.formatVersion !== 1 || !validAsset(metadata.projection, "projection")
    || !validAsset(metadata.evaluator, "evaluator") || !/^[a-f0-9]{64}$/.test(metadata.contentChecksum))
    throw new Error("Invalid content bundle reference");
  const load = async (asset: JourneyBundleMetadata["projection"]) => {
    const response = await fetch(new URL(asset.path, base), { signal });
    if (!response.ok) throw new Error("Content bundle unavailable");
    const bytes = await response.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    if (actual !== asset.sha256) throw new Error("Content bundle integrity mismatch");
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as unknown;
  };
  const [projection, manifest] = await Promise.all([load(metadata.projection), load(metadata.evaluator)]);
  if (!record(projection) || !record(projection.contentVersionRef)
    || projection.packId !== metadata.packId || projection.packVersion !== metadata.packVersion
    || projection.contentVersionRef.id !== metadata.contentVersionId
    || projection.contentVersionRef.checksum !== metadata.contentChecksum
    || !bindEvaluationManifest(manifest, projection)) throw new Error("Content bundle binding mismatch");
  return { projection, manifest };
}

export function createJourneyBundleLoader(metadata: JourneyBundleMetadata) {
  const base = new URL(import.meta.env.BASE_URL, window.location.origin);
  let pending: Promise<JourneyBundle> | undefined;
  return () => {
    if (!pending) pending = loadVerifiedJourneyBundle(metadata, base).catch(error => {
      pending = undefined;
      throw error;
    });
    return pending;
  };
}
