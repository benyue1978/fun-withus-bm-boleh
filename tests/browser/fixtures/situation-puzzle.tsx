import { useRef, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { SituationPuzzle } from "../../../src/components/SituationPuzzle";
import { openAttemptContext } from "../../../src/domain/puzzle-attempt";
import type { AttemptState } from "../../../src/domain/puzzle-attempt";
import "../../../src/app.css";

type Data = { manifest: unknown; projection: unknown };
function Harness() {
  const count = useRef(0);
  const [destination, setDestination] = useState("");
  const [saved, setSaved] = useState<AttemptState | undefined>(() => {
    const raw = sessionStorage.getItem("template-test-checkpoint");
    return raw ? JSON.parse(raw) as AttemptState : undefined;
  });
  const [data, setData] = useState<Data | null>(null);
  useEffect(() => { void fetch("/vs02-test-data").then(r => r.json()).then(setData); }, []);
  if (!data) return <p>Loading fixture</p>;
  const step = new URLSearchParams(window.location.search).get("step") === "2" ? "2" : "1";
  const context = openAttemptContext(data.manifest, data.projection, "edition-01-puzzle", "edition-01-step-" + step);
  return <main>
    {destination ? <><h1>{destination}</h1>
      {destination === "Returned to route" && <button onClick={() => setDestination("")}>Resume puzzle</button>}</> : <SituationPuzzle context={context} projection={data.projection}
      savedAttempt={saved}
      onCheckpoint={async state => {
        if (new URLSearchParams(window.location.search).get("hold") === "1")
          await new Promise<void>(resolve => window.addEventListener("release-checkpoint", () => resolve(), { once: true }));
        sessionStorage.setItem("template-test-checkpoint", JSON.stringify(state));
        setSaved(state);
      }}
      createSubmission={() => ({ id: "attempt-" + ++count.current, submittedAtUtc: "2026-12-15T10:00:00Z" })}
      onRecordAttempt={() => undefined}
      onContinue={() => setDestination("Continued")}
      onExit={() => setDestination("Returned to route")} />}
  </main>;
}
createRoot(document.getElementById("root")!).render(<Harness />);
