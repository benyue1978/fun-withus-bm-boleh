import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { verifyRel05CurrentPin, verifyRel05OriginalConfig } from '../scripts/rel-05-config-transition.mjs';

const read = path => readFileSync(path);
const ledger = JSON.parse(read('artifacts/REL-05/eligibility.json'));
const original = read('artifacts/REL-05/local-assembled-candidate.original.json');

function findPins(value, result = new Map()) {
  if (!value || typeof value !== 'object') return result;
  if (typeof value.path === 'string' && typeof value.sha256 === 'string') result.set(value.path, value);
  for (const child of Object.values(value)) findPins(child, result);
  return result;
}

test('REL-05 historical config remains bound to its ledger', () => {
  const pin = ledger.candidate.config;
  verifyRel05OriginalConfig(original, pin);
  assert.throws(() => verifyRel05OriginalConfig(Buffer.from('{}'), pin), /historical config pin mismatch/);
  assert.throws(() => verifyRel05OriginalConfig(original, { ...pin, sha256: '0'.repeat(64) }), /historical config pin mismatch/);
});

test('current files require exact bytes and the historical ledger pin', () => {
  const pins = findPins(ledger);
  for (const path of [
    'content/local-assembled-candidate.json', 'src/components/JourneyEditionPlayer.tsx',
    'src/components/LessonWarmup.tsx',
    'src/components/LessonProductivePractice.tsx',
    'docs/planning/public-launch.md', 'docs/planning/launch-readiness.md', 'docs/planning/00-mvp-charter.md',
  ]) {
    const pin = pins.get(path);
    const bytes = read(path);
    verifyRel05CurrentPin(bytes, pin);
    assert.throws(() => verifyRel05CurrentPin(Buffer.concat([bytes, Buffer.from('\n')]), pin), /current file pin mismatch/);
    assert.throws(() => verifyRel05CurrentPin(bytes, { ...pin, sha256: '0'.repeat(64) }), /current file pin mismatch/);
    assert.throws(() => verifyRel05CurrentPin(bytes, { ...pin, path: 'other' }), /current file pin mismatch/);
  }
});
