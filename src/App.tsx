import type { RuntimePack } from "./types";
import "./app.css";

type AppProps = {
  buildId: string;
  pack: RuntimePack;
};

export function App({ buildId, pack }: AppProps) {
  return (
    <main className="smoke-shell">
      <h1>BM Boleh PWA scaffold</h1>
      <p>This neutral page verifies the static app shell and versioned content fixture.</p>
      <dl aria-label="Build information">
        <div>
          <dt>Build ID</dt>
          <dd>{buildId}</dd>
        </div>
        <div>
          <dt>Content pack</dt>
          <dd>{pack.version}</dd>
        </div>
      </dl>
      <p role="status">Neutral smoke route ready.</p>
    </main>
  );
}
