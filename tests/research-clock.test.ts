import { expect, it } from "vitest";
import { LocalResearch, researchClock } from "../src/adapters/local-research";
import { localDateTimeAt, TIME_ZONE_RULES_VERSION } from "../src/domain/calendar";

it("uses the saved profile timezone and preserves the observed high-water", () => {
  const clock = researchClock("2027-02-08T17:00:00.000Z", "2027-02-08T18:00:00.000Z",
    undefined, { reviewTimezone: "Asia/Kuala_Lumpur", lastObservedNowUtc: "2027-02-08T18:30:00.000Z" });
  expect(clock.at).toBe("2027-02-08T18:30:00.000Z");
  expect(clock.timezone).toBe("Asia/Kuala_Lumpur");
  expect(localDateTimeAt(clock.at, clock.timezone, TIME_ZONE_RULES_VERSION).localDate).toBe("2027-02-09");
});

it("compares equivalent UTC formats as instants before normalizing", () => {
  expect(researchClock("2026-12-17T10:00:00.500Z", "2026-12-17T10:00:00Z").at)
    .toBe("2026-12-17T10:00:00.500Z");
  expect(researchClock("2026-12-17T10:00:00Z", "2026-12-17T10:00:00.500Z").at)
    .toBe("2026-12-17T10:00:00.500Z");
});

it("updates the interaction high-water across equivalent UTC formats", () => {
  const state = { sessionId: "existing", lastInteraction: "2026-12-17T10:00:00Z" };
  new LocalResearch()["interact"](state as never, "2026-12-17T10:00:00.500Z");
  expect(state.lastInteraction).toBe("2026-12-17T10:00:00.500Z");
});

import { collectionEnd } from "../src/adapters/local-research";

it("ends at local midnight after day 14 or separately consented day 30", () => {
  const at = "2027-02-08T17:00:00.000Z"; // February 9 in Kuala Lumpur
  const deadline = "2027-12-01T00:00:00.000Z";
  expect(collectionEnd(at, "Asia/Kuala_Lumpur", false, deadline)).toBe("2027-02-22T16:00:00.000Z");
  expect(collectionEnd(at, "Asia/Kuala_Lumpur", true, deadline)).toBe("2027-03-10T16:00:00.000Z");
  expect(collectionEnd(at, "Asia/Kuala_Lumpur", true, "2027-02-10T00:00:00Z")).toBe("2027-02-10T00:00:00.000Z");
});

it("uses calendar days through daylight-saving changes", () => {
  expect(collectionEnd("2027-03-01T17:00:00.000Z", "America/New_York", false, "2028-01-01T00:00:00Z"))
    .toBe("2027-03-15T04:00:00.000Z");
});

import { activationCollectionEnd } from "../src/adapters/local-research";
it("ends v2 after the entire activation day plus 30 in the consent timezone", () => {
  expect(activationCollectionEnd("2027-03-01T17:00:00.000Z", "Asia/Kuala_Lumpur", "2028-01-01T00:00:00Z"))
    .toBe("2027-04-01T16:00:00.000Z");
  expect(activationCollectionEnd("2027-03-01T17:00:00.000Z", "America/New_York", "2027-03-20T00:00:00Z"))
    .toBe("2027-03-20T00:00:00.000Z");
  expect(activationCollectionEnd("2027-03-01T17:00:00.000Z", "America/New_York", "2028-01-01T00:00:00Z"))
    .toBe("2027-04-01T04:00:00.000Z");
});
