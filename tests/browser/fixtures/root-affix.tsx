import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { WordFormMeaning } from "../../../src/components/WordFormMeaning";
import { openAttemptContext, type AttemptState } from "../../../src/domain/puzzle-attempt";
import "../../../src/app.css";

function Harness() {
  const step = new URLSearchParams(location.search).get("step") === "2" ? "2" : "1";
  const key = "root-affix-checkpoint-" + step;
  const [data, setData] = useState<{ manifest: unknown; projection: unknown } | null>(null);
  const [saved, setSaved] = useState<AttemptState | undefined>(() => {
    const stored = sessionStorage.getItem(key);
    return stored ? JSON.parse(stored) as AttemptState : undefined;
  });
  const [destination, setDestination] = useState("");
  const failRecord = useRef(new URLSearchParams(location.search).has("fail"));
  useEffect(() => { void fetch("/root-affix-test-data").then(r => r.json()).then(setData); }, []);
  if (!data) return <p role="status">Loading</p>;
  const context = openAttemptContext(data.manifest, data.projection, "edition-02-puzzle", "edition-02-step-" + step);
  return <main>{destination ? <><h1>{destination}</h1>{destination === "Returned" && <button onClick={() => setDestination("")}>Resume</button>}</> :
    <WordFormMeaning context={context} projection={data.projection} savedAttempt={saved}
      createSubmission={() => ({ id: "word-attempt-" + crypto.randomUUID(), submittedAtUtc: "2027-02-01T00:00:00.000Z" })}
      onCheckpoint={state => { sessionStorage.setItem(key, JSON.stringify(state)); setSaved(state); }}
      onRecordAttempt={effect => {
        if (!new URLSearchParams(location.search).has("fail")) return;
        const prior = sessionStorage.getItem("root-affix-record-id");
        if (prior && prior !== effect.snapshot.id) throw new Error("Submission ID changed");
        sessionStorage.setItem("root-affix-record-id", effect.snapshot.id);
        if (failRecord.current) { failRecord.current = false; throw new Error("Synthetic write failure"); }
      }} onContinue={() => setDestination("Continued")} onExit={() => setDestination("Returned")} />}</main>;
}
createRoot(document.getElementById("root")!).render(<Harness />);
