import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../scripts/build-release-successor-01.mjs';
import { projectLearnerPack, buildEvaluationManifest } from '../scripts/public-contract-v1.3.mjs';
import { packContentChecksum } from '../scripts/canonical-content.mjs';
test('successor projections and bindings match the core', () => {
  const { outputs: o, support, record } = build();
  const p = o['pack.json'], checksum = packContentChecksum(p);
  assert.deepEqual(o['projection.json'], projectLearnerPack(p));
  assert.deepEqual(o['evaluator.json'], buildEvaluationManifest(p));
  for (const file of ['morphology-practice.json','dialogue-practice.json','gloss-plan.json'])
    assert.equal(o[file].packChecksum, checksum);
  assert.equal(support.contentChecksum, checksum);
  assert.equal(record.contentChecksum, checksum);
  assert.equal(o['dialogue-practice.json'].lessons.find(l => l.editionId === 'l50').nodes.find(n => n.id === 'start').choices[0].text, 'Saya mahu menonton filem di pawagam.');
  assert.deepEqual(record.pendingIndependentReview.glossIds.sort(), ['l24-spark-gloss-319','l24-spark-gloss-804','l53-spark-gloss-430'].sort());
  for (const id of record.pendingIndependentReview.glossIds)
    assert.equal(o['gloss-decisions.json'].find(d => d.id === id).decision, 'uncertain');
});
