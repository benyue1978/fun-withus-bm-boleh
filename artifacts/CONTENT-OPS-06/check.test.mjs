import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateCatalog } from './check.mjs';

const original = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url), 'utf8'));
test('catalog passes', () => assert.deepEqual(validateCatalog(original), []));
for (const [name, mutate] of [
  ['duplicate ID', d => { d.sources[1].id = d.sources[0].id; }],
  ['unsafe URL', d => { d.sources[0].url = 'http://example.org'; }],
  ['unknown rights cannot masquerade as eligible', d => { d.sources[2].rights.status = 'eligible'; }],
  ['invalid rights status', d => { d.sources[0].rights.status = 'approved'; }],
  ['dangling source', d => { d.claims[0].source = 'missing'; }],
]) test(name, () => {
  const copy = structuredClone(original);
  mutate(copy);
  assert.ok(validateCatalog(copy).length);
});
