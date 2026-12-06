const CACHE_PREFIX = "bm-boleh-shell-";
const workerUrl = new URL(self.location.href);
const buildId = (workerUrl.searchParams.get("build") || "unversioned").replace(/[^A-Za-z0-9._-]/g, "_");
const packVersion = (workerUrl.searchParams.get("pack") || "unknown").replace(/[^A-Za-z0-9._-]/g, "_");
const CACHE_NAME = `${CACHE_PREFIX}${buildId}-${packVersion}`;
const scopeUrl = new URL(self.registration.scope);
const shellUrl = scopeUrl.href;
const packUrl = new URL("content/smoke-pack.v1.json", scopeUrl).href;
const manifestUrl = new URL("manifest.webmanifest", scopeUrl).href;
const iconUrl = new URL("icons/app-icon.svg", scopeUrl).href;

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const shellResponse = await fetch(new Request(shellUrl, { cache: "reload" }));
    if (!shellResponse.ok) throw new Error("The app shell could not be cached.");
    const shellHtml = await shellResponse.clone().text();
    await cache.put(shellUrl, shellResponse);

    const shellAssets = [...shellHtml.matchAll(/(?:src|href)="([^"]+\.(?:js|css)(?:\?[^"]*)?)"/g)]
      .map((match) => new URL(match[1], shellUrl).href)
      .filter((url) => new URL(url).origin === scopeUrl.origin);

    for (const assetUrl of [...shellAssets, packUrl, manifestUrl, iconUrl]) {
      const response = await fetch(new Request(assetUrl, { cache: "reload" }));
      if (!response.ok) throw new Error(`Required PWA asset could not be cached: ${assetUrl}`);
      await cache.put(assetUrl, response);
    }

    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cacheNames = await caches.keys();
    await Promise.all(cacheNames
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const requestUrl = new URL(request.url);
  if (request.method !== "GET" || requestUrl.origin !== scopeUrl.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    if (request.mode === "navigate") {
      try {
        const response = await fetch(request);
        if (response.ok) await cache.put(shellUrl, response.clone());
        return response;
      } catch {
        const cachedShell = await cache.match(shellUrl);
        if (cachedShell) return cachedShell;
        return Response.error();
      }
    }

    const cachedResponse = await cache.match(request, { ignoreVary: true });
    if (cachedResponse) return cachedResponse;

    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return Response.error();
    }
  })());
});
