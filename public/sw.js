// Build replaces these values after all static assets have been written.
const BUILD_ID = __BUILD_ID__;
const PACK_VERSION = __PACK_VERSION__;
const MANIFEST_SHA256 = __MANIFEST_SHA256__;
const CACHE_PREFIX = "bm-boleh-shell-";
const CACHE_NAME = `${CACHE_PREFIX}${BUILD_ID}-${PACK_VERSION}-${MANIFEST_SHA256.slice(0, 16)}`;
const scopeUrl = new URL(self.registration.scope);
const manifestUrl = new URL("offline-manifest.json", scopeUrl).href;
const shellUrl = new URL("index.html", scopeUrl).href;

async function digest(bytes) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function notify(type) {
  const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  for (const client of clients) client.postMessage({ type, packVersion: PACK_VERSION, buildId: BUILD_ID });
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
      await notify("OFFLINE_CACHE_UPDATE_FAILED");
      throw error;
    }
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    // Keep the previous complete bundle for open tabs using its hashed assets.
    const names = (await caches.keys()).filter(name => name.startsWith(CACHE_PREFIX));
    const previous = names.filter(name => name !== CACHE_NAME).at(-1);
    await Promise.all(names.filter(name => name !== CACHE_NAME && name !== previous)
      .map(name => caches.delete(name)));
    await self.clients.claim();
    await notify("OFFLINE_CACHE_CHANGED");
  })());
});

self.addEventListener("message", event => {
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
  event.respondWith((async () => {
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
    if (!file) {
      // Older open tabs may still need a content hashed asset from the previous bundle.
      if (url.pathname.includes("/assets/") || url.pathname.includes("/content/")) {
        const names = (await caches.keys()).filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).reverse();
        for (const name of names) {
          const oldCache = await caches.open(name);
          try {
            const oldManifestResponse = await oldCache.match(manifestUrl);
            if (!oldManifestResponse) continue;
            const oldDigest = await digest(await oldManifestResponse.clone().arrayBuffer());
            if (!name.endsWith("-" + oldDigest.slice(0, 16))) continue;
            const oldManifest = await oldManifestResponse.json();
            const oldFile = oldManifest.files.find(item => assetUrl(item.path) === target);
            if (oldFile) return await verified(await oldCache.match(target), oldFile.sha256);
          } catch { /* An incomplete older bundle cannot serve this asset. */ }
        }
      }
      return fetch(request);
    }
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
