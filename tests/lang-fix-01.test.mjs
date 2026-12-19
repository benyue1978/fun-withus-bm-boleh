import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { applyLangFix, planLangFix } from '../scripts/lang-fix-01.mjs';
import { prepareProductionPack } from '../scripts/production-pack.mjs';
import { packContentChecksum } from '../scripts/canonical-content.mjs';
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const source = read('artifacts/PACK-04/candidate/pack.json');
const projection = read('artifacts/PACK-04/candidate/learnerProjection.json');
const challenges = read('artifacts/PACK-04/candidate/wordChallenges.json');
const plan = read('content/overrides/lang-fix-01.json');

test('bounded ordering changes preserve source, routes and rights with a new binding', () => {
  const original = structuredClone(source);
  assert.deepEqual(planLangFix(source), plan);
  assert.equal(plan.changes.length, 88);
  const corrected = applyLangFix(source, projection, challenges, plan);
  assert.deepEqual(source, original);
  assert.deepEqual(corrected.pack.sources, source.sources);
  assert.deepEqual(corrected.pack.rightsRecords, source.rightsRecords);
  assert.deepEqual(corrected.pack.editorialReviews, source.editorialReviews);
  assert.notEqual(packContentChecksum(corrected.pack), packContentChecksum(source));
  assert.equal(corrected.projection.contentVersionRef.checksum, packContentChecksum(corrected.pack));
  assert.equal(corrected.evaluationManifest.contentRef.checksum, corrected.projection.contentVersionRef.checksum);
  assert.ok(corrected.wordChallenges.every(d => d.pack.checksum === corrected.projection.contentVersionRef.checksum));
  for (const puzzle of corrected.pack.puzzleInstances) {
    const previous = source.puzzleInstances.find(p => p.id === puzzle.id);
    puzzle.steps.forEach((step, index) => {
      assert.deepEqual(step.answerVariants, previous.steps[index].answerVariants);
      if (step.interaction?.kind === 'sentence-ordering') {
        assert.ok(!step.hints[0].text.startsWith('Perhatikan huruf pertama:'));
        assert.ok(!step.hints[1].text.startsWith('Bentuk yang dicari'));
      }
    });
  }
  const step = corrected.projection.puzzles.find(p => p.id === 'l38-puzzle').steps.find(s => s.id === 'l38-step-7');
  assert.equal(step.interaction.items.find(i => i.id === 'l38-step-7-part-3').text, 'syif ini?');
  assert.throws(() => applyLangFix(source, projection, challenges, { ...plan, changes: [] }), /stale plan/);
  assert.throws(() => applyLangFix(source, { ...projection, contentVersionRef: {} }, challenges, plan), /stale projection/);
});

test('local candidate and source credit bindings match the corrected projection', async () => {
  const bundle = await prepareProductionPack(process.cwd(), 'local-assembled');
  const credit = read('src/assets/credits/lang-fix-binding.json');
  assert.equal(bundle.metadata.packVersion, credit.packVersion);
  assert.equal(bundle.metadata.contentChecksum, credit.contentChecksum);
  assert.equal(bundle.metadata.packId, credit.sourcePackId);
});

