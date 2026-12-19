import { smokeBuildDirectory } from "./smoke-build-path";
import { currentBasicProgressFixture } from "../current-progress-fixture";
import { expect, test } from "@playwright/test";
import { createServer, type Server } from "node:http";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { extname, resolve, sep } from "node:path";
import ts from "typescript";
import { build } from "vite";
import { attemptAction, saveAction } from "../progress-fixtures";

type Failure = "none" | "valid" | "corrupt" | "version" | "quota";
const hash = (bytes: Buffer | string) => createHash("sha256").update(bytes).digest("hex");
const mime: Record<string, string> = {
  ".html": "text/html", ".js": "text/javascript", ".json": "application/json",
  ".css": "text/css", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json",
};

function browserModule(path: string, dependencies: Record<string, string> = {}) {
  let source = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  for (const [specifier, url] of Object.entries(dependencies)) {
    source = source.replaceAll(JSON.stringify(specifier), JSON.stringify(url));
    source = source.replaceAll("'" + specifier + "'", JSON.stringify(url));
  }
  return "data:text/javascript;base64," + Buffer.from(source).toString("base64");
}
// Bundle the real adapter and its timezone dependency into a self-contained
// module. These tests import it from a data URL after the browser goes offline.
const adapterBundle = await build({ configFile: false, logLevel: "silent",
  build: { write: false, minify: false, lib: { entry: resolve("src/adapters/indexeddb-progress.ts"), formats: ["es"] } } });
const adapterOutput = (Array.isArray(adapterBundle) ? adapterBundle[0] : adapterBundle).output[0];
if (adapterOutput.type !== "chunk") throw new Error("Missing adapter test bundle");
const adapterUrl = "data:text/javascript;base64," + Buffer.from(adapterOutput.code).toString("base64");
const responseEvaluatorUrl = browserModule("src/domain/response-evaluator.ts");
const harnessUrl = browserModule("tests/browser/offline-harness.ts", {
  "../../src/domain/response-evaluator.ts": responseEvaluatorUrl,
});

async function serveBundle() {
  const dist = resolve(smokeBuildDirectory);
  const originalManifest = JSON.parse(readFileSync(resolve(dist, "offline-manifest.json"), "utf8"));
  const originalWorker = readFileSync(resolve(dist, "sw.js"), "utf8");
  const state: { failure: Failure } = { failure: "none" };
  const server = createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
    const update = state.failure !== "none";
    res.setHeader("Cache-Control", "no-store");
    if (pathname === "/sw.js" && update) {
      const manifest = { ...originalManifest, buildId: "test-build-2",
        packVersion: state.failure === "version" ? "test-pack-2" : originalManifest.packVersion };
      const manifestBytes = JSON.stringify(manifest) + "\n";
      let worker = originalWorker
        .replace(/const BUILD_ID = .*?;/, 'const BUILD_ID = "test-build-2";')
        .replace(/const PACK_VERSION = .*?;/, `const PACK_VERSION = ${JSON.stringify(manifest.packVersion)};`)
        .replace(/const MANIFEST_SHA256 = .*?;/, `const MANIFEST_SHA256 = "${hash(manifestBytes)}";`);
      if (state.failure === "quota")
        worker = 'const originalPut = Cache.prototype.put; let puts = 0; Cache.prototype.put = function(...args) { if (++puts === 2) throw new DOMException("Full", "QuotaExceededError"); return originalPut.apply(this, args); };\n' + worker;
      res.writeHead(200, { "Content-Type": "text/javascript" }).end(worker);
      return;
    }
    if (pathname === "/offline-manifest.json" && update) {
      const manifest = { ...originalManifest, buildId: "test-build-2",
        packVersion: state.failure === "version" ? "test-pack-2" : originalManifest.packVersion };
      res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(manifest) + "\n");
      return;
    }
    const path = resolve(dist, "." + (pathname === "/" || pathname === "/smoke" ? "/index.html" : pathname));
    if (!path.startsWith(dist + sep)) { res.writeHead(403).end(); return; }
    try {
      const bytes = readFileSync(path);
      res.writeHead(200, { "Content-Type": mime[extname(path)] ?? "application/octet-stream" });
      res.end(state.failure === "corrupt" && pathname === "/content/smoke-pack/smoke-pack-1.json" ? '{"id":"corrupt"}' : bytes);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise<void>(resolveListen => server.listen(0, "127.0.0.1", resolveListen));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Missing server address");
  return { server, state, origin: `http://127.0.0.1:${address.port}` };
}

