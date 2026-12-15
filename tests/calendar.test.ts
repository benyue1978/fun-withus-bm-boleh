import { describe, expect, it } from "vitest";
import { addLocalDays, localDateTimeAt, resolveWallTime, TIME_ZONE_RULES_VERSION as rules } from "../src/domain/calendar";

const my = "Asia/Kuala_Lumpur";
const ny = "America/New_York";

describe("review-v1 calendar primitives", () => {
  it("reads the pack-local midnight and profile slots at inclusive boundaries", () => {
    expect(localDateTimeAt("2026-01-02T15:59:59Z", my, rules)).toEqual({
      localDate: "2026-01-02", localTime: "23:59:59.000", offsetMinutesEast: 480,
      timeZone: my, rulesVersion: rules,
    });
    expect(localDateTimeAt("2026-01-02T16:00:00Z", my, rules)).toEqual({
      localDate: "2026-01-03", localTime: "00:00:00.000", offsetMinutesEast: 480,
      timeZone: my, rulesVersion: rules,
    });
    expect(localDateTimeAt("2026-01-03T20:59:59Z", my, rules).localTime).toBe("04:59:59.000");
    expect(localDateTimeAt("2026-01-03T21:00:00Z", my, rules).localTime).toBe("05:00:00.000");
    expect(localDateTimeAt("2026-01-04T12:00:00Z", my, rules).localTime).toBe("20:00:00.000");
    expect(resolveWallTime("2026-01-04", "05:00", my, rules).instantUtc).toBe("2026-01-03T21:00:00.000Z");
    expect(resolveWallTime("2026-01-04", "20:00", my, rules).instantUtc).toBe("2026-01-04T12:00:00.000Z");
  });

  it("adds calendar dates across leap days and DST rather than elapsed hours", () => {
    expect(addLocalDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addLocalDays("2028-03-01", -1)).toBe("2028-02-29");
    expect(addLocalDays("2025-03-08", 1)).toBe("2025-03-09");
    const before = resolveWallTime("2025-03-08", "05:00", ny, rules);
    const after = resolveWallTime("2025-03-09", "05:00", ny, rules);
    expect(before.instantUtc).toBe("2025-03-08T10:00:00.000Z");
    expect(after.instantUtc).toBe("2025-03-09T09:00:00.000Z");
    expect(Date.parse(after.instantUtc) - Date.parse(before.instantUtc)).toBe(23 * 3_600_000);
  });

  it("resolves gaps to the first valid instant and folds to the earlier instant", () => {
    expect(resolveWallTime("2025-03-09", "02:30", ny, rules)).toMatchObject({
      requestedLocalTime: "02:30:00.000", localTime: "03:00:00.000",
      instantUtc: "2025-03-09T07:00:00.000Z", offsetMinutesEast: -240, resolution: "gap-forward",
    });
    expect(resolveWallTime("2025-11-02", "01:30", ny, rules)).toMatchObject({
      localTime: "01:30:00.000", instantUtc: "2025-11-02T05:30:00.000Z",
      offsetMinutesEast: -240, resolution: "fold-earlier",
    });
    expect(localDateTimeAt("2025-11-02T06:30:00Z", ny, rules)).toMatchObject({
      localTime: "01:30:00.000", offsetMinutesEast: -300,
    });
    expect(resolveWallTime("2025-11-02", "05:00", ny, rules)).toMatchObject({
      instantUtc: "2025-11-02T10:00:00.000Z", resolution: "exact",
    });
  });

  it("rejects invalid dates, instants, zones, versions and skipped dates", () => {
    expect(() => addLocalDays("2026-02-30", 1)).toThrow("invalid-local-date");
    expect(() => addLocalDays("2026-01-01", 0.5)).toThrow("invalid-day-count");
    expect(() => localDateTimeAt("2026-02-30T00:00:00Z", my, rules)).toThrow("invalid-utc-instant");
    expect(() => localDateTimeAt("2026-01-01T00:00:00+08:00", my, rules)).toThrow("invalid-utc-instant");
    expect(() => resolveWallTime("2026-01-01", "24:00", my, rules)).toThrow("invalid-local-time");
    expect(() => resolveWallTime("2026-01-01", "05:00", "invalid/zone", rules)).toThrow("unknown-time-zone");
    expect(() => resolveWallTime("2026-01-01", "05:00", my, "iana-older")).toThrow("unsupported-time-zone-rules-version");
    expect(() => resolveWallTime("2011-12-30", "05:00", "Pacific/Apia", rules)).toThrow("nonexistent-local-date");
    expect(() => addLocalDays("2399-12-31", 1)).toThrow("date-outside-supported-range");
  });

  it("round trips supported local dates across UTC year boundaries", () => {
    const first = resolveWallTime("1900-01-01", "00:00", "Asia/Tokyo", rules);
    expect(first.instantUtc).toBe("1899-12-31T15:00:00.000Z");
    expect(localDateTimeAt(first.instantUtc, first.timeZone, rules)).toMatchObject({
      localDate: "1900-01-01", localTime: "00:00:00.000",
    });
    const last = resolveWallTime("2399-12-31", "23:59", ny, rules);
    expect(last.instantUtc).toBe("2400-01-01T04:59:00.000Z");
    expect(localDateTimeAt(last.instantUtc, ny, rules)).toMatchObject({
      localDate: "2399-12-31", localTime: "23:59:00.000",
    });
    expect(() => localDateTimeAt("1899-01-01T00:00:00Z", "UTC", rules)).toThrow("date-outside-supported-range");
  });
});
