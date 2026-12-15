import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { projectLearnerPack } from '../scripts/learner-projection.mjs';
import { deriveDailyJourney } from '../src/domain/daily-journey.ts';

const pack = JSON.parse(readFileSync('content/packs/bm-boleh-internal-v1.json', 'utf8'));
const projection = projectLearnerPack(pack);
const progress = { profileId: 'synthetic-profile', attempts: [], sessions: [], opens: [], dueCount: 0 };
const journey = (now, observed = now) => deriveDailyJourney(projection, progress, now, observed);

describe('actual internal pack calendar', () => {
  it('waits until midnight in the pack timezone', () => {
    expect(journey('2026-11-30T15:59:59Z').current).toBeNull();
    expect(journey('2026-11-30T16:00:00Z').current?.id).toBe('edition-01');
  });
  it('resolves the next week and preserves catch-up', () => {
    const result = journey('2026-12-07T16:00:00Z');
    expect(result.current?.id).toBe('edition-08');
    expect(result.catchUp?.id).toBe('edition-01');
  });
  it('keeps the last edition current after the calendar ends', () => {
    const result = journey('2027-01-10T00:00:00Z');
    expect(result.current?.id).toBe('edition-30');
    expect(result.packComplete).toBe(false);
    expect(result.stops.every(stop => stop.status === 'not-started')).toBe(true);
  });
  it('does not relock released editions when the clock moves back', () => {
    const result = journey('2026-12-01T00:00:00Z', '2026-12-07T16:00:00Z');
    expect(result.clockMovedBackward).toBe(true);
    expect(result.current?.id).toBe('edition-08');
  });
});