test('standalone v1.3 audit accepts the corrected projection and evaluator', async () => {
  const { copyFileSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const path = await import('node:path');
  const { auditStandaloneFiles } = await import('../tools/content-audit/public-v1.3.mjs');
  const corrected = applyLangFix(source, projection, challenges, plan);
  const dir = mkdtempSync(path.join(tmpdir(), 'lang-audit-'));
  try {
    const files = ['pack', 'projection', 'evaluationManifest'].map(key => {
      const file = path.join(dir, key + '.json');
      writeFileSync(file, JSON.stringify(corrected[key]));
      return file;
    });
    const { result } = auditStandaloneFiles({ packPath: files[0], projectionPath: files[1], evaluatorPath: files[2] });
    assert.equal(result.structuralStatus, 'pass', JSON.stringify(result.errorIds));
    assert.ok(!result.errorIds.includes('PROJECTION-MISMATCH-001'));
    assert.ok(result.blockerIds.includes('REVIEW-STATUS-001'));
    for (const puzzle of corrected.projection.puzzles) {
      const version = corrected.pack.contentVersions.find(v => v.entityType === 'puzzle' && v.entityId === puzzle.id);
      assert.deepEqual(puzzle.contentVersionRef, { id: version.id, checksum: version.checksum });
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('public gate requires fresh candidate-bound synthetic authorization for the reissue', async () => {
  const { copyFileSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { execFileSync, spawnSync } = await import('node:child_process');
  const path = await import('node:path');
  const { writeSyntheticPublicAuthorization } = await import('./synthetic-public-authorization.mjs');
  const { preparePublicPack } = await import('../scripts/public-release.mjs');
  const { langFixDraft, finalizeLangFixDraft } = await import('../scripts/export-lang-fix-01.mjs');
  const dir = mkdtempSync(path.join(tmpdir(), 'lang-public-'));
  try {
    execFileSync('git', ['clone', '--quiet', '--shared', process.cwd(), dir]);
    for (const file of ['vite.config.ts', 'scripts/lang-fix-01.mjs'])
      copyFileSync(path.join(process.cwd(), file), path.join(dir, file));
    symlinkSync(path.join(process.cwd(), 'node_modules'), path.join(dir, 'node_modules'), 'dir');
    writeSyntheticPublicAuthorization(dir);
    const old = await preparePublicPack(dir);
    writeFileSync(path.join(dir, 'synthetic/content.json'), JSON.stringify(langFixDraft(process.cwd()).pack));
    await assert.rejects(preparePublicPack(dir), /stale artifact/);
    writeSyntheticPublicAuthorization(dir, { langFixed: true });
    const reviewed = JSON.parse(readFileSync(path.join(dir, 'synthetic/content.json')));
    const rightsReview = JSON.parse(readFileSync(path.join(dir, 'synthetic/rights-review.json')));
    const { canonicalChecksum } = await import('../scripts/canonical-content.mjs');
    const finalized = finalizeLangFixDraft(process.cwd(), reviewed, rightsReview);
    const missingScope = structuredClone(reviewed);
    missingScope.rightsRecords[0].permittedUses = ['learner-projection'];
    const missingScopeReview = structuredClone(rightsReview);
    missingScopeReview.records.find(r => r.kind === 'rightsRecord' && r.id === missingScope.rightsRecords[0].id)
      .afterSha256 = canonicalChecksum(missingScope.rightsRecords[0]);
    assert.throws(() => finalizeLangFixDraft(process.cwd(), missingScope, missingScopeReview), /rights provenance/);
    const changedSource = structuredClone(reviewed);
    changedSource.sources[0].title = 'Unrelated source';
    assert.throws(() => finalizeLangFixDraft(process.cwd(), changedSource, rightsReview), /rights provenance/);
    const staleEvidence = structuredClone(rightsReview);
    staleEvidence.records[0].evidenceSha256 = '0'.repeat(64);
    assert.throws(() => finalizeLangFixDraft(process.cwd(), reviewed, staleEvidence), /rights provenance/);
    const correctedAttribution = structuredClone(reviewed);
    correctedAttribution.sources[0].attributionText += ' Synthetic test correction.';
    const attributionReview = structuredClone(rightsReview);
    attributionReview.records.find(r => r.kind === 'sourceRecord' && r.id === correctedAttribution.sources[0].id)
      .afterSha256 = canonicalChecksum(correctedAttribution.sources[0]);
    assert.doesNotThrow(() => finalizeLangFixDraft(process.cwd(), correctedAttribution, attributionReview));
    assert.equal(finalized.audit.candidateStatus, 'recorded-fields-clear');
    assert.throws(() => finalizeLangFixDraft(process.cwd(), { ...reviewed, packVersion: '9.9.9' }, rightsReview), /differs from draft/);
    const fresh = await preparePublicPack(dir);
    assert.equal(fresh.metadata.packVersion, '1.3.1');
    assert.notEqual(fresh.metadata.contentChecksum, old.metadata.contentChecksum);
    const projected = JSON.parse(fresh.assets[0].bytes);
    assert.equal(projected.puzzles.find(p => p.id === 'l38-puzzle').steps[6].interaction.items
      .find(i => i.id === 'l38-step-7-part-3').text, 'syif ini?');
    const creditsPath = path.join(dir, 'src/assets/credits/public-credits.json');
    const originalCredits = readFileSync(creditsPath);
    writeFileSync(creditsPath, '{}');
    await assert.rejects(preparePublicPack(dir), /subject|public credits/);
    writeFileSync(creditsPath, originalCredits);
    const historyPath = path.join(dir, 'synthetic/rights-history.json');
    const originalHistory = readFileSync(historyPath);
    writeFileSync(historyPath, '{}');
    await assert.rejects(preparePublicPack(dir), /stale artifact/);
    writeFileSync(historyPath, originalHistory);
    const env = { ...process.env, NODE_ENV: 'production', BM_PACK_MODE: 'public-v1', BM_BUILD_DIR: 'synthetic-dist' };
    for (const key of ['VERCEL', 'VERCEL_ENV', 'VERCEL_TARGET_ENV', 'VERCEL_PROJECT_ID']) delete env[key];
    const build = spawnSync(path.join(dir, 'node_modules/.bin/vite'), ['build'], { cwd: dir, env, encoding: 'utf8' });
    assert.equal(build.status, 0, build.stderr + build.stdout);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
