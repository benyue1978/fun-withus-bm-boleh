import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { verifyRel05ConfigTransition, verifyRel05PlayerTransition } from '../scripts/rel-05-config-transition.mjs';

const read = path => readFileSync(path);
const ledger = JSON.parse(read('artifacts/REL-05/eligibility.json'));
const original = read('artifacts/REL-05/local-assembled-candidate.original.json');
const current = read('content/local-assembled-candidate.json');
const overlay = read('content/overrides/lang-fix-01.json');
const pin = ledger.candidate.config;

test('REL-05 preserves the original pin and permits only the exact language overlay', () => {
  assert.equal(verifyRel05ConfigTransition(original, current, overlay, pin).langFix, undefined);
  for (const args of [
    [Buffer.from('{}'), current, overlay, pin],
    [original, Buffer.from('{}'), overlay, pin],
    [original, current, Buffer.from('{}'), pin],
    [original, current, overlay, { ...pin, sha256: '0'.repeat(64) }],
    [original, current, overlay, { ...pin, path: 'content/other.json' }],
    [original, Buffer.from(JSON.stringify({ ...JSON.parse(current), manifest: 'other.json' })), overlay, pin],
  ]) assert.throws(() => verifyRel05ConfigTransition(...args), /transition pin mismatch/);
});

test('REL-05 player transition reconstructs the original pin and rejects additional edits', () => {
  const playerPin = findPlayer(ledger);
  const player = read(playerPin.path);
  verifyRel05PlayerTransition(player, playerPin);
  assert.throws(() => verifyRel05PlayerTransition(Buffer.concat([player, Buffer.from('\n')]), playerPin), /transition pin mismatch/);
  assert.throws(() => verifyRel05PlayerTransition(player, { ...playerPin, sha256: '0'.repeat(64) }), /transition pin mismatch/);
});

function findPlayer(value) {
  if (!value || typeof value !== 'object') return undefined;
  if (value.path === 'src/components/JourneyEditionPlayer.tsx') return value;
  return Object.values(value).map(findPlayer).find(Boolean);
}