async function closeServer(server: Server) {
  await new Promise<void>((resolveClose, reject) => server.close(error => error ? reject(error) : resolveClose()));
}

for (const failure of ["corrupt", "version", "quota"] as const) {
  test(`failed ${failure} update retains the previous complete cache and progress`, async ({ page, context }) => {
    const { server, state, origin } = await serveBundle();
    try {
      await page.goto(origin + "/smoke");
      await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
      const before = await page.evaluate(() => caches.keys());
      const saved = await page.evaluate(async ({ adapterUrl, action }) => {
        const { IndexedDBProgressRepository } = await import(adapterUrl);
        const repo = new IndexedDBProgressRepository();
        return (await repo.recordAttempt(action)).kind;
      }, { adapterUrl, action: attemptAction() });
      expect(saved).toBe("persisted");
      await page.evaluate(() => navigator.serviceWorker.addEventListener("message", event => {
        if (event.data?.type === "OFFLINE_CACHE_UPDATE_FAILED") document.documentElement.dataset.updateFailed = "yes";
      }));
      state.failure = failure;
      const updateState = await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.getRegistration();
        if (!registration) throw new Error("Missing registration");
        const finished = new Promise<string>(resolveState => {
          registration.addEventListener("updatefound", () => {
            const worker = registration.installing;
            if (!worker) return resolveState("missing");
            const check = () => {
              if (worker.state === "redundant" || worker.state === "activated") resolveState(worker.state);
            };
            worker.addEventListener("statechange", check);
            check();
          }, { once: true });
        });
        await registration.update();
        return finished;
      });
      expect(updateState).toBe("redundant");
      await expect(page.locator("html")).toHaveAttribute("data-update-failed", "yes");
      await expect(page.getByText("The content update could not be saved. The previous cached version remains available if complete.")).toBeVisible();
      expect(await page.evaluate(() => caches.keys())).toEqual(before);
      await context.setOffline(true);
      await page.reload();
      await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
      await expect(page.getByText("The content update could not be saved. The previous cached version remains available if complete.")).toBeVisible();
      const count = await page.evaluate(async adapterUrl => {
        const { IndexedDBProgressRepository } = await import(adapterUrl);
        return (await new IndexedDBProgressRepository().readAttempts("profile-1")).length;
      }, adapterUrl);
      expect(count).toBe(1);
    } finally { await closeServer(server); }
  });
}

test("successful update activates a complete bundle and retains confirmed progress", async ({ page, context }) => {
  const { server, state, origin } = await serveBundle();
  try {
    await page.goto(origin + "/smoke");
    await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
    const before = await page.evaluate(async ({ adapterUrl, action }) => {
      const { IndexedDBProgressRepository } = await import(adapterUrl);
      return (await new IndexedDBProgressRepository().recordAttempt(action)).kind;
    }, { adapterUrl, action: attemptAction() });
    expect(before).toBe("persisted");
    const oldCaches = await page.evaluate(() => caches.keys());
    state.failure = "valid";
    const result = await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration();
      if (!registration) throw new Error("Missing registration");
      const activated = new Promise<string>(resolveState => {
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          if (!worker) return resolveState("missing");
          const check = () => {
            if (worker.state === "activated" || worker.state === "redundant") resolveState(worker.state);
          };
          worker.addEventListener("statechange", check);
          check();
        }, { once: true });
      });
      await registration.update();
      return activated;
    });
    expect(result).toBe("activated");
    const cachesAfter = await page.evaluate(() => caches.keys());
    // The open window may still be running the old shell.
    expect(cachesAfter.filter(name => name.startsWith("bm-boleh-shell-"))).toHaveLength(2);
    for (const name of oldCaches.filter(name => name.startsWith("bm-boleh-shell-")))
      expect(cachesAfter).toContain(name);
    await context.setOffline(true);
    await page.reload();
    await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
    const count = await page.evaluate(async adapterUrl => {
      const { IndexedDBProgressRepository } = await import(adapterUrl);
      return (await new IndexedDBProgressRepository().readAttempts("profile-1")).length;
    }, adapterUrl);
    expect(count).toBe(1);
  } finally { await closeServer(server); }
});

