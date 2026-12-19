// Build replaces these values after all static assets have been written.
const BUILD_ID = __BUILD_ID__;
const PACK_VERSION = __PACK_VERSION__;
const MANIFEST_SHA256 = __MANIFEST_SHA256__;
const CACHE_PREFIX = "bm-boleh-shell-";
const CACHE_NAME = `${CACHE_PREFIX}${BUILD_ID}-${PACK_VERSION}-${MANIFEST_SHA256}`;
// Keep at most three complete builds. Never evict a build while a window
// might still be running its shell. An update can wait until windows close.
const MAX_BUILDS = 3;
const scopeUrl = new URL(self.registration.scope);
const manifestUrl = new URL("offline-manifest.json", scopeUrl).href;
const shellUrl = new URL("index.html", scopeUrl).href;

async function digest(bytes) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}

function inScope(client) {
  try {
    const url = new URL(client.url);
    if (url.origin !== scopeUrl.origin || !url.pathname.startsWith(scopeUrl.pathname)) return false;
    const route = url.pathname.slice(scopeUrl.pathname.length);
    return route === "" || route === "learn" || route.startsWith("learn/") || route === "smoke" || route === "study";
  } catch { return false; }
}

async function appWindows() {
  const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  return clients.filter(inScope);
}

async function notify(type) {
  for (const client of await appWindows()) client.postMessage({ type, packVersion: PACK_VERSION, buildId: BUILD_ID });
}

function assetUrl(path) {
  const url = new URL(path.split("/").map(encodeURIComponent).join("/"), scopeUrl);
  if (url.origin !== scopeUrl.origin || !url.href.startsWith(scopeUrl.href) ||
      path.startsWith("/") || path.split("/").includes(".."))
    throw new Error("Invalid offline asset path");
  return url.href;
}

async function verified(response, expected) {
  if (!response || !response.ok) throw new Error("Offline asset unavailable");
  if (await digest(await response.clone().arrayBuffer()) !== expected)
    throw new Error("Offline asset checksum mismatch");
  return response;
}

async function buildCaches() {
  return (await caches.keys()).filter(name => name.startsWith(CACHE_PREFIX));
}

async function windowsOpen() {
  return (await appWindows()).length > 0;
}

// Run only in the active worker, which knows its own cache identity. Keep
// the newest previous build for rollback when no window can still need it.
async function pruneUnusedBuilds() {
  if (await windowsOpen()) return;
  const previous = (await buildCaches()).filter(name => name !== CACHE_NAME);
  const keep = previous.at(-1);
  await Promise.all(previous.filter(name => name !== keep).map(name => caches.delete(name)));
}

// Old tabs can request lazy chunks or content after a new worker activates.
// Only immutable, hash-named assets may come from a retained build. Verify
// both its manifest identity and the requested bytes before serving.
async function retainedAsset(target) {
  const url = new URL(target);
  const relative = url.pathname.slice(scopeUrl.pathname.length);
  if (url.search || !(/\/assets\/[A-Za-z0-9_-]+-[A-Za-z0-9_-]{8}\.[A-Za-z0-9]+$/.test(url.pathname)
    || /^content\/learner\/(projection|evaluator)-[a-f0-9]{64}\.json$/.test(relative))) return null;
  for (const name of (await buildCaches()).reverse()) {
    if (name === CACHE_NAME) continue;
    try {
      const cache = await caches.open(name);
      const response = await cache.match(manifestUrl);
      if (!response?.ok) continue;
      const bytes = await response.clone().arrayBuffer();
      const hash = await digest(bytes);
      const manifest = await response.json();
      if (manifest.formatVersion !== 1 || !Array.isArray(manifest.files) ||
        name !== `${CACHE_PREFIX}${manifest.buildId}-${manifest.packVersion}-${hash}` &&
        name !== `${CACHE_PREFIX}${manifest.buildId}-${manifest.packVersion}-${hash.slice(0, 16)}`) continue;
      const file = manifest.files.find(item => assetUrl(item.path) === target);
      if (file && /^[a-f0-9]{64}$/.test(file.sha256)) return await verified(await cache.match(target), file.sha256);
    } catch { /* Ignore incomplete or corrupt retained builds. */ }
  }
  return null;
}

