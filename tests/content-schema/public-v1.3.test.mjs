import assert from 'node:assert/strict';
import test from 'node:test';
import { createPublicSchemaFixture } from '../../scripts/build-public-schema-fixture.mjs';
import { auditContentPack } from '../../tools/content-audit/audit.mjs';

test('v1.3 structural fixture covers the public scale while remaining release blocked', () => {
  const fixture = createPublicSchemaFixture();
  const { pack, learnerProjection, evaluationManifest } = fixture;
  assert.equal(pack.editions.length, 60);
  assert.equal(pack.targets.length, 448);
  assert.equal(pack.reviewPrompts.length, 896);
  assert.equal(pack.puzzleInstances.every(p => p.steps.length === 8), true);
  assert.equal(learnerProjection.schemaVersion, '1.3.0');
  assert.equal(evaluationManifest.manifestVersion, '1.3.0');
  const result = auditContentPack(fixture);
  assert.equal(result.structuralStatus, 'pass', JSON.stringify(result.errorIds));
  assert.deepEqual(result.errorIds, []);
  assert.equal(result.candidateStatus, 'blocked');
  assert.ok(result.blockerIds.includes('RIGHTS-STATUS-001'));
  assert.ok(result.blockerIds.includes('REVIEW-STATUS-001'));
});

test('v1.3 rejects duplicate transfer contexts and dangling ownership', () => {
  const fixture = createPublicSchemaFixture();
  fixture.pack.reviewPrompts[1].transferContext = fixture.pack.reviewPrompts[0].transferContext;
  fixture.pack.reviewPrompts[2].introducedByEditionId = 'edition-60';
  fixture.pack.reviewPrompts[2].targetId = 'target-999';
  const result = auditContentPack(fixture);
  assert.equal(result.structuralStatus, 'fail');
  assert.ok(result.errorIds.includes('GRAPH-TRANSFER-001'));
  assert.ok(result.errorIds.includes('GRAPH-EDITION-OWNERSHIP-001'));
});

test('v1.3 rejects missing steps and mismatched projection versions', () => {
  const fixture = createPublicSchemaFixture();
  fixture.pack.puzzleInstances[0].steps.pop();
  fixture.learnerProjection.schemaVersion = '1.2.0';
  const result = auditContentPack(fixture);
  assert.equal(result.structuralStatus, 'fail');
  assert.ok(result.errorIds.includes('GRAPH-STEP-001'));
  assert.ok(result.errorIds.includes('PROJECTION-MISMATCH-001'));
});
