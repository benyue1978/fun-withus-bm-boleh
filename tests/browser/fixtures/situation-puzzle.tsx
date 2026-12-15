import { useRef, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { SituationPuzzle } from "../../../src/components/SituationPuzzle";
import { openAttemptContext } from "../../../src/domain/puzzle-attempt";
import "../../../src/app.css";

type Data = { manifest: unknown; projection: unknown };
function Harness() {
  const count = useRef(0);
  const [destination, setDestination] = useState("");
  const [data, setData] = useState<Data | null>(null);
  useEffect(() => { void fetch("/vs02-test-data").then(r => r.json()).then(setData); }, []);
  if (!data) return <p>Loading fixture</p>;
  const context = openAttemptContext(data.manifest, data.projection, "edition-01-puzzle", "edition-01-step-1");
  return <main>
    {destination ? <h1>{destination}</h1> : <SituationPuzzle context={context} projection={data.projection}
      createSubmission={() => ({ id: "attempt-" + ++count.current, submittedAtUtc: "2026-12-15T10:00:00Z" })}
      onRecordAttempt={() => undefined}
      onContinue={() => setDestination("Continued")}
      onExit={() => setDestination("Returned to route")} />}
  </main>;
}
createRoot(document.getElementById("root")!).render(<Harness />);