async function readManifest(cache) {
  const response = await verified(await cache.match(manifestUrl), MANIFEST_SHA256);
  const manifest = await response.json();
  if (manifest.formatVersion !== 1 || manifest.buildId !== BUILD_ID ||
      manifest.packVersion !== PACK_VERSION || !Array.isArray(manifest.files))
    throw new Error("Offline manifest version mismatch");
  return manifest;
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const existed = (await caches.keys()).includes(CACHE_NAME);
    try {
      const existing = await buildCaches();
      if (!existed && existing.length >= MAX_BUILDS) {
        const error = new Error("Close existing app windows before installing another build");
        error.updateDeferred = true;
        throw error;
      }
      const manifestResponse = await verified(
        await fetch(new Request(manifestUrl, { cache: "no-store" })), MANIFEST_SHA256);
      const manifest = await manifestResponse.clone().json();
      if (manifest.formatVersion !== 1 || manifest.buildId !== BUILD_ID ||
          manifest.packVersion !== PACK_VERSION || !Array.isArray(manifest.files) ||
          !manifest.files.some(file => file.path === "index.html") ||
          !manifest.files.some(file => file.path === manifest.packPath))
        throw new Error("Offline manifest version mismatch");
      const cache = await caches.open(CACHE_NAME);
      for (const file of manifest.files) {
        const url = assetUrl(file.path);
        const response = await verified(await fetch(new Request(url, { cache: "no-store" })), file.sha256);
        if (file.path === manifest.packPath) {
          const pack = await response.clone().json();
          const id = manifest.packFormat === "learner-projection" ? pack.packId : pack.id;
          const version = manifest.packFormat === "learner-projection" ? pack.packVersion : pack.version;
          if (id !== manifest.packId || version !== manifest.packVersion)
            throw new Error("Offline pack version mismatch");
        }
        if (file.path === "index.html") await cache.put(scopeUrl.href, response.clone());
        await cache.put(url, response);
      }
      // The manifest is the completion marker and is written only after every asset.
      await cache.put(manifestUrl, manifestResponse);
      await self.skipWaiting();
    } catch (error) {
      if (!existed) await caches.delete(CACHE_NAME);
      await notify(error?.updateDeferred ? "OFFLINE_CACHE_UPDATE_DEFERRED" : "OFFLINE_CACHE_UPDATE_FAILED");
      throw error;
    }
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    // Existing windows may still run an older shell. Keep its immutable
    // assets available until all windows have closed.
    await pruneUnusedBuilds();
    await self.clients.claim();
    await notify("OFFLINE_CACHE_CHANGED");
  })());
});

// BFCache documents may be absent from clients.matchAll during pruning.
// Verify their exact build before allowing a restored shell to keep navigating.
async function verifyClientBuild(buildId) {
  if (typeof buildId !== "string" || !buildId) return false;
  for (const name of await buildCaches()) {
    try {
      const cache = await caches.open(name);
      const response = await cache.match(manifestUrl);
      if (!response?.ok) continue;
      const hash = await digest(await response.clone().arrayBuffer());
      const manifest = await response.json();
      if (manifest.formatVersion !== 1 || manifest.buildId !== buildId || !Array.isArray(manifest.files) ||
        (name !== `${CACHE_PREFIX}${manifest.buildId}-${manifest.packVersion}-${hash}` &&
         name !== `${CACHE_PREFIX}${manifest.buildId}-${manifest.packVersion}-${hash.slice(0, 16)}`)) continue;
      for (const file of manifest.files) await verified(await cache.match(assetUrl(file.path)), file.sha256);
      return true;
    } catch { /* Try another matching cache or report unavailable. */ }
  }
  return false;
}

