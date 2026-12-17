import { expect, test } from "@playwright/test";
import { matchesWordChallenge } from "../../src/learner/word-challenge-binding";
import { rootAffixDescriptor, reduplicationDescriptor } from "./fixtures/word-challenge-descriptors";
import { createRootAffixData } from "./fixtures/root-affix-data.mjs";
import { createReduplicationData } from "./fixtures/reduplication-data.mjs";

test("challenge descriptors bind kind, pack, ordered targets and forms", () => {
  const root = createRootAffixData();
  const redup = createReduplicationData();
  const edition = "edition-02";
  expect(matchesWordChallenge("root-affix", edition, rootAffixDescriptor, root)).toBe(true);
  expect(matchesWordChallenge("reduplication", edition, reduplicationDescriptor, redup)).toBe(true);
  expect(matchesWordChallenge("reduplication", edition, rootAffixDescriptor, root)).toBe(false);
  expect(matchesWordChallenge("reduplication", edition, reduplicationDescriptor, root)).toBe(false);
  expect(matchesWordChallenge("root-affix", edition, rootAffixDescriptor, redup)).toBe(false);
  expect(matchesWordChallenge("reduplication", "edition-03", reduplicationDescriptor, redup)).toBe(false);
  expect(matchesWordChallenge("reduplication", edition, { ...reduplicationDescriptor,
    pack: { ...reduplicationDescriptor.pack, checksum: "0".repeat(64) } }, redup)).toBe(false);
  expect(matchesWordChallenge("reduplication", edition, { ...reduplicationDescriptor,
    targets: [...reduplicationDescriptor.targets].reverse() }, redup)).toBe(false);
  expect(matchesWordChallenge("reduplication", edition, { ...reduplicationDescriptor,
    targets: reduplicationDescriptor.targets.map((t, i) => i ? t : { ...t, form: "baca" }) }, redup)).toBe(false);
});
