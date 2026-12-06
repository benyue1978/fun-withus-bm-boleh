import { createRoot } from "react-dom/client";
import { App } from "./App";
import type { RuntimePack } from "./types";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Required app root element is missing.");
}

const root = createRoot(rootElement);
const contentUrl = new URL("content/smoke-pack.v1.json", new URL(import.meta.env.BASE_URL, window.location.origin));

async function start() {
  let pack: RuntimePack;
  try {
    const response = await fetch(contentUrl);
    if (!response.ok) {
      throw new Error(`Content fixture request failed with ${response.status}.`);
    }

    pack = (await response.json()) as RuntimePack;
  } catch {
    root.render(<p role="alert">The local app shell could not load its versioned fixture.</p>);
    return;
  }

  root.render(<App buildId={import.meta.env.VITE_BUILD_ID} pack={pack} />);

  if (import.meta.env.PROD && "serviceWorker" in navigator) {
    const workerUrl = new URL("sw.js", new URL(import.meta.env.BASE_URL, window.location.origin));
    workerUrl.searchParams.set("build", import.meta.env.VITE_BUILD_ID);
    workerUrl.searchParams.set("pack", pack.version);
    try {
      await navigator.serviceWorker.register(workerUrl, { scope: import.meta.env.BASE_URL });
    } catch (error) {
      console.warn("Offline shell caching is unavailable in this browser session.", error);
    }
  }
}

void start();
