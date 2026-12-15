import { createRoot } from "react-dom/client";
import { App } from "../../../src/App";
import { loadDevPuzzleBundle } from "../../../src/learner/dev-projection-cache";

// The fixture injects a validated synthetic source into the public App interface.
const initialPath = new URLSearchParams(location.search).get("path") === "smoke" ? "/smoke" : "/";
history.replaceState({}, "", initialPath);
createRoot(document.getElementById("root")!).render(<App buildId="test" pack={{ id: "test", version: "test", displayName: "Test" }}
  journeySource={{ loadBundle: loadDevPuzzleBundle }} />);
