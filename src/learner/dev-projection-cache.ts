import { openAttemptContext } from "../domain/puzzle-attempt";

// The synthetic development bridge keeps its verified pair together. Production
// content uses the versioned, integrity-checked service-worker cache.
type DevBundle = { projection: unknown; manifest: unknown };
let projection: unknown;
let bundle: DevBundle | undefined;
const cacheName = "bm-boleh-dev-synthetic-v1";
const cacheKey = () => new URL(import.meta.env.BASE_URL + "__dev/puzzle-bundle-v1", window.location.origin).href;

export function rememberDevProjection(value: unknown): void { projection = value; }
export function cachedDevProjection(): unknown { return projection; }

function verified(value: unknown): value is DevBundle {
  if (!value || typeof value !== "object") return false;
  const pair = value as DevBundle;
  return !!openAttemptContext(pair.manifest, pair.projection, "edition-01-puzzle", "edition-01-step-1");
}

/** Load the development-only synthetic data as a pair and revalidate on recovery. */
export async function loadDevPuzzleBundle(signal?: AbortSignal): Promise<DevBundle> {
  try {
    const base = import.meta.env.BASE_URL;
    const responses = await Promise.all([
      fetch(base + "content/offline-example-v1.json", { signal }),
      fetch(base + "content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json", { signal }),
    ]);
    if (responses.some(response => !response.ok)) throw new Error("Synthetic content unavailable");
    const [source, manifest] = await Promise.all(responses.map(response => response.json() as Promise<unknown>));
    const pair = { projection: source, manifest };
    if (!verified(pair)) throw new Error("Synthetic content binding failed");
    bundle = pair;
    projection = source;
    if ("caches" in window) {
      try {
        const cache = await caches.open(cacheName);
        await cache.put(cacheKey(), new Response(JSON.stringify(pair), { headers: { "Content-Type": "application/json" } }));
      } catch { /* The in-memory copy still supports navigation in this session. */ }
    }
    return pair;
  } catch (error) {
    if (signal?.aborted || navigator.onLine) throw error;
    let cached: unknown = bundle;
    if (!cached && "caches" in window) {
      try {
        const response = await (await caches.open(cacheName)).match(cacheKey());
        cached = response ? await response.json() as unknown : undefined;
      } catch { /* No usable persisted development bundle. */ }
    }
    if (!verified(cached)) throw new Error("Connect to load this puzzle.", { cause: error });
    bundle = cached;
    projection = cached.projection;
    return cached;
  }
}
