import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";
import type { RuntimePack } from "../src/types";

const pack: RuntimePack = {
  id: "smoke-pack",
  version: "smoke-pack-1",
  displayName: "Versioned smoke fixture",
};

describe("neutral PWA smoke shell", () => {
  it("shows the app, exact build id, and versioned pack identifier", () => {
    render(<App buildId="local-test-build" pack={pack} />);

    expect(screen.getByRole("heading", { name: "BM Boleh PWA scaffold" })).toBeInTheDocument();
    expect(screen.getByText("local-test-build")).toBeInTheDocument();
    expect(screen.getByText("smoke-pack-1")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Neutral smoke route");
  });

  it("does not expose editorial or release workflow labels", () => {
    render(<App buildId="local-test-build" pack={pack} />);

    expect(document.body.textContent).not.toMatch(
      /\b(?:draft|agent-review-pending|agent-reviewed|release-eligible|released)\b/i,
    );
  });
});
