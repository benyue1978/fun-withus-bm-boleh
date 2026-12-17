import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { assemblePublicCandidate } from '../tools/content-operations/assemble-public-candidate.mjs';
import { assertCleanProjection } from '../tools/content-release/public-v2-gate.mjs';

const read = path => readFileSync(path);
const parse = path => JSON.parse(read(path));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const root = 'artifacts/PACK-04';

test('real candidate reproduces exactly from the nine pinned accepted inputs', () => {
  const manifest = parse(root + '/candidate-manifest.json');
  const result = assemblePublicCandidate(manifest.entries, read);
  assert.equal(result.status, 'internal-candidate-only');
  assert.deepEqual(result.auditBlockers, ['REVIEW-STATUS-001']);
  assert.equal(result.pack.editions.length, 60);
  assert.equal(result.pack.targets.length, 448);
  assert.equal(result.pack.reviewPrompts.length, 896);
  assert.equal(result.adaptations.length, 11);
  for (const [index, edition] of result.pack.editions.entries()) {
    const date = new Date(Date.UTC(2027, 1, 1 + index)).toISOString().slice(0, 10);
    assert.equal(edition.releaseLocalDate, date);
  }
  assertCleanProjection(result.learnerProjection);
  for (const [name, value] of Object.entries(result)) {
    const actual = read(root + '/candidate/' + name + '.json');
    assert.equal(hash(actual), hash(JSON.stringify(value, null, 2) + '\n'), name);
  }
  const packet = parse(root + '/adaptation-review-packet.json');
  assert.equal(packet.candidateChecksum, result.checksum);
  assert.equal(packet.manifestSha256, hash(read(root + '/candidate-manifest.json')));
  assert.deepEqual(packet.packet.map(p => [p.editionId, p.adaptation.after]),
    result.adaptations.map(a => [a.editionId, a.after]));
});
