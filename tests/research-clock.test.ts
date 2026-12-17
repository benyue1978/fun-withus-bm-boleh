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
