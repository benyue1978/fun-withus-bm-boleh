// Match src/domain/calendar.ts. Use the locked IANA data, never host ICU.
import moment from 'moment-timezone';

const fail = () => { throw new RangeError('INVALID-PILOT-CALENDAR'); };
const names = new Set(moment.tz.names());
function zoneFor(name) {
  if (moment.tz.dataVersion !== '2026f' || typeof name !== 'string' || !names.has(name)) fail();
  return moment.tz.zone(name) ?? fail();
}
const offsetMs = offset => Math.round(offset * 60000);
function dateValue(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(date)) fail();
  const year = Number(date.slice(0, 4));
  const n = Date.parse(date + 'T00:00:00Z');
  if (year < 1900 || year > 2399 || !Number.isFinite(n) || new Date(n).toISOString().slice(0, 10) !== date) fail();
  return n;
}
export function pilotLocalDate(ms, name) {
  const zone = zoneFor(name);
  if (!Number.isFinite(ms)) fail();
  const date = new Date(ms - offsetMs(zone.utcOffset(ms))).toISOString().slice(0, 10);
  dateValue(date);
  return date;
}
export function pilotLocalDay(ms, name) {
  return dateValue(pilotLocalDate(ms, name)) / 86400000;
}
/** Same midnight gap/fold policy as resolveWallTime in the runtime calendar. */
export function pilotDayEnd(ms, name, days) {
  const zone = zoneFor(name);
  if (!Number.isSafeInteger(days) || Math.abs(days) > 200000) fail();
  const target = new Date(dateValue(pilotLocalDate(ms, name)) + days * 86400000).toISOString().slice(0, 10);
  const wall = dateValue(target);
  const candidates = [];
  for (const offset of new Set(zone.offsets)) {
    const instant = wall + offsetMs(offset);
    if (offsetMs(zone.utcOffset(instant)) === offsetMs(offset)) candidates.push(instant);
  }
  let instant;
  if (candidates.length) instant = Math.min(...candidates);
  else {
    instant = zone.untils.find((until, index) => {
      if (!Number.isFinite(until) || index + 1 >= zone.offsets.length) return false;
      const before = until - offsetMs(zone.offsets[index]);
      const after = until - offsetMs(zone.offsets[index + 1]);
      return after > before && wall >= before && wall < after;
    });
    if (instant === undefined) fail();
  }
  if (pilotLocalDate(instant, name) !== target) fail();
  return instant;
}
