import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { RuntimePack } from "./types";
import { firstStopAvailable, firstStopReleaseAtUtc } from "./learner/route-release";

const DevSituationPuzzle = import.meta.env.DEV
  ? lazy(() => import("./components/DevSituationPuzzle").then(module => ({ default: module.DevSituationPuzzle })))
  : null;
const DevSparkReading = import.meta.env.DEV
  ? lazy(() => import("./components/DevSparkReading").then(module => ({ default: module.DevSparkReading })))
  : null;
const DevDueReview = import.meta.env.DEV
  ? lazy(() => import("./components/DevDueReview").then(module => ({ default: module.DevDueReview })))
  : null;
import "./app.css";

type AppProps = {
  buildId: string;
  pack: RuntimePack;
  offlineStatus?: string;
};

type Screen = "today" | "puzzle" | "feedback" | "spark" | "review";

const basePath = new URL(import.meta.env.BASE_URL, window.location.origin).pathname;
const learnPath = basePath + "learn";

function screenAtPath(): Screen {
  if (window.location.pathname === learnPath + "/puzzle") return "puzzle";
  if (window.location.pathname === learnPath + "/feedback") return "feedback";
  if (window.location.pathname === learnPath + "/spark") return "spark";
  if (window.location.pathname === learnPath + "/review") return "review";
  return "today";
}

function screenPath(screen: Screen) {
  return screen === "today" ? learnPath : learnPath + "/" + screen;
}

function RouteTrack({ available }: { available: boolean }) {
  return <section className="route-track" aria-label="Route stops">
    <div className="route-line">
      {[1, 2, 3].map(day => <div className={day === 1 ? "route-stop current-stop" : "route-stop"} key={day}>
        <span className="stop-dot" aria-hidden="true" />
        <span>Day {String(day).padStart(2, "0")}{day === 1 ? available ? " · Active" : " · Unavailable" : ""}</span>
      </div>)}
    </div>
  </section>;
}

function Today({ available, onStart, onReview }: { available: boolean; onStart: () => void; onReview: () => void }) {
  return <>
    <p className="eyebrow">Today · Day 01 / 30</p>
    <h1 tabIndex={-1}>{available ? "Your first stop" : "The route opens 1 Feb 2027"}</h1>
    <p className="page-intro">{available ? "Your daily language route starts here." : "The first stop opens at 00:00 MYT. You can view the route now."}</p>
    <div className="today-grid">
      <div>
        <RouteTrack available={available} />
        <div className="route-note">
          <h2>{available ? "Day 01 is available" : "First stop · 1 Feb"}</h2>
          <p>{available ? "Start the first language task when you are ready." : "Available from 00:00 MYT."}</p>
        </div>
      </div>
      <section className="mission">
        <p className="eyebrow">{available ? "Today’s mission" : "Route guide"}</p>
        <h2>{available ? "Your first situation" : "What happens at each stop"}</h2>
        <p>{available ? "Choose the response that fits the situation." : "Make a language choice, read the explanation, then open the linked story."}</p>
        {available && DevSituationPuzzle && <button className="primary-action" onClick={onStart}>Start today’s route</button>}
        {available && DevDueReview && <button type="button" onClick={onReview}>Review due words</button>}
        {available && !DevSituationPuzzle && <p>This route is unavailable until an accepted content pack is connected.</p>}
      </section>
    </div>
  </>;
}

