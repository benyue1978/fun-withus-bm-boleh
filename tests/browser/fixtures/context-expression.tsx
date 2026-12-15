import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ContextExpressionPuzzle } from "../../../src/components/ContextExpressionPuzzle";
import { openAttemptContext, type AttemptState } from "../../../src/domain/puzzle-attempt";
import { contextScenario, type ContextScenario } from "../../fixtures/context-expression";
import "../../../src/app.css";

function Harness() {
  const scenario: ContextScenario = new URLSearchParams(location.search).get("scenario") === "office" ? "office" : "kopitiam";
  const key = "context-template-" + scenario;
  const [saved, setSaved] = useState<AttemptState | undefined>(() => {
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) as AttemptState : undefined;
  });
  const [data, setData] = useState<{ projection: unknown; manifest: unknown } | null>(null);
  const [destination, setDestination] = useState("");
  const count = useRef(0);
  useEffect(() => {
    void Promise.all([fetch("/content/offline-example-v1.json").then(r => r.json() as Promise<unknown>),
      fetch("/content/schema/fixtures/v1.2.0/evaluator-manifest.v1.2.0.json").then(r => r.json() as Promise<unknown>)])
      .then(([projection, manifest]) => setData({ projection, manifest }));
  }, []);
  if (!data) return <p role="status">Loading fixture</p>;
  const fixture = contextScenario(data.projection, scenario);
  const context = openAttemptContext(data.manifest, fixture.projection, fixture.puzzleId, fixture.stepId);
  return <main>{destination ? <><h1>{destination}</h1>{destination === "Returned to route" &&
    <button onClick={() => setDestination("")}>Resume puzzle</button>}</> :
    <ContextExpressionPuzzle context={context} projection={fixture.projection} profileId="local-profile" savedAttempt={saved}
      onCheckpoint={state => { sessionStorage.setItem(key, JSON.stringify(state)); setSaved(state); }}
      createSubmission={() => ({ id: `attempt-${Date.now()}-${++count.current}`, submittedAtUtc: "2027-02-01T00:00:00.000Z" })}
      onRecordAttempt={() => undefined} onContinue={() => setDestination("Continued")} onExit={() => setDestination("Returned to route")} />}</main>;
}
createRoot(document.getElementById("root")!).render(<Harness />);
