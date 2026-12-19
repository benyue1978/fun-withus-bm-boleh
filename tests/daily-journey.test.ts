import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { deriveDailyJourney, type JourneyProgress, type JourneyProjection } from "../src/domain/daily-journey";
import type { PuzzleSession } from "../src/domain/puzzle-progress";

const projection = JSON.parse(readFileSync("artifacts/LANG-FIX-02-BUILD/candidate/reviewed-projection.json", "utf8")) as JourneyProjection;
const empty = (): JourneyProgress => ({ profileId: "local-profile", attempts: [], sessions: [], opens: [], dueCount: 0 });
const at = (instant: string, progress = empty(), observed = instant) => deriveDailyJourney(projection, progress, instant, observed);
const version = projection.contentVersionRef;
function completedProgress(ordinals: number[], opened = ordinals): JourneyProgress {
  const sessions: PuzzleSession[] = [], attempts: JourneyProgress["attempts"][number][] = [], opens: JourneyProgress["opens"][number][] = [];
  for (const ordinal of ordinals) {
    const edition = projection.editions[ordinal - 1], puzzle = projection.puzzles.find(p => p.id === edition.puzzleInstanceId)!;
    sessions.push({ profileId: "local-profile", state: { ref: { puzzle: { id: puzzle.id },
      pack: { contentVersionId: version.id, checksum: version.checksum } } } } as unknown as PuzzleSession);
    for (const step of puzzle.steps) attempts.push({ id: "attempt-" + step.id, profileId: "local-profile",
      stepId: step.id, contentVersionId: version.id, outcome: "correct", answeredAt: "2027-02-01T00:00:00Z",
      answerVariantId: "answer", snapshot: { prompt: "", options: [], feedback: "" } });
  }
  for (const ordinal of opened) {
    const edition = projection.editions[ordinal - 1];
    opens.push({ id: "open-" + ordinal, profileId: "local-profile", editionId: edition.id, sparkId: edition.sparkId,
      contentVersionId: version.id, packChecksum: version.checksum, openedAtUtc: "2027-02-01T00:00:00Z" });
  }
  return { profileId: "local-profile", attempts, sessions, opens, dueCount: 3 };
}

describe("daily journey", () => {
  it("starts personal learning at lesson one regardless of calendar date", () => {
    const instant = "2026-12-17T00:00:00Z";
    const journey = deriveDailyJourney(projection, empty(), instant, instant, "personal");
    expect(journey.current?.ordinal).toBe(1);
    expect(journey.stops.every(stop => stop.status === "not-started")).toBe(true);
    expect(journey.catchUp).toBeNull();
  });
  it("advances immediately after completion and preserves imported progress across clock changes", () => {
    const progress = completedProgress([1, 2, 4]);
    const journey = deriveDailyJourney(projection, progress, "2026-12-17T00:00:00Z", "2027-03-01T00:00:00Z", "personal");
    expect(journey.current?.ordinal).toBe(3);
    expect(journey.stops[3].status).toBe("complete");
    expect(journey.clockMovedBackward).toBe(true);
    const complete = deriveDailyJourney(projection, completedProgress(Array.from({ length: 60 }, (_, i) => i + 1)),
      "2026-12-17T00:00:00Z", "2026-12-17T00:00:00Z", "personal");
    expect(complete.packComplete).toBe(true);
    expect(complete.current).toBeNull();
  });
  it("preserves unbound legacy attempts without crediting unverified content", () => {
    const progress = completedProgress([1], []);
    progress.sessions = [];
    const instant = "2026-12-17T00:00:00Z";
    const journey = deriveDailyJourney(projection, progress, instant, instant, "personal");
    expect(journey.current?.status).toBe("revised");
    expect(journey.current?.completedSteps).toBe(0);
    expect(progress.attempts).toHaveLength(8);
  });
  it("offers the story after eight verified steps even when an older export lacks the open", () => {
    const progress = completedProgress([1], []);
    const instant = "2026-12-17T00:00:00Z";
    const journey = deriveDailyJourney(projection, progress, instant, instant, "personal");
    expect(journey.current?.completedSteps).toBe(8);
    expect(journey.current?.status).toBe("in-progress");
  });
  it("uses inclusive pack-zone midnight, independent of the device zone", () => {
    expect(at("2027-01-31T15:59:59.999Z").current).toBeNull();
    expect(at("2027-01-31T16:00:00Z").current?.ordinal).toBe(1);
    expect(at("2027-02-01T15:59:59Z").current?.ordinal).toBe(1);
    expect(at("2027-02-01T16:00:00Z").current?.ordinal).toBe(2);
  });
  it("preserves the high-water mark on rollback and selects the oldest incomplete stop", () => {
    const progress = completedProgress([1, 3]);
    const journey = at("2027-02-01T00:00:00Z", progress, "2027-02-08T00:00:00Z");
    expect(journey.current?.ordinal).toBe(8);
    expect(journey.catchUp?.ordinal).toBe(2);
    expect(journey.dueCount).toBe(3);
  });
  it("requires distinct correct steps and the matching version's story open", () => {
    const progress = completedProgress([1], []);
    expect(at("2027-02-01T00:00:00Z", progress).current?.status).toBe("in-progress");
    const duplicate = { ...progress, attempts: [...progress.attempts.slice(0, 7), progress.attempts[0]] };
    expect(at("2027-02-01T00:00:00Z", duplicate).current?.completedSteps).toBe(7);
    const other = completedProgress([1]); other.opens[0].packChecksum = "0".repeat(64);
    expect(at("2027-02-01T00:00:00Z", other).current?.status).toBe("in-progress");
  });
  it("keeps Day 60 current until every edition is complete", () => {
    const all = Array.from({ length: 60 }, (_, i) => i + 1);
    const partial = completedProgress(all.filter(i => i !== 7));
    const end = at("2027-04-02T00:00:00Z", partial);
    expect(end.current?.ordinal).toBe(60); expect(end.catchUp?.ordinal).toBe(7); expect(end.packComplete).toBe(false);
    const done = at("2027-04-02T00:00:00Z", completedProgress(all));
    expect(done.packComplete).toBe(true); expect(done.catchUp).toBeNull();
  });
  it("preserves old-version progress and rejects missing content", () => {
    const progress = completedProgress([1]);
    progress.sessions[0].state.ref.pack.checksum = "0".repeat(64);
    expect(at("2027-02-01T00:00:00Z", progress).current?.status).toBe("unavailable");
    progress.sessions[0].state.ref.pack.contentVersionId = "older-version";
    expect(at("2027-02-01T00:00:00Z", progress).current?.status).toBe("revised");
    const broken = { ...projection, puzzles: projection.puzzles.slice(1) };
    expect(deriveDailyJourney(broken, empty(), "2027-02-01T00:00:00Z", "2027-02-01T00:00:00Z").current?.status).toBe("unavailable");
    expect(() => at("not-a-clock")).toThrow();
  });
});

it("preserves edition type and arc metadata for archive grouping", () => {
  const typed: JourneyProjection = { ...projection, editions: projection.editions.map((edition, index) =>
    index === 0 ? { ...edition, arcId: null, editionType: "synthesis" } : edition) };
  const instant = "2026-12-17T00:00:00Z";
  const journey = deriveDailyJourney(typed, empty(), instant, instant, "personal");
  expect(journey.stops[0]).toMatchObject({ arcId: null, editionType: "synthesis" });
});