// Rebuild only the active worker's pinned cache after an explicit retry.
// A failed repair never marks an incomplete manifest as ready.
async function repairCurrentBuild() {
  const names = await buildCaches();
  if (!names.includes(CACHE_NAME) && names.length >= MAX_BUILDS) return false;
  try {
    const response = await verified(await fetch(new Request(manifestUrl, { cache: "no-store" })), MANIFEST_SHA256);
    const manifest = await response.clone().json();
    if (manifest.formatVersion !== 1 || manifest.buildId !== BUILD_ID ||
      manifest.packVersion !== PACK_VERSION || !Array.isArray(manifest.files)) return false;
    const cache = await caches.open(CACHE_NAME);
    for (const file of manifest.files) {
      const url = assetUrl(file.path);
      const asset = await verified(await fetch(new Request(url, { cache: "no-store" })), file.sha256);
      if (file.path === "index.html") await cache.put(scopeUrl.href, asset.clone());
      await cache.put(url, asset);
    }
    await cache.put(manifestUrl, response);
    return true;
  } catch { return false; }
}

self.addEventListener("message", event => {
  if (event.data?.type === "VERIFY_CLIENT_BUILD") {
    if (!event.ports[0] || !event.source || !inScope(event.source)) return;
    event.waitUntil((async () => {
      let ready = false, currentReady = false;
      try {
        ready = await verifyClientBuild(event.data.buildId);
        currentReady = ready || await verifyClientBuild(BUILD_ID);
        if (!currentReady && event.data.repair === true && await repairCurrentBuild()) {
          currentReady = true;
          ready = await verifyClientBuild(event.data.buildId);
        }
      } catch { /* Fail closed. */ }
      event.ports[0].postMessage({ ready, currentReady });
    })());
    return;
  }
  if (event.data?.type !== "OFFLINE_CACHE_STATUS") return;
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE_NAME);
      const manifest = await readManifest(cache);
      for (const file of manifest.files) {
        await verified(await cache.match(assetUrl(file.path)), file.sha256);
      }
      event.source?.postMessage({ type: "OFFLINE_CACHE_READY", packVersion: PACK_VERSION, buildId: BUILD_ID, requestId: event.data.requestId });
    } catch {
      event.source?.postMessage({ type: "OFFLINE_CACHE_INCOMPLETE", packVersion: PACK_VERSION, requestId: event.data.requestId });
    }
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== scopeUrl.origin ||
      !url.href.startsWith(scopeUrl.href)) return;
  if (request.mode === "navigate" && !inScope({ url: request.url })) return;
  event.respondWith((async () => {
    if (request.mode === "navigate") await pruneUnusedBuilds();
    const cache = await caches.open(CACHE_NAME);
    let manifest;
    try {
      manifest = await readManifest(cache);
    } catch {
      await notify("OFFLINE_CACHE_INVALIDATED");
      try {
        // Restore only the manifest pinned by this worker. Each asset is verified below.
        const response = await verified(await fetch(new Request(manifestUrl, { cache: "no-store" })), MANIFEST_SHA256);
        await cache.put(manifestUrl, response);
        manifest = await readManifest(cache);
        await notify("OFFLINE_CACHE_CHANGED");
      } catch {
        return new Response("Offline cache unavailable. Reconnect to repair it.", { status: 503 });
      }
    }
    const target = request.mode === "navigate" ? shellUrl : url.href;
    const file = manifest.files.find(item => assetUrl(item.path) === target);
    if (!file) return (await retainedAsset(target)) ?? fetch(request);
    try {
      return await verified(await cache.match(target), file.sha256);
    } catch {
      await notify("OFFLINE_CACHE_INVALIDATED");
      try {
        const response = await verified(await fetch(new Request(target, { cache: "no-store" })), file.sha256);
        await cache.put(target, response.clone());
        await notify("OFFLINE_CACHE_CHANGED");
        return response;
      } catch {
        return new Response("This part of the offline cache is unavailable. Reconnect to repair it.", { status: 503 });
      }
    }
  })());
});