test("evicted content reports incomplete and repairs online without touching progress", async ({ page, context }) => {
  await page.goto("/smoke");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const saved = await page.evaluate(async ({ adapterUrl, action }) => {
    const { IndexedDBProgressRepository } = await import(adapterUrl);
    return (await new IndexedDBProgressRepository().recordAttempt(action)).kind;
  }, { adapterUrl, action: attemptAction() });
  expect(saved).toBe("persisted");
  await page.evaluate(async () => {
    const names = await caches.keys();
    const name = names.find(x => x.startsWith("bm-boleh-shell-"));
    if (!name) throw new Error("No cache");
    await (await caches.open(name)).delete("/content/smoke-pack/smoke-pack-1.json");
  });
  await context.setOffline(true);
  const failed = await page.evaluate(async () => (await fetch("/content/smoke-pack/smoke-pack-1.json")).status);
  expect(failed).toBe(503);
  await expect(page.getByText("Some offline content is unavailable. Reconnect to repair the cache.")).toBeVisible();
  await context.setOffline(false);
  const repaired = await page.evaluate(async () => (await fetch("/content/smoke-pack/smoke-pack-1.json")).json());
  expect(repaired.version).toBe("smoke-pack-1");
  await expect(page.getByText("Offline content is ready.")).toBeVisible();
  const count = await page.evaluate(async adapterUrl => {
    const { IndexedDBProgressRepository } = await import(adapterUrl);
    return (await new IndexedDBProgressRepository().readAttempts("profile-1")).length;
  }, adapterUrl);
  expect(count).toBe(1);
});

test("offline reload retries journaled writes and warns for memory-only work", async ({ page, context }) => {
  await page.goto("/smoke");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const staged = await page.evaluate(async ({ adapterUrl, attempt, save }) => {
    const { IndexedDBProgressRepository } = await import(adapterUrl);
    const repo = new IndexedDBProgressRepository();
    const journaled = await repo.stageAction(attempt);
    const memoryRepo = new IndexedDBProgressRepository({ fault: (point: string) => {
      if (point === "before-journal") throw new Error("Storage unavailable");
    } });
    const memory = await memoryRepo.stageAction(save);
    return { journaled: journaled.kind, memory };
  }, { adapterUrl, attempt: attemptAction(), save: saveAction() });
  expect(staged.journaled).toBe("journaled-pending");
  expect(staged.memory.kind).toBe("memory-only-pending");
  expect(staged.memory.lossWarning).toContain("reload");
  await context.setOffline(true);
  await page.reload();
  const recovered = await page.evaluate(async adapterUrl => {
    const { IndexedDBProgressRepository } = await import(adapterUrl);
    const repo = new IndexedDBProgressRepository();
    const pending = await repo.recoverPendingActions();
    const outcomes = await Promise.all(pending.map((action: { id: string }) => repo.retryAction(action.id)));
    return { ids: pending.map((action: { id: string }) => action.id),
      outcomes: outcomes.map((outcome: { kind: string }) => outcome.kind),
      attempts: (await repo.readAttempts("profile-1")).length,
      saved: (await repo.readSavedTargets("profile-1")).length };
  }, adapterUrl);
  expect(recovered).toEqual({ ids: ["action-1"], outcomes: ["persisted"], attempts: 1, saved: 0 });
});

