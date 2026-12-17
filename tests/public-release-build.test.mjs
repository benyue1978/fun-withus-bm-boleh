import process from 'node:process';
import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync, mkdirSync, symlinkSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createPublicSchemaFixture } from '../scripts/build-public-schema-fixture.mjs';
import { canonicalChecksum, packContentChecksum } from '../scripts/canonical-content.mjs';
import { buildFingerprint, preparePublicPack, publicBuildId } from '../scripts/public-release.mjs';
import { REQUIRED_LENSES } from '../tools/content-release/public-v1.3-gate.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
test('synthetic public candidate builds with verified offline assets', async () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'host02-'));
  try {
    execFileSync('git', ['clone', '--quiet', '--shared', process.cwd(), tmp]);
    copyFileSync(path.join(process.cwd(), 'vite.config.ts'), path.join(tmp, 'vite.config.ts'));
    copyFileSync(path.join(process.cwd(), 'scripts/public-release.mjs'), path.join(tmp, 'scripts/public-release.mjs'));
    symlinkSync(path.join(process.cwd(), 'node_modules'), path.join(tmp, 'node_modules'), 'dir');
    // Clone the current committed implementation. No real approval is created.
    const put = (name, value) => {
      const bytes = Buffer.from(JSON.stringify(value) + '\n');
      mkdirSync(path.dirname(path.join(tmp, name)), { recursive: true });
      writeFileSync(path.join(tmp, name), bytes);
      return hash(bytes);
    };
    const { pack } = createPublicSchemaFixture();
    for (const r of pack.rightsRecords) {
      r.status = 'eligible'; r.permittedUses = ['learner-projection']; r.licenseOrConsent = 'synthetic only';
    }
    const groups = [['target', pack.targets], ['linguisticRecord', pack.linguisticRecords],
      ['spark', pack.sparks], ['reviewPrompt', pack.reviewPrompts],
      ['step', pack.puzzleInstances.flatMap(p => p.steps)],
      ['answerVariant', pack.puzzleInstances.flatMap(p => p.steps.flatMap(s => s.answerVariants))]];
    for (const [subjectType, subjects] of groups) for (const subject of subjects) {
      const id = subject.id + '-synthetic-review';
      pack.editorialReviews.push({ id, subjectType, subjectId: subject.id, locale: 'ms-MY',
        reviewerQualification: 'synthetic-agent-only', decision: 'approve', date: null, notes: 'Synthetic only.' });
    }
    const entities = { arc: pack.arcs, edition: pack.editions, target: pack.targets,
      puzzle: pack.puzzleInstances, spark: pack.sparks, reviewPrompt: pack.reviewPrompts };
    for (const v of pack.contentVersions) v.checksum = v.entityType === 'pack' ? packContentChecksum(pack)
      : canonicalChecksum(entities[v.entityType].find(e => e.id === v.entityId));
    const contentPath = 'synthetic/content.json';
    const contentSha256 = put(contentPath, pack);
    const schema = 'content/schema/content.schema.v1.3.0.json';
    const author = 'skills/bm-boleh-content-author/SKILL.md';
    const reviewer = 'skills/bm-boleh-content-review/SKILL.md';
    const dep = 'docs/architecture/content-entity-graph.md';
    const revision = 'a'.repeat(40);
    const pin = p => ({ path: p, sha256: hash(readFileSync(path.join(tmp, p))), revision });
    const sourceIssue = 'https://github.com/example/synthetic/issues/1';
    const report = { reportVersion: '1.0.0', sourceIssue, reviewIssue: sourceIssue, scope: 'Synthetic only',
      content: { path: contentPath, sha256: contentSha256, schemaVersion: '1.3.0', contentVersion: 'pack-version-1' },
      author: { actorId: 'synthetic-author', roleId: 'author', runId: 'synthetic' },
      reviewer: { actorId: 'synthetic-reviewer', roleId: 'reviewer', runId: 'synthetic' },
      schema: pin(schema), authorSkill: { path: author, sha256: pin(author).sha256, version: '1.0.0' },
      reviewerSkill: { path: reviewer, sha256: pin(reviewer).sha256, version: '1.0.0' }, dependencies: [pin(dep)],
      artifactPaths: [contentPath, dep], lenses: REQUIRED_LENSES.map(lensId => ({
        lensId, result: 'pass', evidence: ['Synthetic only'], findingIds: [] })),
      findings: [], verdict: 'pass', nextOwner: 'synthetic', limits: ['Synthetic only'] };
    const reportPath = 'synthetic/report.json', bindingsPath = 'synthetic/bindings.json';
    const reportSha256 = put(reportPath, report);
    const bindingsSha256 = put(bindingsPath, { sourceIssue, revisions: { [schema]: revision, [dep]: revision } });
    const subject = { contentPath, contentSha256, reportPath, reportSha256, bindingsPath, bindingsSha256,
      buildSha256: buildFingerprint(tmp) };
    const subjectSha256 = hash(JSON.stringify([contentPath, contentSha256, reportPath, reportSha256,
      bindingsPath, bindingsSha256, subject.buildSha256]));
    const evidence = {};
    for (const kind of ['editorial', 'rights', 'pilot', 'privacy', 'qa', 'rollback']) {
      const file = 'synthetic/' + kind + '.json';
      evidence[kind] = { path: file, sha256: put(file, { formatVersion: 1, kind, subjectSha256,
        decision: 'approved', authority: 'synthetic', qualification: 'qualified-malay-editor',
        scope: 'public-distribution', rollbackTarget: 'synthetic' }) };
    }
    const authorization = { formatVersion: 1, decision: 'approved', authority: 'synthetic',
      releaseId: 'synthetic', subject, evidence };
    put('synthetic/authorization.json', authorization);
    put('content/public-release.json', { formatVersion: 1, authorization: 'synthetic/authorization.json' });
    const oldEnv = process.env.VERCEL_ENV;
    process.env.VERCEL_ENV = 'production';
    try { await assert.rejects(preparePublicPack(tmp), /separate launch authorization/); }
    finally { if (oldEnv === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = oldEnv; }
    const metadata = (await preparePublicPack(tmp)).metadata;
    assert.notEqual(publicBuildId(tmp, metadata), publicBuildId(tmp, {
      ...metadata, projection: { ...metadata.projection, sha256: 'b'.repeat(64) },
    }));
    const env = { ...process.env, BM_PACK_MODE: 'public-v1', BM_BUILD_DIR: 'synthetic-dist', VERCEL_ENV: 'preview' };
    const build = () => spawnSync(path.join(tmp, 'node_modules/.bin/vite'), ['build'], { cwd: tmp, env, encoding: 'utf8' });
    const result = build();
    assert.equal(result.status, 0, result.stderr + result.stdout);
    const dist = path.join(tmp, 'synthetic-dist');
    const manifestBytes = readFileSync(path.join(dist, 'offline-manifest.json'));
    const manifest = JSON.parse(manifestBytes);
    assert.equal(manifest.packFormat, 'learner-projection');
    for (const file of manifest.files) assert.equal(hash(readFileSync(path.join(dist, file.path))), file.sha256);
    assert.ok(readFileSync(path.join(dist, 'sw.js'), 'utf8').includes(hash(manifestBytes)));
    const overridden = spawnSync(path.join(tmp, 'node_modules/.bin/vite'), ['build', '--base', '/nested/'], { cwd: tmp, env, encoding: 'utf8' });
    assert.notEqual(overridden.status, 0);
    assert.match(overridden.stderr, /root base path/);
    env.VITE_BASE_PATH = '';
    const emptyBase = build();
    assert.notEqual(emptyBase.status, 0);
    assert.match(emptyBase.stderr, /root base path/);
    delete env.VITE_BASE_PATH;
    env.NODE_ENV = 'development';
    const development = build();
    assert.notEqual(development.status, 0);
    assert.match(development.stderr, /production runtime/);
    delete env.NODE_ENV;
    env.VERCEL_ENV = 'production';
    const production = build();
    assert.notEqual(production.status, 0);
    assert.match(production.stderr, /separate launch authorization/);
    env.VERCEL_ENV = 'preview';
    const source = path.join(tmp, 'src/App.tsx');
    const original = readFileSync(source);
    writeFileSync(source, Buffer.concat([original, Buffer.from('\n// synthetic mutation\n')]));
    const staleBuild = build();
    assert.notEqual(staleBuild.status, 0);
    assert.match(staleBuild.stderr, /subject/);
    writeFileSync(source, original);
    writeFileSync(path.join(tmp, 'synthetic/qa.json'), '{}');
    const staleEvidence = build();
    assert.notEqual(staleEvidence.status, 0);
    assert.match(staleEvidence.stderr, /stale artifact/);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});
