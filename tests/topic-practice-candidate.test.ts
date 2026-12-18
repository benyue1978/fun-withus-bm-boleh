import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { DailyJourney } from "../src/domain/daily-journey";
import { topicPracticeLessons } from "../src/domain/topic-practice";

it("rotates every real candidate lesson through its authored contexts", () => {
  const projection = JSON.parse(readFileSync("artifacts/PACK-04/candidate/learnerProjection.json", "utf8"));
  const journey = { stops: projection.editions.map((e: { id: string }) => ({ id: e.id, status: "complete" })) } as DailyJourney;
  const first = topicPracticeLessons(projection, journey, {}, { localDate: "2026-12-18", replay: 0 });
  const replay = topicPracticeLessons(projection, journey, {}, { localDate: "2026-12-18", replay: 1 });
  const nextDay = topicPracticeLessons(projection, journey, {}, { localDate: "2026-12-19", replay: 0 });
  expect(first).toHaveLength(60);
  expect(replay).toEqual(nextDay);
  first.forEach((lesson, i) => {
    lesson.prompts.forEach((prompt, j) => {
      const alternate = replay[i].prompts[j];
      expect(alternate.id).not.toBe(prompt.id);
      expect(alternate.context).not.toBe(prompt.context);
      expect(projection.reviewPrompts.some((r: { id: string; targetId: string; introducedByEditionId: string }) =>
        r.id === alternate.id && r.targetId === prompt.targetId && (r.introducedByEditionId === lesson.editionId
          || projection.editions.some((e: { id: string; editionType: string; puzzleInstanceId: string }) =>
            e.id === r.introducedByEditionId && e.editionType === "daily" && projection.puzzles.some((q: { id: string; steps: { targetId: string }[] }) =>
              q.id === e.puzzleInstanceId && q.steps.some(s => s.targetId === prompt.targetId)))))).toBe(true);
    });
  });
});
