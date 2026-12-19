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
    for (const file of ['vite.config.ts', 'scripts/lang-fix-01.mjs', 'scripts/lang-fix-compatibility.mjs', 'scripts/public-release.mjs', 'scripts/rights-provenance.mjs',
      'src/domain/lang-fix-compatibility.ts'])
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
    const compatibility = fresh.langFixCompatibility;
    assert.equal(compatibility.source.checksum, projection.contentVersionRef.checksum);
    assert.equal(compatibility.target.checksum, fresh.metadata.contentChecksum);
    assert.notEqual(compatibility.target.checksum, 'de5cf35963e4735f66882d011298bd97b50d0635baf9f14ddccd8a31ef06e565');
    assert.equal(Object.keys(compatibility.puzzles).length, 60);
    const { deriveLangFixCompatibility } = await import('../scripts/lang-fix-compatibility.mjs');
    const changed = structuredClone(reviewed);
    changed.puzzleInstances[0].steps[0].prompt += ' Unreviewed change.';
    for (const v of changed.contentVersions) {
      const groups = { arc: changed.arcs, edition: changed.editions, target: changed.targets,
        puzzle: changed.puzzleInstances, spark: changed.sparks, reviewPrompt: changed.reviewPrompts };
      v.checksum = v.entityType === 'pack' ? packContentChecksum(changed)
        : canonicalChecksum(groups[v.entityType].find(e => e.id === v.entityId));
    }
    assert.equal(deriveLangFixCompatibility(dir, changed), null);
    assert.equal(deriveLangFixCompatibility(dir, { ...reviewed, packVersion: '1.3.2' }), null);
    const forgedVersion = structuredClone(reviewed);
    forgedVersion.contentVersions.find(v => v.entityType === 'puzzle').checksum = '0'.repeat(64);
    assert.equal(deriveLangFixCompatibility(dir, forgedVersion), null);
    await checkPublicProgress(compatibility, projected, JSON.parse(fresh.assets[1].bytes));
    assert.equal(projected.puzzles.find(p => p.id === 'l38-puzzle').steps[6].interaction.items
      .find(i => i.id === 'l38-step-7-part-3').text, 'syif ini?');
    const creditsPath = path.join(dir, 'src/assets/credits/public-credits.json');
    const originalCredits = readFileSync(creditsPath);
    const { validatePublicCredits, validatePublicRightsHistory } = await import('../scripts/rights-provenance.mjs');
    const credits = JSON.parse(originalCredits);
    validatePublicCredits(credits, reviewed);
    assert.equal(credits.entries.length, 195);
    const multiPack = structuredClone(reviewed);
    const firstSource = multiPack.sources[0];
    const extra = { ...multiPack.rightsRecords.find(r => r.id === firstSource.rightsRecordIds[0]),
      id: 'synthetic-extra-right', licenseOrConsent: 'Synthetic second grant', attribution: 'Synthetic second attribution' };
    multiPack.rightsRecords.push(extra);
    firstSource.rightsRecordIds.push(extra.id);
    const multiCredits = structuredClone(credits);
    multiCredits.contentChecksum = packContentChecksum(multiPack);
    assert.throws(() => validatePublicCredits(multiCredits, multiPack), /Public credits invalid/);
    multiCredits.entries.push({ ...multiCredits.entries[0], rightsRecordId: extra.id,
      license: extra.licenseOrConsent, licenseUrl: null, attribution: extra.attribution });
    assert.doesNotThrow(() => validatePublicCredits(multiCredits, multiPack));
    for (const field of ['publisher', 'license', 'attribution', 'sourceUrl', 'licenseUrl', 'scopeNotice']) {
      const falseCredits = structuredClone(credits);
      for (const entry of falseCredits.entries) entry[field] = 'https://example.org/incorrect';
      assert.throws(() => validatePublicCredits(falseCredits, reviewed), /Public credits invalid/);
    }
    writeFileSync(creditsPath, '{}');
    await assert.rejects(preparePublicPack(dir), /subject|public credits/);
    writeFileSync(creditsPath, originalCredits);
    const historyPath = path.join(dir, 'synthetic/rights-history.json');
    const originalHistory = readFileSync(historyPath);
    const forged = JSON.parse(originalHistory);
    forged.baseline.pack.rightsRecords[0].attribution = 'Fabricated historical attribution';
    forged.sourceChecksum = packContentChecksum(forged.baseline.pack);
    forged.review.sourceChecksum = forged.sourceChecksum;
    const oldRight = forged.baseline.pack.rightsRecords[0];
    forged.records.find(r => r.kind === 'rightsRecord' && r.id === oldRight.id).before = oldRight;
    forged.review.records.find(r => r.kind === 'rightsRecord' && r.id === oldRight.id).beforeSha256 = canonicalChecksum(oldRight);
    const contentBytes = readFileSync(path.join(dir, 'synthetic/content.json'));
    const { createHash } = await import('node:crypto');
    const renamed = JSON.parse(originalHistory);
    const renamedPack = JSON.parse(contentBytes);
    renamedPack.packVersion = '1.3.2';
    renamed.baseline.pack.packVersion = '1.3.2';
    renamed.workflow = 'rights-revision';
    renamed.sourceChecksum = packContentChecksum(renamed.baseline.pack);
    renamed.review.sourceChecksum = renamed.sourceChecksum;
    const renamedBytes = Buffer.from(JSON.stringify(renamedPack));
    renamed.contentSha256 = createHash('sha256').update(renamedBytes).digest('hex');
    assert.throws(() => validatePublicRightsHistory(renamed, renamedBytes, file => readFileSync(path.join(dir, file))), /rights provenance/);
    renamed.workflow = 'LANG-FIX-01';
    assert.throws(() => validatePublicRightsHistory(renamed, renamedBytes, file => readFileSync(path.join(dir, file))), /rights provenance/);
    const versionOnly = JSON.parse(originalHistory);
    versionOnly.contentSha256 = createHash('sha256').update(renamedBytes).digest('hex');
    assert.throws(() => validatePublicRightsHistory(versionOnly, renamedBytes, file => readFileSync(path.join(dir, file))), /rights provenance/);
    const changedContent = JSON.parse(contentBytes);
    changedContent.puzzleInstances[0].steps[0].prompt = 'Unreviewed replacement';
    const changedBytes = Buffer.from(JSON.stringify(changedContent));
    const contentForgery = JSON.parse(originalHistory);
    contentForgery.contentSha256 = createHash('sha256').update(changedBytes).digest('hex');
    assert.throws(() => validatePublicRightsHistory(contentForgery, changedBytes, file => readFileSync(path.join(dir, file))), /rights provenance/);
    const external = JSON.parse(originalHistory);
    const baselineBytes = Buffer.from(JSON.stringify(external.baseline.pack));
    external.baseline = { path: 'synthetic/baseline.json',
      sha256: createHash('sha256').update(baselineBytes).digest('hex') };
    const resolve = file => file === 'synthetic/baseline.json' ? baselineBytes : readFileSync(path.join(dir, file));
    assert.doesNotThrow(() => validatePublicRightsHistory(external, contentBytes, resolve));
    assert.throws(() => validatePublicRightsHistory(external, contentBytes, () => Buffer.from('{}')), /rights provenance/);
    assert.throws(() => validatePublicRightsHistory(forged, contentBytes, file => readFileSync(path.join(dir, file))), /rights provenance/);
    const arbitrary = JSON.parse(originalHistory);
    arbitrary.workflow = 'rights-revision';
    arbitrary.sourceChecksum = 'a'.repeat(64);
    arbitrary.review.sourceChecksum = arbitrary.sourceChecksum;
    assert.throws(() => validatePublicRightsHistory(arbitrary, contentBytes, file => readFileSync(path.join(dir, file))), /rights provenance/);
    writeFileSync(historyPath, '{}');
    await assert.rejects(preparePublicPack(dir), /stale artifact/);
    writeFileSync(historyPath, originalHistory);
    const env = { ...process.env, NODE_ENV: 'production', BM_PACK_MODE: 'public-v1', BM_BUILD_DIR: 'synthetic-dist' };
    for (const key of ['VERCEL', 'VERCEL_ENV', 'VERCEL_TARGET_ENV', 'VERCEL_PROJECT_ID']) delete env[key];
    const build = spawnSync(path.join(dir, 'node_modules/.bin/vite'), ['build'], { cwd: dir, env, encoding: 'utf8' });
    assert.equal(build.status, 0, build.stderr + build.stdout);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

