import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import type { RuntimePack } from "./types";
import { firstStopAvailable, firstStopReleaseAtUtc } from "./learner/route-release";
import { JourneyArchive, JourneyTodayDetails } from "./components/JourneyOverview";
import { loadJourneyOverview, type JourneySource } from "./learner/journey-overview";
import { loadDevPuzzleBundle } from "./learner/dev-projection-cache";
import { resolveWallTime, TIME_ZONE_RULES_VERSION } from "./domain/calendar";
import type { DailyJourney } from "./domain/daily-journey";

const JourneyEditionPlayer = lazy(() => import("./learner/ChallengeRoute")
  .then(module => ({ default: module.ChallengeRoute })));
const JourneyEditionSpark = lazy(() => import("./components/JourneyEditionSpark")
  .then(module => ({ default: module.JourneyEditionSpark })));
const JourneyDueReview = lazy(() => import("./components/JourneyDueReview")
  .then(module => ({ default: module.JourneyDueReview })));
const LearnerPocket = lazy(() => import("./components/LearnerPocket")
  .then(module => ({ default: module.LearnerPocket })));
const LearnerProgressTransfer = lazy(() => import("./components/LearnerProgressTransfer")
  .then(module => ({ default: module.LearnerProgressTransfer })));
const SourceCredits = lazy(() => import("./components/SourceCredits")
  .then(module => ({ default: module.SourceCredits })));
const TopicPractice = lazy(() => import("./components/TopicPractice")
  .then(module => ({ default: module.TopicPractice })));
const developmentSource: JourneySource | null = import.meta.env.DEV ? { loadBundle: loadDevPuzzleBundle } : null;

const DevSituationPuzzle = import.meta.env.DEV
  ? lazy(() => import("./components/DevSituationPuzzle").then(module => ({ default: module.DevSituationPuzzle })))
  : null;
const DevSparkReading = import.meta.env.DEV
  ? lazy(() => import("./components/DevSparkReading").then(module => ({ default: module.DevSparkReading })))
  : null;
const DevDueReview = import.meta.env.DEV
  ? lazy(() => import("./components/DevDueReview").then(module => ({ default: module.DevDueReview })))
  : null;
import { StoryDiscovery, storyTopics } from "./components/StoryDiscovery";
import "./app.css";
import { approvedStudyPlan, markLearningOpened } from "./learner/research-study";
import { ResearchControls } from "./components/ResearchControls";
import { observeResearchInteractions } from "./learner/research-instrumentation";

type AppProps = {
  buildId: string;
  pack: RuntimePack;
  offlineStatus?: string;
  journeySource?: JourneySource;
};

type Screen = "today" | "explore" | "archive" | "pocket" | "progress" | "puzzle" | "feedback" | "spark" | "review" | "practice" | "credits";

const basePath = new URL(import.meta.env.BASE_URL, window.location.origin).pathname;
const learnPath = basePath + "learn";

function screenAtPath(): Screen {
  if (window.location.pathname === learnPath + "/explore") return "explore";
  if (window.location.pathname === learnPath + "/archive") return "archive";
  if (window.location.pathname === learnPath + "/pocket") return "pocket";
  if (window.location.pathname === learnPath + "/progress") return "progress";
  if (window.location.pathname === learnPath + "/puzzle") return "puzzle";
  if (window.location.pathname === learnPath + "/feedback") return "feedback";
  if (window.location.pathname === learnPath + "/spark") return "spark";
  if (window.location.pathname === learnPath + "/review") return "review";
  if (window.location.pathname === learnPath + "/practice") return "practice";
  if (window.location.pathname === learnPath + "/credits") return "credits";
  return "today";
}

function selectedAtPath(): string | null {
  const id = new URLSearchParams(window.location.search).get("edition");
  return id && /^[a-z0-9][a-z0-9._-]*$/.test(id) ? id : null;
}

