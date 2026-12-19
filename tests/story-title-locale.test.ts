import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { storyTitleLocale } from "../src/domain/content-locale";
import { storyTopics } from "../src/components/StoryDiscovery";
import type { DailyJourney } from "../src/domain/daily-journey";

const projection = JSON.parse(readFileSync("artifacts/LANG-FIX-04-BUILD/candidate/projection.json", "utf8"));

describe("story title language", () => {
  it("uses the curriculum title language for each actual candidate edition", () => {
    const journey = { stops: projection.editions.map((edition: { id: string }) => ({ id: edition.id, status: "complete" })) } as DailyJourney;
    const stories = storyTopics(projection, journey);
    expect(stories).toHaveLength(projection.editions.length);
    for (const edition of projection.editions) {
      const story = stories.find(s => s.editionId === edition.id)!;
      expect(story.locale, edition.id).toBe(edition.editionType === "synthesis" ? "en-MY" : "ms-MY");
    }
  });
  it("leaves unknown or malformed metadata unlabelled", () => {
    expect(storyTitleLocale("other", "l01")).toBeUndefined();
    expect(storyTitleLocale(projection.contentVersionRef.checksum, "__proto__")).toBeUndefined();
  });
});
