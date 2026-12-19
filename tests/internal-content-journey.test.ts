import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { deriveDailyJourney } from '../src/domain/daily-journey.ts';

const projection = JSON.parse(readFileSync('artifacts/LANG-FIX-03-BUILD/candidate/reviewed-projection.json', 'utf8'));
const progress = { profileId: 'synthetic-profile', attempts: [], sessions: [], opens: [], dueCount: 0 };
const journey = (now, observed = now) => deriveDailyJourney(projection, progress, now, observed);

describe('actual internal pack calendar', () => {
  it('waits until midnight in the pack timezone', () => {
    expect(journey('2027-01-31T15:59:59Z').current).toBeNull();
    expect(journey('2027-01-31T16:00:00Z').current?.id).toBe('l01');
  });
  it('resolves the next week and preserves catch-up', () => {
    const result = journey('2027-02-07T16:00:00Z');
    expect(result.current?.id).toBe('l08');
    expect(result.catchUp?.id).toBe('l01');
  });
  it('keeps the last edition current after the calendar ends', () => {
    const result = journey('2027-04-02T00:00:00Z');
    expect(result.current?.id).toBe('l60');
    expect(result.packComplete).toBe(false);
    expect(result.stops.every(stop => stop.status === 'not-started')).toBe(true);
  });
  it('does not relock released editions when the clock moves back', () => {
    const result = journey('2027-02-01T00:00:00Z', '2027-02-07T16:00:00Z');
    expect(result.clockMovedBackward).toBe(true);
    expect(result.current?.id).toBe('l08');
  });
});
