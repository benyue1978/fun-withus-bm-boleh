import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { SentenceOrderingPuzzle } from "../../../src/components/SentenceOrderingPuzzle";
import { openAttemptContext, type AttemptState } from "../../../src/domain/puzzle-attempt";
import "../../../src/app.css";

type Data = { manifest: unknown; projection: unknown };
function Harness() {
  const [data, setData] = useState<Data | null>(null);
  const [saved, setSaved] = useState<AttemptState | undefined>(() => {
    const raw = sessionStorage.getItem("sentence-order-checkpoint");
    return raw ? JSON.parse(raw) as AttemptState : undefined;
  });
  const [destination, setDestination] = useState("");
  useEffect(() => { void fetch("/sentence-order-data" + window.location.search).then(r => r.json()).then(setData); }, []);
  if (!data) return <p>Loading fixture</p>;
  const context = openAttemptContext(data.manifest, data.projection, "edition-03-puzzle", "edition-03-step-1");
  return <main>{destination ? <><h1>{destination}</h1>{destination === "Returned to route" &&
    <button onClick={() => setDestination("")}>Resume puzzle</button>}</> :
    <SentenceOrderingPuzzle context={context} projection={data.projection} savedAttempt={saved}
      createSubmission={() => ({ id: "attempt-" + crypto.randomUUID(), submittedAtUtc: "2027-02-01T00:00:00Z" })}
      onCheckpoint={state => { sessionStorage.setItem("sentence-order-checkpoint", JSON.stringify(state)); setSaved(state); }}
      onContinue={() => setDestination("Continued")} onExit={() => setDestination("Returned to route")} />}</main>;
}
createRoot(document.getElementById("root")!).render(<Harness />);
