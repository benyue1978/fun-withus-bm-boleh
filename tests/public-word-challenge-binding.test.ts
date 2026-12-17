// @vitest-environment node
import { expect, it } from "vitest";
import { createPublicSchemaFixture } from "../scripts/build-public-schema-fixture.mjs";
import { bindWordChallenges } from "../scripts/word-challenge-descriptors.mjs";

it("projects only routing fields and rejects stale or duplicate public descriptors", () => {
  const { learnerProjection: projection } = createPublicSchemaFixture();
  const puzzles = projection.puzzles.filter(p => ["edition-02", "edition-06"].includes(p.editionId));
  const descriptors = puzzles.map((p, i) => {
    for (const step of p.steps) projection.targets.find(t => t.id === step.targetId)!.forms = [step.interaction.forms[0].text];
    return { kind: i ? "reduplication" : "root-affix", pack: { schemaVersion: projection.schemaVersion,
      packId: projection.packId, packVersion: projection.packVersion, checksum: projection.contentVersionRef.checksum,
      editorialNote: "private" }, editionId: p.editionId, puzzleId: p.id, editorialNote: "private",
      targets: p.steps.map(s => ({ stepId: s.id, targetId: s.targetId, form: s.interaction.forms[0].text, note: "private" })) };
  });
  const bound = bindWordChallenges(descriptors, projection);
  expect(bound.map(d => d.kind)).toEqual(["root-affix", "reduplication"]);
  expect(JSON.stringify(bound)).not.toContain("private");
  expect(() => bindWordChallenges([descriptors[0], descriptors[0]], projection)).toThrow();
  expect(() => bindWordChallenges([{ ...descriptors[0], pack: { ...descriptors[0].pack, checksum: "stale" } }], projection)).toThrow();
  expect(() => bindWordChallenges([{ ...descriptors[0], targets: [...descriptors[0].targets].reverse() }], projection)).toThrow();
});
