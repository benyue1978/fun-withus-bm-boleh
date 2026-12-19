import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { matchesWordChallenge, type WordChallengeDescriptor } from "../../src/learner/word-challenge-binding";

const read = (name: string) => JSON.parse(readFileSync("artifacts/LANG-FIX-02-BUILD/candidate/" + name, "utf8"));
const bundle = { projection: read("reviewed-projection.json"), manifest: read("evaluator.json") };
const descriptors = read("word-challenges.json") as WordChallengeDescriptor[];

test("challenge descriptors bind kind, pack, ordered targets and forms", () => {
  const root = descriptors.find(d => d.editionId === "l05")!;
  const redup = descriptors.find(d => d.editionId === "l06")!;
  expect(matchesWordChallenge("root-affix", root.editionId, root, bundle)).toBe(true);
  expect(matchesWordChallenge("reduplication", redup.editionId, redup, bundle)).toBe(true);
  expect(matchesWordChallenge("reduplication", root.editionId, root, bundle)).toBe(false);
  expect(matchesWordChallenge("root-affix", root.editionId, redup, bundle)).toBe(false);
  expect(matchesWordChallenge("reduplication", "l07", redup, bundle)).toBe(false);
  expect(matchesWordChallenge("reduplication", redup.editionId, { ...redup,
    pack: { ...redup.pack, checksum: "0".repeat(64) } }, bundle)).toBe(false);
  expect(matchesWordChallenge("reduplication", redup.editionId, { ...redup,
    targets: [...redup.targets].reverse() }, bundle)).toBe(false);
  expect(matchesWordChallenge("reduplication", redup.editionId, { ...redup,
    targets: redup.targets.map((t, i) => i ? t : { ...t, form: "baca" }) }, bundle)).toBe(false);
});