export function LearnerJourney() {
  const [now, setNow] = useState(() => Date.now());
  const [requested, setRequested] = useState<Screen>(screenAtPath);
  const [hasFeedback, setHasFeedback] = useState(false);
  const [sparkUnlocked, setSparkUnlocked] = useState(false);
  const [restoringSpark, setRestoringSpark] = useState(() => screenAtPath() === "spark" && firstStopAvailable(Date.now()));
  const [progressPending, setProgressPending] = useState(false);
  const pendingRef = useRef(false);
  const requestedRef = useRef(requested);
  requestedRef.current = requested;
  const headingContainer = useRef<HTMLElement>(null);
  const previousScreen = useRef<Screen | null>(null);
  const available = firstStopAvailable(now);
  const screen = !available ? "today" : requested === "spark" && !sparkUnlocked ? "today" : requested === "feedback" && !hasFeedback ? "puzzle" : requested;

  const navigate = useCallback((next: Screen, replace = false) => {
    window.history[replace ? "replaceState" : "pushState"]({}, "", screenPath(next));
    setRequested(next);
  }, []);

  useEffect(() => {
    if (!restoringSpark) return;
    let cancelled = false;
    const restore = async () => {
      let recoverable = false;
      if (import.meta.env.DEV) {
        const { hasRecoverableDevSpark } = await import("./components/DevSparkReading");
        recoverable = await hasRecoverableDevSpark();
      }
      if (!cancelled) { setSparkUnlocked(recoverable); setRestoringSpark(false); }
    };
    void restore().catch(() => { if (!cancelled) setRestoringSpark(false); });
    return () => { cancelled = true; };
  }, [restoringSpark]);

  useEffect(() => {
    const onPop = () => {
      if (pendingRef.current) {
        window.history.pushState({}, "", screenPath(requestedRef.current));
        setRequested(requestedRef.current);
        return;
      }
      setNow(Date.now()); setRequested(screenAtPath());
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const untilRelease = Date.parse(firstStopReleaseAtUtc) - Date.now();
    const timer = untilRelease > 0 ? window.setTimeout(refresh, Math.min(untilRelease, 2_147_483_647)) : undefined;
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [now]);

  useEffect(() => {
    if (!restoringSpark && requested !== screen) navigate(screen, true);
    if (previousScreen.current !== null && previousScreen.current !== screen)
      headingContainer.current?.querySelector<HTMLElement>("h1")?.focus();
    previousScreen.current = screen;
  }, [requested, screen, navigate, restoringSpark]);

  const setPending = useCallback((pending: boolean) => { pendingRef.current = pending; setProgressPending(pending); }, []);
  const goToday = () => { if (pendingRef.current) return; setHasFeedback(false); setSparkUnlocked(false); navigate("today"); };
  const showFeedback = () => { setHasFeedback(true); navigate("feedback", true); };
  const resumePuzzle = () => { setHasFeedback(false); navigate("puzzle", true); };

  return <div className="learner-app">
    <header className="learner-header">
      <a className="wordmark" href={learnPath} aria-disabled={progressPending || undefined} onClick={event => { event.preventDefault(); goToday(); }}>
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>BM Boleh
      </a>
      <nav aria-label="Learning navigation">
        <button disabled={progressPending} className={screen === "today" ? "current-nav" : ""} aria-current={screen === "today" ? "page" : undefined} onClick={goToday}>Today</button>
        {screen !== "today" && <span className="nav-context">{screen === "puzzle" ? "Puzzle" : screen === "spark" ? "Spark" : screen === "review" ? "Review" : "Feedback"}</span>}
      </nav>
    </header>
    <main className="learner-main" ref={headingContainer}>
      {restoringSpark && <p role="status">Checking for a pending Spark change…</p>}
      {!restoringSpark && screen === "today" && <Today available={available} onStart={() => { setHasFeedback(false); navigate("puzzle"); }} onReview={() => navigate("review")} />}
      {(screen === "puzzle" || screen === "feedback") && (
        DevSituationPuzzle ? <Suspense fallback={<p role="status">Loading puzzle…</p>}>
          <DevSituationPuzzle onFeedback={showFeedback} onResume={resumePuzzle}
            onContinue={() => { setHasFeedback(false); setSparkUnlocked(true); navigate("spark", true); }} onExit={goToday} onPendingChange={setPending} />
        </Suspense> : <section aria-label="Puzzle">
          <h1 tabIndex={-1}>Puzzle unavailable</h1>
          <p role="alert">This puzzle is unavailable. Return to the route to continue.</p>
          <button onClick={goToday}>Return to route</button>
        </section>
      )}
      {screen === "spark" && (DevSparkReading ? <Suspense fallback={<p role="status">Loading Spark…</p>}>
        <DevSparkReading onFinish={goToday} onExit={goToday} onPendingChange={setPending} />
      </Suspense> : <p role="alert">This story is unavailable. Return to today to continue.</p>)}
      {screen === "review" && (DevDueReview ? <Suspense fallback={<p role="status">Loading review…</p>}>
        <DevDueReview onExit={goToday} onPendingChange={setPending} />
      </Suspense> : <p role="alert">Review is unavailable until an accepted content pack is connected.</p>)}
    </main>
  </div>;
}

export function App({ buildId, pack, offlineStatus }: AppProps) {
  if (window.location.pathname === learnPath || window.location.pathname.startsWith(learnPath + "/"))
    return <LearnerJourney />;

  return <main className="smoke-shell">
    <h1>BM Boleh PWA scaffold</h1>
    <p>This neutral page verifies the static app shell and versioned content fixture.</p>
    <dl aria-label="Build information">
      <div><dt>Build ID</dt><dd>{buildId}</dd></div>
      <div><dt>Content pack</dt><dd>{pack.version}</dd></div>
    </dl>
    <p role="status">Neutral smoke route ready.</p>
    {offlineStatus && <p role="status">{offlineStatus}</p>}
    <a href={learnPath}>Open the learning journey</a>
  </main>;
}