test("disabled IndexedDB reports memory-only and permits an online shell", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "indexedDB", {
    configurable: true, get() { throw new DOMException("Disabled", "SecurityError"); },
  }));
  await page.goto("/smoke");
  await expect(page.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeVisible();
  const outcome = await page.evaluate(async ({ adapterUrl, action }) => {
    const { IndexedDBProgressRepository } = await import(adapterUrl);
    return new IndexedDBProgressRepository().recordAttempt(action);
  }, { adapterUrl, action: attemptAction() });
  expect(outcome.kind).toBe("memory-only-pending");
  expect(outcome.lossWarning).toContain("reload");
  // A neutral test status demonstrates the warning can be presented to users.
  await page.evaluate((warning) => {
    const status = document.createElement("p");
    status.setAttribute("role", "status");
    status.textContent = warning;
    document.body.append(status);
  }, outcome.lossWarning);
  await expect(page.getByRole("status").filter({ hasText: "reload" })).toBeVisible();
});

test("portable export imports into a clean profile after content cache eviction", async ({ page, context }) => {
  const file = currentBasicProgressFixture();
  await page.goto("/smoke");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  const exported = await page.evaluate(async ({ adapterUrl, file }) => {
    const { IndexedDBProgressRepository } = await import(adapterUrl);
    const original = new IndexedDBProgressRepository({ databaseName: "off-original" });
    await original.applyImport(await original.previewImport(file));
    const exported = await original.exportProgress(file.profile.id, file.exportedAt);
    await Promise.all((await caches.keys()).filter(x => x.startsWith("bm-boleh-shell-")).map(x => caches.delete(x)));
    return exported.file;
  }, { adapterUrl, file });
  expect(exported).toEqual(file);
  expect(await page.evaluate(async () => (await caches.keys()).filter(x => x.startsWith("bm-boleh-shell-")))).toEqual([]);
  await context.setOffline(true);
  const result = await page.evaluate(async ({ adapterUrl, exported }) => {
    const { IndexedDBProgressRepository } = await import(adapterUrl);
    const original = new IndexedDBProgressRepository({ databaseName: "off-original" });
    const clean = new IndexedDBProgressRepository({ databaseName: "off-clean" });
    const preview = await clean.previewImport(JSON.stringify(exported));
    const report = await clean.applyImport(preview);
    const repeated = await clean.applyImport(await clean.previewImport(exported));
    return { online: navigator.onLine,
      clean: (await clean.exportProgress(exported.profile.id, exported.exportedAt)).file,
      original: (await original.exportProgress(exported.profile.id, exported.exportedAt)).file,
      additions: report.entries.map((x: { disposition: string }) => x.disposition),
      repeated: repeated.entries.map((x: { disposition: string }) => x.disposition) };
  }, { adapterUrl, exported });
  expect(result.online).toBe(false);
  expect(result.clean).toEqual(file);
  expect(result.original).toEqual(file);
  expect(result.additions).toContain("addition");
  expect(result.repeated.length).toBeGreaterThan(0);
  expect(result.repeated.every((x: string) => x === "duplicate")).toBe(true);
});

