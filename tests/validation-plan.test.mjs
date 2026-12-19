import process from 'node:process';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtempSync, writeFileSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { clientStudyPlan, validatePlan, readExternalPlan } from '../scripts/validation-plan.mjs';

const sha = 'a'.repeat(64);
const fixture = () => ({ approvalReference: 'synthetic-test-reference', candidateManifestSha256: sha,
  protocolVersion: 'test-v1', consentVersion: 'pilot-v1', purpose: 'Synthetic test',
  recipient: 'Test team', retentionDeadline: '2099-01-01T00:00:00Z',
  supportContact: 'Test support desk', withdrawalContact: 'Test withdrawal desk' });

test('requires complete current candidate-bound approval metadata', () => {
  assert.equal(validatePlan(fixture(), sha).candidateManifestSha256, sha);
  for (const patch of [{ approvalReference: '' }, { candidateManifestSha256: 'b'.repeat(64) },
    { retentionDeadline: '2000-01-01T00:00:00Z' }, { retentionDeadline: '2099-01-01' },
    { consentVersion: 'unknown' }, { participantName: 'private' }, { purpose: 'TBD' }])
    assert.throws(() => validatePlan({ ...fixture(), ...patch }, sha));
  const missing = fixture(); delete missing.protocolVersion;
  assert.throws(() => validatePlan(missing, sha));
});

test('plan must be absolute and outside the repository', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'validation-plan-test-'));
  try {
    const file = path.join(dir, 'plan.json');
    writeFileSync(file, JSON.stringify(fixture()));
    assert.equal(readExternalPlan(file, process.cwd(), sha).protocolVersion, 'test-v1');
    assert.throws(() => readExternalPlan('plan.json', process.cwd(), sha), /absolute/);
    assert.throws(() => readExternalPlan(file, realpathSync(dir), sha), /outside/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('validation Vite config refuses direct use without launcher environment', () => {
  const env = { ...process.env };
  for (const key of ['BM_LOCAL_VALIDATION', 'BM_VALIDATION_OUT', 'BM_VALIDATION_PLAN']) delete env[key];
  const result = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--config',
    'vite.validation.config.mts'], { cwd: process.cwd(), env, encoding: 'utf8', timeout: 30000 });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /requires the local validation launcher/);
});

test('client projection replaces the restricted approval reference with its digest', () => {
  const plan = fixture();
  const projected = clientStudyPlan(plan);
  assert.match(projected.approvalReference, /^[a-f0-9]{64}$/);
  assert.notEqual(projected.approvalReference, plan.approvalReference);
  assert.equal(JSON.stringify(projected).includes(plan.approvalReference), false);
  assert.equal(projected.candidateManifestSha256, plan.candidateManifestSha256);
  assert.equal(clientStudyPlan(null), null);
});

test('pilot-v2 uses the same strict fields and safe client projection', () => {
  const plan = { ...fixture(), consentVersion: 'pilot-v2' };
  const validated = validatePlan(plan, sha);
  const projected = clientStudyPlan(validated);
  assert.equal(projected.consentVersion, 'pilot-v2');
  assert.match(projected.approvalReference, /^[a-f0-9]{64}$/);
  assert.equal(JSON.stringify(projected).includes(plan.approvalReference), false);
  assert.throws(() => validatePlan({ ...plan, consentVersion: 'pilot-v3' }, sha));
  assert.throws(() => validatePlan({ ...plan, participantName: 'synthetic' }, sha));
  assert.throws(() => validatePlan({ ...plan, candidateManifestSha256: 'b'.repeat(64) }, sha));
  assert.throws(() => validatePlan({ ...plan, retentionDeadline: '2000-01-01T00:00:00Z' }, sha));
  assert.equal(clientStudyPlan(null), null);
});

test('rejects normalized invalid UTC dates and times', () => {
  for (const retentionDeadline of ['2099-02-30T00:00:00Z', '2099-13-01T00:00:00Z',
    '2099-01-01T24:00:00Z', '2099-01-01T00:00:00.0010Z'])
    assert.throws(() => validatePlan({ ...fixture(), retentionDeadline }, sha));
  assert.equal(validatePlan({ ...fixture(), retentionDeadline: '2099-02-28T00:00:00Z' }, sha).retentionDeadline,
    '2099-02-28T00:00:00Z');
});
