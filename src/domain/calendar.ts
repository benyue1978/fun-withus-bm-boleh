import moment from "moment-timezone";

/** The full IANA dataset bundled by the exact locked moment-timezone version. */
export const TIME_ZONE_RULES_VERSION = "iana-2026f" as const;
const DATA_VERSION = "2026f";
const MIN_YEAR = 1900;
const MAX_YEAR = 2399;
const zoneNames = new Set(moment.tz.names());

export type WallTimeResolution = "exact" | "gap-forward" | "fold-earlier";

export interface LocalDateTime {
  localDate: string;
  localTime: string;
  offsetMinutesEast: number;
}

export interface ZonedDateTime extends LocalDateTime {
  timeZone: string;
  rulesVersion: typeof TIME_ZONE_RULES_VERSION;
}

export interface ResolvedWallTime extends ZonedDateTime {
  requestedLocalDate: string;
  requestedLocalTime: string;
  instantUtc: string;
  resolution: WallTimeResolution;
}

function requireZone(timeZone: string, rulesVersion: string) {
  if (rulesVersion !== TIME_ZONE_RULES_VERSION || moment.tz.dataVersion !== DATA_VERSION) {
    throw new RangeError("unsupported-time-zone-rules-version");
  }
  if (typeof timeZone !== "string" || !zoneNames.has(timeZone)) {
    throw new RangeError("unknown-time-zone");
  }
  const zone = moment.tz.zone(timeZone);
  if (!zone) throw new RangeError("unknown-time-zone");
  return zone;
}

function requireSupportedYear(year: number) {
  if (year < MIN_YEAR || year > MAX_YEAR) throw new RangeError("date-outside-supported-range");
}

function parseDate(date: string) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new RangeError("invalid-local-date");
  }
  const [year, month, day] = date.split("-").map(Number);
  requireSupportedYear(year);
  const value = Date.UTC(year, month - 1, day);
  if (new Date(value).toISOString().slice(0, 10) !== date) throw new RangeError("invalid-local-date");
  return value;
}

function normalizeTime(time: string) {
  if (typeof time !== "string") throw new RangeError("invalid-local-time");
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.(\d{3}))?)?$/.exec(time);
  if (!match) throw new RangeError("invalid-local-time");
  return `${match[1]}:${match[2]}:${match[3] ?? "00"}.${match[4] ?? "000"}`;
}

function parseInstant(instantUtc: string) {
  if (typeof instantUtc !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(instantUtc)) {
    throw new RangeError("invalid-utc-instant");
  }
  const normalized = instantUtc.includes(".") ? instantUtc : instantUtc.replace("Z", ".000Z");
  const value = Date.parse(normalized);
  if (!Number.isFinite(value) || new Date(value).toISOString() !== normalized) {
    throw new RangeError("invalid-utc-instant");
  }
  // A supported local date can fall in the adjacent UTC year. The local
  // result is checked against the supported range in localParts.
  const utcYear = Number(normalized.slice(0, 4));
  if (utcYear < MIN_YEAR - 1 || utcYear > MAX_YEAR + 1) {
    throw new RangeError("date-outside-supported-range");
  }
  return value;
}

// Moment's zone offsets are minutes west of UTC; historical offsets may include seconds.
function offsetMs(minutesWest: number) {
  return Math.round(minutesWest * 60_000);
}

function localParts(instant: number, minutesWest: number): LocalDateTime {
  const local = new Date(instant - offsetMs(minutesWest)).toISOString();
  const localDate = local.slice(0, 10);
  parseDate(localDate);
  return {
    localDate,
    localTime: local.slice(11, 23),
    offsetMinutesEast: -minutesWest || 0,
  };
}

/** Read a UTC instant using only the bundled rules, never the device's timezone. */
export function localDateTimeAt(instantUtc: string, timeZone: string, rulesVersion: string): ZonedDateTime {
  const zone = requireZone(timeZone, rulesVersion);
  const instant = parseInstant(instantUtc);
  return { ...localParts(instant, zone.utcOffset(instant)), timeZone, rulesVersion: TIME_ZONE_RULES_VERSION };
}

/** Add Gregorian calendar dates, independent of the elapsed duration in a zone. */
export function addLocalDays(localDate: string, days: number): string {
  const value = parseDate(localDate);
  if (!Number.isSafeInteger(days) || Math.abs(days) > 200_000) throw new RangeError("invalid-day-count");
  const result = new Date(value + days * 86_400_000).toISOString().slice(0, 10);
  parseDate(result);
  return result;
}

/** Resolve a wall time. Gaps move to the first valid instant on the intended date. */
export function resolveWallTime(localDate: string, localTime: string, timeZone: string, rulesVersion: string): ResolvedWallTime {
  const zone = requireZone(timeZone, rulesVersion);
  parseDate(localDate);
  const normalizedTime = normalizeTime(localTime);
  const wall = Date.parse(`${localDate}T${normalizedTime}Z`);
  const candidates = new Set<number>();
  for (const offset of new Set(zone.offsets)) {
    const instant = wall + offsetMs(offset);
    if (offsetMs(zone.utcOffset(instant)) === offsetMs(offset)) candidates.add(instant);
  }
  const sorted = [...candidates].sort((a, b) => a - b);
  let instant: number;
  let resolution: WallTimeResolution;
  if (sorted.length) {
    instant = sorted[0];
    resolution = sorted.length > 1 ? "fold-earlier" : "exact";
  } else {
    const transition = zone.untils.find((until, index) => {
      if (!Number.isFinite(until) || index + 1 >= zone.offsets.length) return false;
      const before = until - offsetMs(zone.offsets[index]);
      const after = until - offsetMs(zone.offsets[index + 1]);
      return after > before && wall >= before && wall < after;
    });
    if (transition === undefined) throw new RangeError("unresolvable-wall-time");
    instant = transition;
    resolution = "gap-forward";
  }
  const local = localParts(instant, zone.utcOffset(instant));
  if (local.localDate !== localDate) throw new RangeError("nonexistent-local-date");
  return {
    ...local,
    requestedLocalDate: localDate,
    requestedLocalTime: normalizedTime,
    timeZone,
    rulesVersion: TIME_ZONE_RULES_VERSION,
    instantUtc: new Date(instant).toISOString(),
    resolution,
  };
}
