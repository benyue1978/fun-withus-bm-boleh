import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { normalizeStorySearch, storyTopics } from "../src/components/StoryDiscovery";
import type { DailyJourney } from "../src/domain/daily-journey";

it("indexes all 60 candidate stories and their linked learner labels", () => {
  const p = JSON.parse(readFileSync("artifacts/PACK-04/candidate/learnerProjection.json", "utf8"));
  const journey = { stops: p.editions.map((e: { id: string }) => ({ id: e.id, status: "complete" })) } as DailyJourney;
  const stories = storyTopics(p, journey);
  expect(stories).toHaveLength(60);
  for (const story of stories) {
    const spark = p.sparks.find((s: { editionId: string }) => s.editionId === story.editionId);
    const ref = p.highlightRefs.find((r: { id: string }) => r.id === spark.highlightRefIds[0]);
    const target = p.targets.find((t: { id: string }) => t.id === ref.targetId);
    const index = normalizeStorySearch(story.searchText ?? "");
    expect(index).toContain(normalizeStorySearch(spark.body));
    expect(index).toContain(normalizeStorySearch(target.forms[0]));
    expect(index).toContain(normalizeStorySearch(target.glosses[0].text));
    expect(story.versionId).toBe(p.contentVersionRef.id);
  }
  journey.stops[0].status = "not-started";
  expect(storyTopics(p, journey)).toHaveLength(59);
});
