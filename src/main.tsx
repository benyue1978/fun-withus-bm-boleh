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
  const render = () => root.render(<ProductionEntry buildId={import.meta.env.VITE_BUILD_ID} pack={pack} offlineStatus={cacheStatus} journeySource={journeySource} />);
  const report = (status: string) => { cacheStatus = status; render(); };
  render();

  if (import.meta.env.PROD && "serviceWorker" in navigator) {
    const staleKey = "bm-boleh-offline-stale-build";
    const staleBuild = () => { try { return localStorage.getItem(staleKey); } catch { return null; } };
    let incomplete = false;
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
    navigator.serviceWorker.addEventListener("controllerchange", requestStatus);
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
            if (registration.active) updateFailed();
            else if (!incomplete) report("Offline caching is unavailable. Reconnect to try again.");
          }
          if (installing.state === "activated") requestStatus();
        });
      };
      watch();
      registration.addEventListener("updatefound", watch);
      requestStatus();
    } catch {
      if (!incomplete) report("Offline caching is unavailable. Reconnect to try again.");
    }
  }
}

void start();
