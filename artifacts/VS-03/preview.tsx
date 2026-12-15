import { createRoot } from "react-dom/client";
import { useState } from "react";
import { SparkReading } from "../../src/components/SparkReading";
import { IndexedDBProgressRepository } from "../../src/adapters/indexeddb-progress";
import { sparkFixture } from "../../tests/fixtures/spark-reading";
import "../../src/app.css";

function Preview() {
  const [repository] = useState(() => new IndexedDBProgressRepository({ databaseName: "vs03-preview" }));
  const [exit, setExit] = useState(false);
  return <div className="learner-app"><header className="learner-header"><span className="wordmark">
    <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>BM Boleh</span></header>
    <main className="learner-main">{exit ? <h1>Today</h1> : <SparkReading projection={sparkFixture}
      editionId="edition-01" targetId="target-01" profileId="preview" repository={repository}
      createId={() => crypto.randomUUID()} nowUtc={() => new Date().toISOString()}
      onFinish={() => setExit(true)} onExit={() => setExit(true)} />}</main></div>;
}
createRoot(document.getElementById("preview")!).render(<Preview />);
