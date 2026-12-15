import process from 'node:process';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { assertCleanProjection, evaluateRelease } from '../../tools/content-release/gate.mjs';
import { makeReleaseFixture } from '../../tools/content-release/fixtures.mjs';
import { runReleaseSelfTest } from '../../tools/content-release/self-test.mjs';

test('release gate covers positive and negative cases', () => {
  const report = runReleaseSelfTest();
  assert.equal(report.status, 'pass');
  assert.equal(report.cases.length, 21);
  assert.deepEqual(report, JSON.parse(readFileSync('artifacts/CONTENT-OPS-03/test-report.json', 'utf8')));
});

test('projection excludes workflow data and production bundle contains no gate metadata', () => {
  const fixture = makeReleaseFixture();
  const result = evaluateRelease(fixture);
  assert.equal(result.status, 'release-eligible');
  assert.equal(result.editorReview.status, 'not-assessed');
  assert.doesNotThrow(() => assertCleanProjection(result.projection));
  assert.throws(() => assertCleanProjection({ nested: [{ actorId: 'private' }] }), /PROJECTION-WORKFLOW/);
  const projection = JSON.stringify(result.projection);
  for (const marker of ['synthetic-author-actor', 'synthetic-reviewer-actor', 'release-eligible', 'synthetic-agent-only']) {
    assert.equal(projection.includes(marker), false, marker);
  }
  // The offline bundle plugin writes to dist, so use the standard production build.
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], { stdio: 'pipe' });
  const out = 'dist';
  const assets = readdirSync(path.join(out, 'assets')).filter((name) => /\.js$/.test(name));
  assert.ok(assets.length);
  for (const asset of assets) {
    const text = readFileSync(path.join(out, 'assets', asset), 'utf8');
    for (const marker of ['synthetic-author-actor', 'synthetic-reviewer-actor', 'release-eligible',
      'content-review-report-v1', 'bm-boleh-content-review', 'REVIEWER-SKILL', 'actorId',
      'editorialReviewIds', 'reviewerQualification', 'releaseEligibility']) {
      assert.equal(text.includes(marker), false, marker);
    }
  }
});
