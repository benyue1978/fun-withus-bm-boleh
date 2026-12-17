import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { Buffer } from 'node:buffer';
import { sourceInventory } from '../tools/source-rights/inventory.mjs';

const pack = readFileSync(new URL('../artifacts/PACK-04/candidate/pack.json', import.meta.url));
const observations = JSON.parse(readFileSync(new URL('../artifacts/RIGHTS-02/observations.json', import.meta.url)));

test('all candidate sources have an explicit evidence classification without public clearance', () => {
  const inventory = sourceInventory(pack, observations);
  assert.equal(inventory.entries.length, 195);
  assert.equal(new Set(inventory.entries.map(e => e.sourceId)).size, 195);
  assert.equal(inventory.publicClearance, false);
  assert.equal(inventory.counts.unresolved ?? 0, 0);
  assert.equal(inventory.entries.find(e => e.sourceId === 'b03-source-shellabear').method, 'jurisdiction-policy');
  assert.equal(inventory.entries.find(e => e.sourceId === 'b02-source-asad').method, 'indexed-primary-pdf');
});

test('stale candidate and mismatched observation bindings fail closed', () => {
  assert.throws(() => sourceInventory(Buffer.concat([pack, Buffer.from(' ')]), observations), /STALE-PACK/);
  const changed = globalThis.structuredClone(observations);
  changed.observations[0].recordedUrl = 'https://example.org/';
  assert.throws(() => sourceInventory(pack, changed), /SOURCE-BINDING/);
  const duplicate = globalThis.structuredClone(observations);
  duplicate.observations.push(duplicate.observations[0]);
  assert.throws(() => sourceInventory(pack, duplicate), /SOURCE-BINDING/);
});

test('missing source evidence becomes unresolved rather than approved', () => {
  const changed = globalThis.structuredClone(observations);
  const removed = changed.observations.shift();
  const inventory = sourceInventory(pack, changed);
  assert.equal(inventory.entries.find(e => e.sourceId === removed.sourceIds[0]).method, 'unresolved');
  assert.equal(inventory.publicClearance, false);
});