test("verified cached learner projection supports local selection and feedback offline", async ({ page, context }) => {
  // The private evaluator manifest is supplied only by the test runner. It is
  // absent from the public projection and the production build.
  const manifest = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json", "utf8"));
  const source = JSON.parse(readFileSync("content/schema/fixtures/v1.2.0/valid-complete-pack.json", "utf8")).pack;
  const { projectLearnerPack } = await import("../../scripts/learner-projection.mjs");
  const { buildEvaluationManifest } = await import("../../scripts/evaluation-manifest.mjs");
  const expectedProjection = projectLearnerPack(source);
  expect(buildEvaluationManifest(source)).toEqual(manifest);
  expect(JSON.parse(readFileSync("public/content/offline-example-v1.json", "utf8"))).toEqual(expectedProjection);
  await page.goto("/smoke");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  const result = await page.evaluate(async ({ harnessUrl, manifest }) => {
    const { chooseAndEvaluate } = await import(harnessUrl);
    const response = await fetch("/content/offline-example-v1.json");
    const pack = await response.json();
    const puzzle = pack.puzzles.find((p: { id: string }) => p.id === "edition-01-puzzle");
    const step = puzzle.steps[0];
    const select = (id: string) => chooseAndEvaluate(pack, manifest, puzzle.id, step.id, id);
    return { online: navigator.onLine, status: response.status, prompt: step.prompt,
      accepted: select(step.interaction.options[0].id),
      rejected: select(step.interaction.options[1].id),
      invalid: select("missing-option"),
      projectionHasRoutes: /"answerVariants"|"responseRoutes"|"feedbackRefId"|"answerId"/.test(JSON.stringify(pack)) };
  }, { harnessUrl, manifest });
  expect(result).toEqual({ online: false, status: 200, prompt: "Synthetic prompt edition-01-step-1",
    accepted: { outcome: "accepted", feedback: "Synthetic accepted feedback for structural testing." },
    rejected: { outcome: "rejected", feedback: "Synthetic rejected feedback for structural testing." },
    invalid: { outcome: "unmatched", feedback: undefined }, projectionHasRoutes: false });
});

test("incomplete warnings survive reordered events until the latest verification succeeds", async ({ page }) => {
  await page.goto("/smoke");
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await expect(page.getByText("Offline content is ready.")).toBeVisible();
  const ids = await page.evaluate(() => {
    const controller = navigator.serviceWorker.controller!;
    const requests: number[] = [];
    // Hold status requests so the test can deliver responses in any order.
    Object.defineProperty(controller, "postMessage", { configurable: true,
      value: (message: { type: string; requestId: number }) => {
        if (message.type === "OFFLINE_CACHE_STATUS") requests.push(message.requestId);
      } });
    const send = (data: object) => navigator.serviceWorker.dispatchEvent(new MessageEvent("message", { data }));
    send({ type: "OFFLINE_CACHE_CHANGED" }); // A change requests verification.
    send({ type: "OFFLINE_CACHE_INVALIDATED" }); // Invalidates the earlier request.
    window.dispatchEvent(new Event("offline"));
    return requests;
  });
  expect(ids).toHaveLength(3);
  const warning = page.getByText("Some offline content is unavailable. Reconnect to repair the cache.");
  await expect(warning).toBeVisible();
  await page.evaluate(id => {
    navigator.serviceWorker.dispatchEvent(new MessageEvent("message", {
      data: { type: "OFFLINE_CACHE_READY", requestId: id },
    }));
    navigator.serviceWorker.dispatchEvent(new MessageEvent("message", { data: { type: "OFFLINE_CACHE_CHANGED" } }));
  }, ids[0]);
  await expect(warning).toBeVisible();
  const latest = await page.evaluate(() => {
    const controller = navigator.serviceWorker.controller!;
    const received: number[] = [];
    Object.defineProperty(controller, "postMessage", { configurable: true,
      value: (message: { requestId: number }) => received.push(message.requestId) });
    navigator.serviceWorker.dispatchEvent(new MessageEvent("message", { data: { type: "OFFLINE_CACHE_CHANGED" } }));
    return received[0];
  });
  await page.evaluate(id => navigator.serviceWorker.dispatchEvent(new MessageEvent("message", {
    data: { type: "OFFLINE_CACHE_READY", requestId: id },
  })), latest);
  await expect(page.getByText("Offline content is ready.")).toBeVisible();
});
