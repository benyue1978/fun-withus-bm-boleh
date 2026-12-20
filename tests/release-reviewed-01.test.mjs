import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from '../scripts/build-release-reviewed-01.mjs';
import { loadCandidatePublicAssets } from '../scripts/candidate-public-assets.mjs';

const dir = 'artifacts/RELEASE-REVIEWED-01/candidate/';
const original = 'artifacts/RELEASE-SUCCESSOR-01/candidate/';
const bytes = p => readFileSync(p);
const hash = b => createHash('sha256').update(b).digest('hex');
test('review binding reproduces without granting public credits approval', () => {
  const {data, record} = build();
  assert.deepEqual(JSON.parse(bytes(dir + 'manifest.json')), record);
  for (const f of record.files) assert.equal(hash(bytes(dir + f.name)), f.sha256);
  assert.throws(() => loadCandidatePublicAssets({
    manifestPath: dir + 'manifest.json', manifestSha256: hash(bytes(dir + 'manifest.json')),
    contentBytes: bytes(dir + 'pack.json'), pack:data['pack.json'], projection:data['projection.json'],
    resolveArtifact: p => ({bytes:bytes(p)})
  }), /Invalid candidate public asset binding/);
  const before = JSON.parse(bytes(original + 'gloss-decisions.json'));
  const changed = data['gloss-decisions.json'].filter((d,i) => JSON.stringify(d) !== JSON.stringify(before[i]));
  assert.deepEqual(changed.map(d => d.id), ['l24-spark-gloss-319','l24-spark-gloss-804','l53-spark-gloss-430']);
  for (const d of changed) {
    assert.equal(d.decision, 'accept');
    assert.equal(d.evidenceSha256, record.review.sha256);
  }
  assert.deepEqual(data['credits.json'], JSON.parse(bytes(original + 'credits.json')));
});
