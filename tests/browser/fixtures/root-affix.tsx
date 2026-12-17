import { rootAffixDescriptor } from "./word-challenge-descriptors";
import { useCallback, useState } from "react";
import { createRoot } from "react-dom/client";
import { RootAffixChallenge } from "../../../src/learner/RootAffixChallenge";
import "../../../src/app.css";

function Harness() {
  const [returned, setReturned] = useState(false);
  const loadBundle = useCallback(async () => {
    const response = await fetch("/root-affix-test-data");
    return await response.json() as { projection: unknown; manifest: unknown };
  }, []);
  if (returned) return <main><h1>Returned</h1><button onClick={() => setReturned(false)}>Resume</button></main>;
  return <main><RootAffixChallenge editionId="edition-02" descriptor={rootAffixDescriptor} loadBundle={loadBundle}
    onFeedback={() => {}} onResume={() => {}} onPendingChange={() => {}}
    onContinue={() => setReturned(true)} onExit={() => setReturned(true)} /></main>;
}
createRoot(document.getElementById("root")!).render(<Harness />);