function targetAtPath(): string | undefined {
  const id = new URLSearchParams(window.location.search).get("target");
  return id && /^[a-z0-9][a-z0-9._-]*$/.test(id) ? id : undefined;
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

function OfflineRecoveryStatus({ message }: { message?: string }) {
  if (!message) return null;
  return <div className="learner-offline-status" role="status" aria-live="polite" aria-atomic="true">
    {message}
  </div>;
}

export function LearnerJourney({ journeySource, offlineStatus }: { journeySource?: JourneySource; offlineStatus?: string } = {}) {
  const [researchControls, setResearchControls] = useState(false);
  useEffect(() => {
    markLearningOpened();
    if (!approvedStudyPlan) return;
    return observeResearchInteractions();
  }, []);
  const source = journeySource ?? developmentSource;
  const loadBundle = source?.loadBundle;
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  const [discoveryProjection, setDiscoveryProjection] = useState<unknown>(null);
  const [now, setNow] = useState(() => Date.now());
  const [requested, setRequested] = useState<Screen>(screenAtPath);
  const [selected, setSelected] = useState<string | null>(selectedAtPath);
  const selectedRef = useRef(selected);
  const targetRef = useRef(targetAtPath());
  selectedRef.current = selected;
  const [journey, setJourney] = useState<DailyJourney | null>(null);
  const [journeyFailed, setJourneyFailed] = useState(false);
  const [journeyRetry, setJourneyRetry] = useState(0);
  const [hasFeedback, setHasFeedback] = useState(false);
  const [sparkUnlocked, setSparkUnlocked] = useState(false);
  const [restoringSpark, setRestoringSpark] = useState(() => screenAtPath() === "spark" && (!!journeySource || firstStopAvailable(Date.now())));
  const [progressPending, setProgressPending] = useState(false);
  const pendingRef = useRef(false);
  const requestedRef = useRef(requested);
  requestedRef.current = requested;
  const headingContainer = useRef<HTMLElement>(null);
  const previousScreen = useRef<Screen | null>(null);
  const available = journey ? journey.stops.some(stop => stop.status !== "upcoming") : !!loadBundle || firstStopAvailable(now);
  const selectedStop = journey?.stops.find(s => s.id === selected);
  const blockedSelection = (!!selected && !!journey && (!selectedStop || selectedStop.status === "upcoming" || selectedStop.status === "unavailable"))
    || (!!journeySource && !selected && ["puzzle", "feedback", "spark"].includes(requested));
  const screen = requested === "explore" || requested === "archive" || requested === "pocket" || requested === "progress" || requested === "practice" || requested === "credits" ? requested
    : !available || blockedSelection ? "today"
    : requested === "spark" && !sparkUnlocked ? "today"
    : requested === "feedback" && !hasFeedback ? "puzzle" : requested;

  const navigate = useCallback((next: Screen, replace = false, editionId?: string | null, targetId?: string) => {
    const id = next === "today" || next === "explore" || next === "archive" || next === "pocket" || next === "progress" || next === "review" || next === "practice" || next === "credits" ? null
      : editionId === undefined ? selectedRef.current : editionId;
    selectedRef.current = id;
    targetRef.current = id ? targetId : undefined;
    setSelected(id);
    const query = id ? "?edition=" + encodeURIComponent(id) + (targetId ? "&target=" + encodeURIComponent(targetId) : "") : "";
    window.history[replace ? "replaceState" : "pushState"]({}, "", screenPath(next) + query);
    setRequested(next);
  }, []);

  useEffect(() => {
    if (!loadBundle || requested === "progress") return;
    let cancelled = false;
    const refresh = () => {
      void loadJourneyOverview(loadBundle).then(result => {
        if (!cancelled) { setJourney(result.journey); setDiscoveryProjection(result.projection); setJourneyFailed(false); }
      }).catch(() => { if (!cancelled) setJourneyFailed(true); });
    };
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { cancelled = true; window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [requested, now, loadBundle, journeyRetry]);

  useEffect(() => {
    if (!restoringSpark) return;
    let cancelled = false;
    const restore = async () => {
      let recoverable = false;
      if (loadBundle && selectedRef.current && (journeySource || selectedRef.current !== "edition-01")) {
        const { journey: restored } = await loadJourneyOverview(loadBundle);
        recoverable = restored.stops.some(s => s.id === selectedRef.current && s.totalSteps > 0 && s.completedSteps === s.totalSteps);
      } else if (import.meta.env.DEV) {
        const { hasRecoverableDevSpark } = await import("./components/DevSparkReading");
        recoverable = await hasRecoverableDevSpark();
        if (!recoverable) {
          const { journey: restored } = await loadJourneyOverview(loadBundle!);
          recoverable = restored.stops.some(s => s.id === "edition-01" && s.totalSteps > 0 && s.completedSteps === s.totalSteps);
        }
      }
      if (!cancelled) { setSparkUnlocked(recoverable); setRestoringSpark(false); }
    };
    void restore().catch(() => { if (!cancelled) setRestoringSpark(false); });
    return () => { cancelled = true; };
  }, [restoringSpark, loadBundle, journeySource]);

  useEffect(() => {
    const onPop = () => {
      if (pendingRef.current) {
        const query = selectedRef.current ? "?edition=" + encodeURIComponent(selectedRef.current)
          + (targetRef.current ? "&target=" + encodeURIComponent(targetRef.current) : "") : "";
        window.history.pushState({}, "", screenPath(requestedRef.current) + query);
        setRequested(requestedRef.current);
        return;
      }
      setNow(Date.now()); setSelected(selectedAtPath()); selectedRef.current = selectedAtPath();
      targetRef.current = targetAtPath(); setRequested(screenAtPath());
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const next = journey?.stops.find(s => s.status === "upcoming");
    const release = next && journey ? resolveWallTime(next.releaseLocalDate, "00:00", journey.timeZone,
      TIME_ZONE_RULES_VERSION).instantUtc : firstStopReleaseAtUtc;
    const untilRelease = Date.parse(release) - Date.now();
    const timer = untilRelease > 0 ? window.setTimeout(refresh, Math.min(untilRelease, 2_147_483_647)) : undefined;
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [now, journey]);

  useEffect(() => {
    if (!(journeySource && !journey) && !restoringSpark && requested !== screen) navigate(screen, true);
    if (previousScreen.current !== null && previousScreen.current !== screen)
      headingContainer.current?.querySelector<HTMLElement>("h1")?.focus();
    previousScreen.current = screen;
  }, [requested, screen, navigate, restoringSpark, journeySource, journey]);

  const setPending = useCallback((pending: boolean) => { pendingRef.current = pending; setProgressPending(pending); }, []);
  const goToday = () => { if (pendingRef.current) return; setHasFeedback(false); setSparkUnlocked(false); navigate("today"); };
  const selectEdition = (id: string) => {
    if (pendingRef.current) return;
    setHasFeedback(false); setSparkUnlocked(false);
    navigate("puzzle", false, !journeySource && id === "edition-01" ? null : id);
  };
  const readStory = (id: string) => {
    if (pendingRef.current) return;
    setHasFeedback(false); setSparkUnlocked(true);
    navigate("spark", false, !journeySource && id === "edition-01" ? null : id);
  };
  const showFeedback = () => { setHasFeedback(true); navigate("feedback", true); };
  const resumePuzzle = () => { setHasFeedback(false); navigate("puzzle", true); };

  if (loadBundle && !journey && (journeySource || requested === "today")
    && requested !== "pocket" && requested !== "progress" && requested !== "credits") return <div className="learner-app"><main className="learner-main">
    <OfflineRecoveryStatus message={offlineStatus} />
    {journeyFailed ? <><h1>Route unavailable</h1><p role="alert">The route could not be loaded. Your local progress is preserved.</p>
      <button onClick={() => { setJourneyFailed(false); setJourneyRetry(n => n + 1); }}>Try again</button>
      <button onClick={() => navigate("pocket")}>Pocket</button></>
      : <p role="status">Loading route…</p>}
  </main></div>;

  return <div className="learner-app">
    <header className="learner-header">
      <a className="wordmark" href={learnPath} aria-disabled={progressPending || undefined} onClick={event => { event.preventDefault(); goToday(); }}>
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>BM Boleh
      </a>
      <nav aria-label="Learning navigation">
        <button disabled={progressPending} className={screen === "today" ? "current-nav" : ""} aria-current={screen === "today" ? "page" : undefined} onClick={goToday}>Today</button>
        <button disabled={progressPending} className={screen === "archive" ? "current-nav" : ""}
          aria-current={screen === "archive" ? "page" : undefined} onClick={() => navigate("archive")}>Archive</button>
        <button disabled={progressPending} className={screen === "explore" ? "current-nav" : ""} aria-current={screen === "explore" ? "page" : undefined} onClick={() => navigate("explore")}>Explore</button>
        <button disabled={progressPending} className={screen === "pocket" ? "current-nav" : ""}
          aria-current={screen === "pocket" ? "page" : undefined} onClick={() => navigate("pocket")}>Pocket</button>
        <button disabled={progressPending} className={screen === "progress" ? "current-nav" : ""}
          aria-current={screen === "progress" ? "page" : undefined} onClick={() => navigate("progress")}>Progress</button>
        {screen !== "today" && screen !== "explore" && screen !== "archive" && screen !== "pocket" && screen !== "progress" && <span className="nav-context">{screen === "puzzle" ? "Puzzle" : screen === "spark" ? "Spark" : screen === "review" ? "Review" : screen === "practice" ? "Practice" : "Feedback"}</span>}
      </nav>
    </header>
    <main className="learner-main" ref={headingContainer}>
      <OfflineRecoveryStatus message={offlineStatus} />
      {approvedStudyPlan && screen === "progress" && (researchControls
        ? <ResearchControls plan={approvedStudyPlan} onContinue={() => setResearchControls(false)} />
        : <button onClick={() => setResearchControls(true)}>Manage optional research</button>)}
      {restoringSpark && <p role="status">Checking for a pending Spark change…</p>}
      {!restoringSpark && screen === "today" && (journeyFailed && !journey ? <section><h1>Route unavailable</h1>
        <p role="alert">The route could not be loaded. Your local progress is preserved.</p>
        <button onClick={() => { setJourneyFailed(false); setJourneyRetry(n => n + 1); }}>Try again</button></section> : journey
        ? <JourneyTodayDetails journey={journey} onSelect={selectEdition} onReadStory={readStory} onReview={() => navigate("review")}
            onArchive={() => navigate("archive")} onPractice={() => navigate("practice")} />
        : loadBundle ? <p role="status">Loading learning path…</p>
        : <Today available={available} onStart={() => { setHasFeedback(false); navigate("puzzle", false, null); }} onReview={() => navigate("review")} />)}
      {screen === "archive" && (journey ? <JourneyArchive journey={journey} topicTitles={source?.storyTopics} onSelect={selectEdition} onReadStory={readStory} onToday={goToday} />
        : journeyFailed || !import.meta.env.DEV ? <section><h1>Archive unavailable</h1>
          <p role="alert">Connect an accepted content pack to view the archive.</p><button onClick={goToday}>Back to today</button></section>
        : <p role="status">Loading archive…</p>)}
      {screen === "explore" && !journey && !journeyFailed && loadBundle ? <p role="status">Loading stories…</p> : screen === "explore" && <StoryDiscovery stories={journey ? storyTopics(discoveryProjection, journey, source?.storyTopics) : []}
        offline={offline} failed={journeyFailed && !journey || !loadBundle}
        onRetry={() => { setJourneyFailed(false); setJourneyRetry(n => n + 1); }}
        onPocket={() => navigate("pocket")} onRead={story => {
          readStory(story.editionId);
          const url = new URL(window.location.href);
          url.searchParams.set("version", story.versionId);
          url.searchParams.set("checksum", story.checksum);
          window.history.replaceState({}, "", url);
        }} />}
      {screen === "explore" && journey && <button onClick={() => navigate("practice")}>Practice by topic</button>}
      {screen === "practice" && (journey && loadBundle ? <Suspense fallback={<p role="status">Loading practice…</p>}>
        <TopicPractice projection={discoveryProjection} journey={journey} titles={source?.storyTopics} loadBundle={loadBundle}
          onExit={goToday} onReview={() => navigate("review")} onPendingChange={setPending} />
      </Suspense> : <section><h1>Practice unavailable</h1><p role="status">Reconnect to load your learning path.</p>
        <button onClick={() => { setJourneyFailed(false); setJourneyRetry(n => n + 1); }}>Try again</button>
        <button onClick={goToday}>Back to today</button></section>)}
      {screen === "pocket" && (loadBundle ? <Suspense fallback={<p role="status">Loading Pocket…</p>}>
        <LearnerPocket loadBundle={loadBundle} onExit={goToday} onPendingChange={setPending}
          onRevisit={(editionId, targetId) => { if (!pendingRef.current) {
            setHasFeedback(false); setSparkUnlocked(true); navigate("spark", false, editionId, targetId);
          } }} />
      </Suspense> : <section><h1>Pocket unavailable</h1><p role="alert">Connect a content pack to view Pocket.</p>
        <button onClick={goToday}>Back to today</button></section>)}
      {screen === "credits" && <Suspense fallback={<p role="status">Loading source credits…</p>}>
        <SourceCredits binding={source?.creditsBinding} onExit={goToday} />
      </Suspense>}
      {screen === "progress" && <Suspense fallback={<p role="status">Loading progress tools…</p>}>
        <LearnerProgressTransfer onExit={goToday} onPendingChange={setPending} />
      </Suspense>}
      {(screen === "puzzle" || screen === "feedback") && (
        selected && loadBundle ? <Suspense fallback={<p role="status">Loading puzzle…</p>}>
          {!journey ? journeyFailed ? <section><h1>Content unavailable</h1><p role="alert">Reconnect to load this stop.</p>
            <button onClick={goToday}>Return to route</button></section> : <p role="status">Checking stop availability…</p> : <JourneyEditionPlayer key={selected} editionId={selected} loadBundle={loadBundle} descriptors={source?.wordChallenges}
            onFeedback={showFeedback} onResume={resumePuzzle} onPendingChange={setPending} onExit={goToday}
            onContinue={() => { setHasFeedback(false); setSparkUnlocked(true); navigate("spark", true); }} />}
        </Suspense> : DevSituationPuzzle ? <Suspense fallback={<p role="status">Loading puzzle…</p>}>
          <DevSituationPuzzle onFeedback={showFeedback} onResume={resumePuzzle}
            onContinue={() => { setHasFeedback(false); setSparkUnlocked(true); navigate("spark", true); }} onExit={goToday} onPendingChange={setPending} />
        </Suspense> : <section aria-label="Puzzle">
          <h1 tabIndex={-1}>Puzzle unavailable</h1>
          <p role="alert">This puzzle is unavailable. Return to the route to continue.</p>
          <button onClick={goToday}>Return to route</button>
        </section>
      )}
      {screen === "spark" && (selected && loadBundle ? <Suspense fallback={<p role="status">Loading Spark…</p>}>
        <JourneyEditionSpark key={selected + (targetAtPath() ?? "")} editionId={selected} targetId={targetAtPath()} expectedVersion={new URLSearchParams(window.location.search).get("version")} expectedChecksum={new URLSearchParams(window.location.search).get("checksum")} loadBundle={loadBundle} onExit={goToday} onPendingChange={setPending} />
      </Suspense> : DevSparkReading ? <Suspense fallback={<p role="status">Loading Spark…</p>}>
        <DevSparkReading onFinish={goToday} onExit={goToday} onPendingChange={setPending} />
      </Suspense> : <p role="alert">This story is unavailable. Return to today to continue.</p>)}
      {screen === "review" && (journeySource ? <Suspense fallback={<p role="status">Loading review…</p>}>
        <JourneyDueReview loadBundle={journeySource.loadBundle} onExit={goToday} onPendingChange={setPending} />
      </Suspense> : DevDueReview ? <Suspense fallback={<p role="status">Loading review…</p>}>
        <DevDueReview onExit={goToday} onPendingChange={setPending} />
      </Suspense> : <p role="alert">Review is unavailable until an accepted content pack is connected.</p>)}
    </main>
    {source?.creditsBinding && <footer className="learner-footer">
      <a href={learnPath + "/credits"} aria-current={screen === "credits" ? "page" : undefined} aria-disabled={progressPending || undefined}
        onClick={event => { event.preventDefault(); if (!pendingRef.current) navigate("credits"); }}>Source credits</a>
    </footer>}
  </div>;
}

export function App({ buildId, pack, offlineStatus, journeySource }: AppProps) {
  const pathname = window.location.pathname;
  if ((journeySource && pathname === basePath) || pathname === learnPath || pathname.startsWith(learnPath + "/"))
    return <LearnerJourney journeySource={journeySource} offlineStatus={offlineStatus} />;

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
