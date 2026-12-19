import { createRoot } from "react-dom/client";
import { ProductionEntry } from "./learner/ProductionEntry";
import type { RuntimePack } from "./types";
import { createJourneyBundleLoader } from "./learner/production-bundle";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Required app root element is missing.");
}

const root = createRoot(rootElement);
const bundle = import.meta.env.VITE_JOURNEY_BUNDLE;
const journeySource = bundle ? { loadBundle: createJourneyBundleLoader(bundle), storyTopics: bundle.storyTopics, wordChallenges: bundle.wordChallenges,
  creditsBinding: { packId: bundle.packId, packVersion: bundle.packVersion, contentChecksum: bundle.contentChecksum } } : undefined;
const contentUrl = new URL(`content/smoke-pack/${import.meta.env.VITE_CONTENT_PACK_VERSION}.json`, new URL(import.meta.env.BASE_URL, window.location.origin));

async function start() {
  let pack: RuntimePack;
  try {
    if (bundle) {
      pack = { id: bundle.packId, version: bundle.packVersion, displayName: "Learner pack" };
    } else {
      const response = await fetch(contentUrl);
      if (!response.ok) throw new Error(`Content fixture request failed with ${response.status}.`);
      pack = (await response.json()) as RuntimePack;
    }
  } catch {
    root.render(<main><p role="alert">The content cache is unavailable or incomplete. Reconnect to load the content. Your local progress remains on this device.</p>
      <button onClick={() => window.location.reload()}>Try again</button></main>);
    return;
  }

  let cacheStatus = "";
  let restoreNotice: "checking" | "reload" | "reconnect" | null = null;
  let checkRestoredSession = (_repair = false) => {};
  const render = () => root.render(<>
    {restoreNotice && <aside className="learner-offline-status" role={restoreNotice === "checking" ? "status" : "alert"}>
      {restoreNotice === "checking" ? "Checking the restored learning session…"
        : restoreNotice === "reload" ? "This restored session needs an updated app shell. Saved progress remains on this device. Reloading may discard an unfinished, unsaved reply."
        : "This restored session could not be verified. Reconnect to check the app cache before reloading. Saved progress remains on this device."}
      {restoreNotice === "reload" && <button type="button" onClick={() => {
        if (window.confirm("Reload the app? Any unfinished, unsaved reply may be lost.")) window.location.reload();
      }}>Reload app</button>}
      {restoreNotice === "reconnect" && <button type="button" onClick={() => checkRestoredSession(true)}>Check again</button>}
    </aside>}
    <div inert={!!restoreNotice} data-learner-shell="">
      <ProductionEntry buildId={import.meta.env.VITE_BUILD_ID} pack={pack} offlineStatus={cacheStatus} journeySource={journeySource} />
    </div>
  </>);
  const report = (status: string) => { cacheStatus = status; render(); };
  render();

  if (import.meta.env.PROD && "serviceWorker" in navigator) {
    // A BFCache page can outlive its retained cache while suspended. Check
    // before reusing its lazy chunks. Never automatically discard its drafts.
    checkRestoredSession = (repair = false) => {
      restoreNotice = "checking"; render();
      const controller = navigator.serviceWorker.controller;
      if (!controller) { restoreNotice = "reconnect"; render(); return; }
      const channel = new MessageChannel();
      const finish = (ready: boolean, currentReady: boolean) => {
        window.clearTimeout(timer); channel.port1.close();
        restoreNotice = ready ? null : currentReady ? "reload" : "reconnect"; render();
      };
      const timer = window.setTimeout(() => finish(false, false), 30_000);
      channel.port1.onmessage = message => finish(message.data?.ready === true, message.data?.currentReady === true);
      try { controller.postMessage({ type: "VERIFY_CLIENT_BUILD", buildId: import.meta.env.VITE_BUILD_ID, repair }, [channel.port2]); }
      catch { finish(false, false); }
    };
    window.addEventListener("pageshow", event => { if (event.persisted) checkRestoredSession(); });
    const staleKey = "bm-boleh-offline-stale-build";
    const staleBuild = () => { try { return localStorage.getItem(staleKey); } catch { return null; } };
    let incomplete = false;
    let deferred = false;
    const deferredNotice = "The update is waiting for older app windows to close. Close all BM Boleh windows, then reopen while online.";
    const updateFailed = () => {
      try { localStorage.setItem(staleKey, import.meta.env.VITE_BUILD_ID); } catch { /* Storage may be disabled. */ }
      if (!incomplete) report("The content update could not be saved. The previous cached version remains available if complete.");
    };
    // Only a response to the latest verification request can clear a warning.
    // Unsolicited worker messages invalidate any earlier verification in flight.
    let verification = 0;
    const incompleteNotice = () => {
      incomplete = true;
      report("Some offline content is unavailable. Reconnect to repair the cache.");
    };
    const requestStatus = () => {
      const controller = navigator.serviceWorker.controller;
      if (controller) controller.postMessage({ type: "OFFLINE_CACHE_STATUS", requestId: ++verification });
    };
    const statusFor = (type: string, build?: string, requestId?: number) => {
      if (type === "OFFLINE_CACHE_UPDATE_DEFERRED") {
        deferred = true;
        report(deferredNotice);
        return;
      }
      if (type === "OFFLINE_CACHE_UPDATE_FAILED") {
        updateFailed();
        return;
      }
      if (requestId === undefined) {
        if (type === "OFFLINE_CACHE_INVALIDATED" || type === "OFFLINE_CACHE_INCOMPLETE") {
          ++verification;
          incompleteNotice();
          if (type === "OFFLINE_CACHE_INVALIDATED") requestStatus();
        } else if (type === "OFFLINE_CACHE_CHANGED") {
          requestStatus();
        }
        return;
      }
      if (requestId !== verification) return;
      if (type === "OFFLINE_CACHE_INCOMPLETE") {
        incompleteNotice();
      } else if (type === "OFFLINE_CACHE_READY") {
        incomplete = false;
        if (deferred) { report(deferredNotice); return; }
        const stale = staleBuild();
        if (stale && build && stale !== build) {
          try { localStorage.removeItem(staleKey); } catch { /* Storage may be disabled. */ }
        }
        if (stale && stale === build)
          report("The content update could not be saved. The previous cached version remains available if complete.");
        else report(navigator.onLine ? "Offline content is ready." : "Offline. Cached content is available.");
      }
    };
    navigator.serviceWorker.addEventListener("message", event => {
      if (event.data && typeof event.data.type === "string")
        statusFor(event.data.type, event.data.buildId, event.data.requestId);
    });
    navigator.serviceWorker.addEventListener("controllerchange", () => { deferred = false; requestStatus(); });
    window.addEventListener("offline", () => {
      if (!incomplete) report("Offline. Checking cached content.");
      requestStatus();
    });
    window.addEventListener("online", requestStatus);
    requestStatus();
    if (!navigator.onLine && navigator.serviceWorker.controller) return;
    const workerUrl = new URL("sw.js", new URL(import.meta.env.BASE_URL, window.location.origin));
    try {
      const registration = await navigator.serviceWorker.register(workerUrl, { scope: import.meta.env.BASE_URL });
      const watch = () => {
        const installing = registration.installing;
        installing?.addEventListener("statechange", () => {
          if (installing.state === "redundant") {
            if (registration.active && !deferred) updateFailed();
            else if (!incomplete) report("Offline caching is unavailable. Reconnect to try again.");
          }
          if (installing.state === "activated") requestStatus();
        });
      };
      watch();
      registration.addEventListener("updatefound", watch);
      // A previous update may have been deferred until old windows closed.
      // Retry after reopening online, once the active worker has pruned caches.
      if (navigator.onLine) void registration.update().catch(() => undefined);
      requestStatus();
    } catch {
      if (!incomplete) report("Offline caching is unavailable. Reconnect to try again.");
    }
  }
}

void start();
