// Temporary Day 01 boundary for the VS-01 vertical slice, pinned to MYT midnight.
export const firstStopReleaseAtUtc = "2027-01-31T16:00:00.000Z";

export function firstStopAvailable(now: number): boolean {
  return Number.isFinite(now) && now >= Date.parse(firstStopReleaseAtUtc);
}
