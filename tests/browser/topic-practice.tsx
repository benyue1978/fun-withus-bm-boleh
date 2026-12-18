import { createRoot } from "react-dom/client";
import { TopicPractice } from "../../src/components/TopicPractice";
import type { DailyJourney } from "../../src/domain/daily-journey";
import "../../src/app.css";

const projection = {
  contentVersionRef: { id: "test-v1", checksum: "test-checksum" },
  editions: [{ id: "edition-01", arcId: "food", puzzleInstanceId: "p1", sparkId: "s1" }],
  puzzles: [{ id: "p1", editionId: "edition-01", steps: [
    { id: "step1", sequence: 1, targetId: "t1" }, { id: "step2", sequence: 2, targetId: "t2" }] }],
  sparks: [{ id: "s1", editionId: "edition-01", title: "Di pasar pagi" }],
  reviewPrompts: [
    { id: "r1", targetId: "t1", introducedByEditionId: "edition-01", transferContext: "Order water.", answerModel: "Air, sila." },
    { id: "r2", targetId: "t1", introducedByEditionId: "edition-01", transferContext: "Order tea at the stall.", answerModel: "Teh, sila." },
    { id: "r3", targetId: "t2", introducedByEditionId: "edition-01", transferContext: "Ask the price.", answerModel: "Berapa?" },
    { id: "r4", targetId: "t2", introducedByEditionId: "edition-01", transferContext: "Ask how much the tea costs.", answerModel: "Berapa harga teh?" }
  ]
};
const journey = { localDate: "1970-01-01", stops: [{ id: "edition-01", status: "complete" }] } as unknown as DailyJourney;
createRoot(document.getElementById("root")!).render(<div className="learner-app"><header className="learner-header"><span className="wordmark"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>BM Boleh</span></header><main className="learner-main">
  <TopicPractice projection={projection} journey={journey} titles={{ food: "Food and markets" }}
    loadBundle={async () => ({ projection, manifest: {} })} onExit={() => {}} onReview={() => {}} recordPracticeError={async () => {}} />
</main></div>);
