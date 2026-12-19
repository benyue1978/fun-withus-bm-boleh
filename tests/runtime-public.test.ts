import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
function createPublicSchemaFixture() {
  return JSON.parse(execFileSync(process.execPath, ["--input-type=module", "-e",
    "import {createPublicSchemaFixture} from './scripts/build-public-schema-fixture.mjs'; console.log(JSON.stringify(createPublicSchemaFixture()))"], { maxBuffer: 64 * 1024 * 1024, encoding: "utf8" }));
}
import { bindEvaluationManifest, evaluateResponse } from "../src/domain/runtime-evaluation";
import { initialAttempt, openAttemptContext } from "../src/domain/runtime-puzzle-attempt";
import { puzzleSessionId } from "../src/domain/puzzle-progress";
import { validateProgressFile } from "../src/domain/progress-transfer";
import { editionOpenId } from "../src/domain/edition-progress";
import { deriveDailyJourney } from "../src/domain/daily-journey";

describe("public runtime bindings", () => {
  it("binds all 60 synthetic lessons and rejects mismatched versions and counts", () => {
    const { learnerProjection: projection, evaluationManifest: manifest } = createPublicSchemaFixture();
    const bound = bindEvaluationManifest(manifest, projection);
    expect(bound?.puzzles).toHaveLength(60);
    for (const puzzle of [projection.puzzles[0], projection.puzzles[59]]) {
      for (const step of [puzzle.steps[0], puzzle.steps.at(-1)]) expect(openAttemptContext(manifest, projection, puzzle.id, step.id)).not.toBeNull();
    }
    const journey = deriveDailyJourney(projection, { profileId: "local-profile", attempts: [], sessions: [], opens: [], dueCount: 0 },
      "2027-12-01T00:00:00Z", "2027-12-01T00:00:00Z", "personal");
    expect(journey.stops).toHaveLength(60);
    expect(journey.stops.every((s: { totalSteps: number; status: string }) => s.totalSteps === 8 && s.status === "not-started")).toBe(true);
    const puzzle = projection.puzzles[0];
    const context = openAttemptContext(manifest, projection, puzzle.id, puzzle.steps[0].id)!;
    const session = { id: puzzleSessionId("local-profile", context.ref), profileId: "local-profile",
      revision: 1, scheduleAnchorUtc: null, state: initialAttempt(context) };
    const instant = "2027-12-01T00:00:00Z";
    const file = { format: "bm-boleh-progress-export", formatVersion: "1.6.0", exportedAt: instant,
      profile: { id: "local-profile", reviewTimezone: "Asia/Kuala_Lumpur", createdAt: instant, lastObservedNowUtc: instant },
      attempts: [], savedTargets: [], reviewRecords: [], puzzleSessions: [session], editionOpens: [] };
    expect(validateProgressFile(JSON.stringify(file)).puzzleSessions?.[0]).toEqual(session);
    expect(() => validateProgressFile({ ...file, formatVersion: "1.4.0" })).toThrow();
    const edition = projection.editions.find((e: { puzzleInstanceId: string }) => e.puzzleInstanceId === puzzle.id);
    const instantOpen = { id: editionOpenId("local-profile", context.ref.pack.contentVersionId, context.ref.pack.checksum, edition.id, edition.sparkId),
      profileId: "local-profile", editionId: edition.id, sparkId: edition.sparkId,
      contentVersionId: context.ref.pack.contentVersionId, packChecksum: context.ref.pack.checksum, openedAtUtc: instant };
    const attempts = puzzle.steps.map((step: { id: string }, n: number) => ({ id: "attempt-" + n, profileId: "local-profile",
      contentVersionId: context.ref.pack.contentVersionId, stepId: step.id, outcome: "correct" as const,
      answerVariantId: "synthetic", answeredAt: instant, snapshot: { prompt: "", options: [], feedback: "" } }));
    const complete = deriveDailyJourney(projection, { profileId: "local-profile", attempts, sessions: [session],
      opens: [instantOpen], dueCount: 0 }, instant, instant, "personal");
    expect(complete.stops.find(s => s.puzzleId === puzzle.id)?.status).toBe("complete");
    const locked = deriveDailyJourney(projection, { profileId: "local-profile", attempts, sessions: [session],
      opens: [], dueCount: 0 }, instant, instant, "personal");
    expect(locked.stops.find(s => s.puzzleId === puzzle.id)?.status).toBe("in-progress");
    expect(evaluateResponse(bound, {})).toEqual({ outcome: "unmatched" });
    expect(bindEvaluationManifest({ ...manifest, manifestVersion: "1.2.0" }, projection)).toBeNull();
    const broken = structuredClone(projection);
    broken.puzzles[0].steps.pop();
    expect(bindEvaluationManifest(manifest, broken)).toBeNull();
  });
});
