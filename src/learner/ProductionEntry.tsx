import type { ComponentProps } from "react";
import { App } from "../App";
import { useState } from "react";
import { ResearchControls } from "../components/ResearchControls";
import { approvedStudyPlan } from "./research-study";

/** Keep diagnostic smoke and development fixtures separate from the learner entry. */
export function ProductionEntry(props: ComponentProps<typeof App>) {
  const [studyEntry, setStudyEntry] = useState(() => window.location.pathname.endsWith("/study"));
  const base = new URL(import.meta.env.BASE_URL, window.location.origin).pathname;
  const path = window.location.pathname;
  const smoke = path === base + "smoke";
  const learn = path === base + "learn" || path.startsWith(base + "learn/");
  if (studyEntry && approvedStudyPlan) return <main className="learner-main">
    <ResearchControls plan={approvedStudyPlan} beforeFirstOpen onContinue={() => {
      window.history.replaceState(null, "", base + "learn"); setStudyEntry(false);
    }} />
  </main>;
  if (smoke || (props.journeySource && (path === base || learn)) || (import.meta.env.DEV && learn))
    return <App {...props} />;

  return <main className="learner-app learner-main">
    <h1>Route unavailable</h1>
    <p role="alert">The learning content is unavailable. Check your connection and try again.</p>
    <button className="primary-action" onClick={() => window.location.reload()}>Try again</button>
    {props.offlineStatus && <p role="status">{props.offlineStatus}</p>}
  </main>;
}
