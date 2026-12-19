import { expect, test } from "@playwright/test";
import { createServer } from "node:http";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const sha = (bytes: string) => createHash("sha256").update(bytes).digest("hex");
const worker = readFileSync("public/sw.js", "utf8");

// Real worker with two independently versioned shell manifests. The server
// deliberately removes old deployment assets when it switches builds.
function fixture(version: string) {
  const chunk = "assets/lazy-" + sha(version).slice(0, 8) + ".js";
  const files: Record<string, string> = {
    "index.html": `<!doctype html><title>Build ${version}</title><h1>Build ${version}</h1>
      <button id="load">Load module</button><p id="result"></p>
      <script>document.querySelector('#load').onclick = async () => {
        try { const mod = await import('/${chunk}'); document.querySelector('#result').textContent = mod.value; }
        catch { document.querySelector('#result').textContent = 'Module unavailable'; }
      };</script>`,
    [chunk]: `export const value = "Module ${version}";`,
    "content/pack.json": JSON.stringify({ id: "test-pack", version: "1" }),
  };
  const manifest = JSON.stringify({ formatVersion: 1, buildId: version, packId: "test-pack",
    packVersion: "1", packFormat: "smoke", packPath: "content/pack.json",
    files: Object.entries(files).map(([path, bytes]) => ({ path, sha256: sha(bytes) })) }) + "\n";
  return { files, manifest, chunk, worker: worker.replace("__BUILD_ID__", JSON.stringify(version))
    .replace("__PACK_VERSION__", JSON.stringify("1")).replace("__MANIFEST_SHA256__", JSON.stringify(sha(manifest))) };
}

async function serve() {
  const builds = Object.fromEntries(["a", "b", "c", "d"].map(v => [v, fixture(v)]));
  const state = { build: "a" };
  const server = createServer((req, res) => {
    const path = new URL(req.url ?? "/", "http://localhost").pathname.slice(1);
    const current = builds[state.build];
    const body = path === "other" ? "<!doctype html><h1>Unrelated page</h1>" : path === "sw.js" ? current.worker : path === "offline-manifest.json" ? current.manifest
      : current.files[path || "index.html"];
    if (body === undefined) { res.writeHead(404).end(); return; }
    res.writeHead(200, { "Content-Type": path.endsWith(".js") ? "text/javascript"
      : path.endsWith(".json") ? "application/json" : "text/html", "Cache-Control": "no-store" }).end(body);
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("No port");
  return { server, state, builds, origin: `http://127.0.0.1:${address.port}` };
}

async function update(page: import("@playwright/test").Page) {
  return page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) throw new Error("No registration");
    const result = new Promise<string>(resolve => registration.addEventListener("updatefound", () => {
      const worker = registration.installing;
      if (!worker) return resolve("missing");
      const check = () => {
        if (worker.state === "activated" || worker.state === "redundant") resolve(worker.state);
      };
      worker.addEventListener("statechange", check); check();
    }, { once: true }));
    await registration.update();
    return result;
  });
}

test("old and new windows load their own immutable chunks offline across update and rollback", async ({ browser }) => {
  const { server, state, origin } = await serve();
  const context = await browser.newContext();
  try {
    const a = await context.newPage();
    await a.goto(origin);
    await a.evaluate(async () => { await navigator.serviceWorker.register("/sw.js"); await navigator.serviceWorker.ready; });
    await a.waitForFunction(() => navigator.serviceWorker.controller !== null);
    state.build = "b";
    expect(await update(a)).toBe("activated");
    const b = await context.newPage();
    await b.goto(origin);
    await expect(b.getByRole("heading", { name: "Build b" })).toBeVisible();
    state.build = "a";
    expect(await update(b)).toBe("activated");
    await context.setOffline(true);
    await a.getByRole("button", { name: "Load module" }).click();
    await b.getByRole("button", { name: "Load module" }).click();
    await expect(a.locator("#result")).toHaveText("Module a");
    await expect(b.locator("#result")).toHaveText("Module b");
    const fresh = await context.newPage();
    await fresh.goto(origin);
    await expect(fresh.getByRole("heading", { name: "Build a" })).toBeVisible();
  } finally { await context.close(); await new Promise<void>(resolve => server.close(() => resolve())); }
});

test("retained chunks are verified and additional builds wait at the cache limit", async ({ browser }) => {
  const { server, state, builds, origin } = await serve();
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(origin);
    await page.evaluate(async () => { await navigator.serviceWorker.register("/sw.js"); await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    state.build = "b"; expect(await update(page)).toBe("activated");
    state.build = "c"; expect(await update(page)).toBe("activated");
    state.build = "d"; expect(await update(page)).toBe("redundant");
    expect(await page.evaluate(async () => (await caches.keys()).filter(x => x.startsWith("bm-boleh-shell-")).length)).toBe(3);
    await page.evaluate(async chunk => {
      for (const name of await caches.keys()) {
        const cache = await caches.open(name);
        if (await cache.match("/" + chunk)) await cache.put("/" + chunk, new Response("export const value = 'tampered'"));
      }
    }, builds.a.chunk);
    await context.setOffline(true);
    await page.getByRole("button", { name: "Load module" }).click();
    await expect(page.locator("#result")).toHaveText("Module unavailable");
    await context.setOffline(false);
    // A same-origin page outside BM Boleh's routes must not pin its caches.
    const unrelated = await context.newPage();
    await unrelated.goto(origin + "/other");
    await expect(unrelated.getByRole("heading", { name: "Unrelated page" })).toBeVisible();
    await page.close();
    const reopened = await context.newPage();
    await reopened.goto(origin);
    await expect(reopened.getByRole("heading", { name: "Build c" })).toBeVisible();
    expect(await reopened.evaluate(async () => (await caches.keys()).filter(x => x.startsWith("bm-boleh-shell-")).length)).toBeLessThanOrEqual(2);
    expect(await update(reopened)).toBe("activated");
  } finally { await context.close(); await new Promise<void>(resolve => server.close(() => resolve())); }
});
