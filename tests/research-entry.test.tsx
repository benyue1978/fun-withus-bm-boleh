import { render, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { JourneyEditionPlayer } from "../src/components/JourneyEditionPlayer";
import * as instrumentation from "../src/learner/research-instrumentation";

vi.mock("../src/learner/research-instrumentation", () => ({ researchFact: vi.fn() }));
const state = vi.hoisted(() => ({ resumed: false }));
vi.mock("../src/learner/puzzle-session", () => ({
  puzzleProfileId: "local-profile",
  PuzzleSessionStore: class {
    async load() { return { session: state.resumed ? { state: { ref: { stepId: "step-2" }, phase: "step-ready" } } : null, previousVersion: false }; }
    hasPending() { return false; }
  },
}));
vi.mock("../src/domain/runtime-puzzle-attempt", () => ({
  openAttemptContext: () => ({ ref: {} }), resumeAttempt: () => ({ kind: "resumed" }),
  initialAttempt: () => ({}),
}));
vi.mock("../src/components/RuntimeSituationPuzzle", () => ({ SituationPuzzle: () => <p>Ready</p> }));
vi.mock("../src/components/RuntimeWordFormMeaning", () => ({ WordFormMeaning: () => null }));
vi.mock("../src/components/RuntimeSentenceOrderingPuzzle", () => ({ SentenceOrderingPuzzle: () => null }));
vi.mock("../src/components/RuntimeContextExpressionPuzzle", () => ({ ContextExpressionPuzzle: () => null }));

const props = { editionId: "edition-01", onFeedback: vi.fn(), onResume: vi.fn(),
  onContinue: vi.fn(), onExit: vi.fn(), onPendingChange: vi.fn() };

it("records direct entry after a valid bundle loads and never for a failed load", async () => {
  const failed = render(<JourneyEditionPlayer {...props} loadBundle={async () => { throw new Error("Unavailable"); }} />);
  await waitFor(() => expect(failed.getByText("Content unavailable")).toBeInTheDocument());
  expect(instrumentation.researchFact).not.toHaveBeenCalled();
  failed.unmount();
  const bundle = { manifest: {}, projection: { schemaVersion: "1.3.0",
    editions: [{ id: "edition-01", puzzleInstanceId: "puzzle-1" }],
    puzzles: [{ id: "puzzle-1", editionId: "edition-01", templateRef: { id: "situation-register.v1" },
      steps: Array.from({ length: 8 }, (_, i) => ({ id: "step-" + i })) }],
  } };
  const direct = render(<JourneyEditionPlayer {...props} loadBundle={async () => bundle} />);
  await waitFor(() => expect(instrumentation.researchFact).toHaveBeenCalledExactlyOnceWith({
    type: "edition-start", editionId: "edition-01",
  }));
  direct.unmount();
  vi.mocked(instrumentation.researchFact).mockClear();
  state.resumed = true;
  const resumed = render(<JourneyEditionPlayer {...props} loadBundle={async () => bundle} />);
  await waitFor(() => expect(instrumentation.researchFact).toHaveBeenCalledExactlyOnceWith({
    type: "edition-start", editionId: "edition-01",
  }));
  resumed.unmount();
  state.resumed = false;
});
