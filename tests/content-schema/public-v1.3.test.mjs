import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { evaluateRelease, repositoryResolver } from '../../tools/content-release/public-v1.3-gate.mjs';
import test from 'node:test';
import { createPublicSchemaFixture } from '../../scripts/build-public-schema-fixture.mjs';
import { auditContentPack } from '../../tools/content-audit/public-v1.3.mjs';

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

test('public release gate rejects malformed requests and synthetic rights', () => {
  const malformed = evaluateRelease({ report: {}, sourceIssue: 'test', resolveArtifact: () => null });
  assert.equal(malformed.status, 'blocked');
  assert.equal(malformed.projection, null);

  // Reuse a historical report only as a synthetic request envelope. No approval
  // or rights are asserted for the generated pack.
  const report = JSON.parse(readFileSync('artifacts/PACK-02/review.json'));
  const bindings = JSON.parse(readFileSync('artifacts/PACK-02/release-bindings.json'));
  const fixture = createPublicSchemaFixture();
  const bytes = Buffer.from(JSON.stringify(fixture.pack));
  const hash = value => createHash('sha256').update(value).digest('hex');
  const schemaPath = 'content/schema/content.schema.v1.3.0.json';
  report.content = { path: 'synthetic-public-test.json', sha256: hash(bytes),
    schemaVersion: '1.3.0', contentVersion: 'pack-version-1' };
  report.schema = { path: schemaPath, sha256: hash(readFileSync(schemaPath)), revision: 'a'.repeat(40) };
  bindings.revisions[schemaPath] = report.schema.revision;
  report.artifactPaths.push(report.content.path);
  const legacyResolver = repositoryResolver(bindings.revisions);
  const result = evaluateRelease({ report, sourceIssue: bindings.sourceIssue,
    resolveArtifact: path => path === report.content.path ? { bytes, revision: 'synthetic-test' } : legacyResolver(path) });
  assert.equal(result.status, 'blocked');
  assert.equal(result.projection, null);
  assert.ok(result.codes.includes('RIGHTS-UNKNOWN'), JSON.stringify(result.codes));
});