async function checkPublicProgress(registry, projection, manifest) {
  const { createServer } = await import('vite');
  const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
  globalThis.__LANG_FIX_COMPATIBILITY__ = registry;
  try {
    const compat = await server.ssrLoadModule('/src/domain/lang-fix-compatibility.ts');
    const attempt = await server.ssrLoadModule('/src/domain/runtime-puzzle-attempt.ts');
    const progress = await server.ssrLoadModule('/src/domain/puzzle-progress.ts');
    const journey = await server.ssrLoadModule('/src/domain/daily-journey.ts');
    const transfer = await server.ssrLoadModule('/src/domain/progress-transfer.ts');
    const edition = await server.ssrLoadModule('/src/domain/edition-progress.ts');
    const scheduling = await server.ssrLoadModule('/src/domain/review-scheduling.ts');
    const reviews = await server.ssrLoadModule('/src/domain/review-progress.ts');
    const { TIME_ZONE_RULES_VERSION } = await server.ssrLoadModule('/src/domain/calendar.ts');
    const oldManifest = read('artifacts/PACK-04/candidate/evaluationManifest.json');
    const puzzle = projection.puzzles.find(p => p.id === 'l38-puzzle');
    const routes = oldManifest.puzzles.find(p => p.id === puzzle.id);
    const profileId = 'local-profile', time = '2026-01-03T02:17:00.000Z';
    const attempts = [], sessions = [];
    for (const [index, step] of puzzle.steps.entries()) {
      const context = attempt.openAttemptContext(oldManifest, readProjection(), puzzle.id, step.id);
      assert.ok(context);
      const response = routes.steps[index].responseRoutes.find(r => r.outcome === 'accepted').response;
      const edited = attempt.transitionAttempt(context, attempt.initialAttempt(context), { kind: 'edit', draft: response }).state;
      const state = attempt.transitionAttempt(context, edited, { kind: 'submit', id: 'old-attempt-' + index, submittedAtUtc: time }).state;
      assert.equal(state.phase, 'accepted');
      attempts.push({ id: 'old-attempt-' + index, profileId, stepId: step.id, contentVersionId: context.ref.pack.contentVersionId,
        answerVariantId: progress.attemptVariantId(response), outcome: 'correct', answeredAt: time,
        snapshot: { prompt: 'Synthetic', options: [], feedback: 'Synthetic' } });
      sessions.push({ id: progress.puzzleSessionId(profileId, state.ref), profileId, revision: index + 1, scheduleAnchorUtc: time, state });
    }
    const oldSession = sessions.at(-1);
    const current = attempt.openAttemptContext(manifest, projection, puzzle.id, puzzle.steps[0].id);
    const ids = puzzle.steps.map(s => s.id);
    const resumed = compat.langFixResumeState(sessions[6], current.ref, ids);
    assert.equal(resumed.ref.stepId, ids[7]);
    assert.equal(attempt.resumeAttempt(attempt.openAttemptContext(manifest, projection, puzzle.id, ids[7]), resumed).kind, 'resumed');
    assert.equal(compat.langFixResumeState({ ...oldSession, state: { ...oldSession.state,
      ref: { ...oldSession.state.ref, pack: { ...oldSession.state.ref.pack, checksum: '0'.repeat(64) } } } }, current.ref, ids), null);
    const ed = projection.editions.find(e => e.puzzleInstanceId === puzzle.id);
    const open = { profileId, editionId: ed.id, sparkId: ed.sparkId, contentVersionId: registry.source.contentVersionId,
      packChecksum: registry.source.checksum, openedAtUtc: time };
    open.id = edition.editionOpenId(profileId, open.contentVersionId, open.packChecksum, ed.id, ed.sparkId);
    const status = list => journey.deriveDailyJourney(projection, { profileId, attempts: list,
      sessions: [oldSession], opens: [open], dueCount: 1 }, time, time, 'personal').stops.find(s => s.id === ed.id);
    assert.equal(status(attempts).status, 'complete');
    assert.equal(status(attempts).completedSteps, 8);
    assert.equal(status(attempts.slice(0, 7)).completedSteps, 7);
    const step = puzzle.steps[0];
    const prompt = projection.reviewPrompts.find(p => p.targetId === step.targetId && p.introducedByEditionId === ed.id);
    assert.ok(prompt);
    const clock = { version: '1.0.0', algorithm: 'review-v1', nowUtc: time, lastObservedNowUtc: time,
      profileTimezone: 'Asia/Kuala_Lumpur', timezoneRulesVersion: TIME_ZONE_RULES_VERSION };
    const transition = scheduling.firstReviewSchedule({ clock, eventId: 'old-review', scheduleId: 'old-schedule',
      profileId, targetId: step.targetId, reviewPromptId: prompt.id, promptContentVersionId: registry.source.contentVersionId,
      editionOrdinal: 1 });
    const file = { format: 'bm-boleh-progress-export', formatVersion: '1.6.0', exportedAt: time,
      profile: { id: profileId, reviewTimezone: clock.profileTimezone, createdAt: time, lastObservedNowUtc: time },
      attempts, savedTargets: [], puzzleSessions: [oldSession], editionOpens: [open],
      reviewRecords: [reviews.reviewRecord(clock, transition, null)] };
    const imported = transfer.validateProgressFile(JSON.stringify(file));
    assert.ok(transfer.planProgressImport(imported, undefined, [], [], []).every(e => e.disposition === 'addition'));
    assert.equal(compat.canUseLangFixReview(transition.schedule, projection, imported.puzzleSessions), true);
    assert.equal(compat.canUseLangFixReview(transition.schedule, { ...projection,
      contentVersionRef: { ...projection.contentVersionRef, checksum: '0'.repeat(64) } }, imported.puzzleSessions), false);
    assert.equal(compat.canUseLangFixReview(transition.schedule, projection, []), false);
  } finally {
    delete globalThis.__LANG_FIX_COMPATIBILITY__;
    await server.close();
  }
  const unconfigured = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
  try {
    const disabled = await unconfigured.ssrLoadModule('/src/domain/lang-fix-compatibility.ts');
    assert.equal(disabled.isLangFixTarget(projection.contentVersionRef), false);
  } finally { await unconfigured.close(); }
}

function readProjection() {
  return projection;
}
