import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizePilot } from '../../tools/pilot-metrics/metrics.mjs';

const row = (changes = {}) => ({
  code: 'study-synthetic-a', coreTasks: [true, true, true, true, true],
  firstOpen: '2027-02-08T06:00:00Z', firstEditionComplete: '2027-02-08T06:10:00Z',
  firstStoryOpen: '2027-02-08T06:15:00Z', activationAt: '2027-02-08T06:15:00Z',
  activationZone: 'Asia/Kuala_Lumpur', coverageThrough: '2027-03-11T00:00:00Z',
  sessions: [{ id: 'session-initial', kind: 'initial', at: '2027-02-08T06:00:00Z' },
    { id: 'session-return', kind: 'subsequent', at: '2027-02-10T01:00:00Z' },
    { id: 'session-day30', kind: 'subsequent', at: '2027-03-10T00:00:00Z' }],
  transfers: [{ id: 'opportunity-a', stage1CorrectAt: '2027-02-08T06:10:00Z',
    timezone: 'Asia/Kuala_Lumpur', actionAt: '2027-02-11T00:00:00Z', action: 'answered', outcome: 'acceptable' }],
  ...changes,
});
test('counts complete windows, local-day returns and delayed transfer', () => {
  const result = summarizePilot([row()]);
  for (const key of ['core', 'activation', 'd7', 'd30']) assert.equal(result[key].rate, 1);
  assert.equal(result.transfer.accuracy.rate, 1);
  assert.equal(JSON.stringify(result).includes('synthetic'), false);
});
test('censors incomplete windows and leaves unavailable ratios null', () => {
  const short = row({ coverageThrough: '2027-02-08T07:00:00Z',
    sessions: [row().sessions[0]], transfers: [], coreTasks: null });
  const result = summarizePilot([short]);
  assert.equal(result.activation.rate, null);
  assert.equal(result.d7.rate, null);
  assert.equal(result.d30.rate, null);
  assert.equal(result.core.missing, 1);
  assert.equal(summarizePilot([]).transfer.accuracy.rate, null);
});
test('uses activation zone and excludes day one', () => {
  const r = row({ sessions: [row().sessions[0], { id: 'session-one', kind: 'subsequent', at: '2027-02-09T01:00:00Z' }] });
  assert.equal(summarizePilot([r]).d7.numerator, 0);
});
test('rejects duplicates, early transfer, unexpected fields and invalid outcomes', () => {
  assert.throws(() => summarizePilot([row(), row()]), /INVALID/);
  assert.throws(() => summarizePilot([row({ rawAnswer: 'forbidden' })]), /INVALID/);
  assert.throws(() => summarizePilot([row({ transfers: [{ ...row().transfers[0], actionAt: '2027-02-10T00:00:00Z' }] })]), /INVALID/);
  assert.throws(() => summarizePilot([row({ transfers: [{ ...row().transfers[0], action: 'skipped' }] })]), /INVALID/);
});
test('distinguishes offered, deferred, skipped and unobserved opportunities', () => {
  const base = row().transfers[0];
  const transfers = ['offered', 'deferred', 'skipped', 'unobserved'].map((action, i) => ({
    id: 'opportunity-' + i, stage1CorrectAt: base.stage1CorrectAt, timezone: base.timezone, actionAt: base.actionAt, action,
  }));
  const result = summarizePilot([row({ transfers })]).transfer;
  assert.deepEqual(result, { eligible: 4, offered: 3, answered: 0, acceptable: 0, incorrect: 0,
    deferred: 1, skipped: 1, unobserved: 1, accuracy: { numerator: 0, denominator: 0, rate: null } });
});
