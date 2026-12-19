import { writeSyntheticPublicAuthorization } from './synthetic-public-authorization.mjs';
import process from 'node:process';
import { Buffer } from 'node:buffer';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdtempSync, readFileSync, writeFileSync, symlinkSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { buildFingerprint, preparePublicPack, publicBuildId, validateLaunchAuthorization } from '../scripts/public-release.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
test('synthetic public candidate builds with verified offline assets', async () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'host02-'));
  try {
    execFileSync('git', ['clone', '--quiet', '--shared', process.cwd(), tmp]);
    copyFileSync(path.join(process.cwd(), 'vite.config.ts'), path.join(tmp, 'vite.config.ts'));
    for (const file of ['scripts/public-release.mjs', 'scripts/lang-fix-compatibility.mjs', 'scripts/rights-provenance.mjs', 'scripts/reading-glosses.mjs', 'scripts/word-challenge-descriptors.mjs', 'src/learner/beginner-scaffolds.ts'])
      copyFileSync(path.join(process.cwd(), file), path.join(tmp, file));
    symlinkSync(path.join(process.cwd(), 'node_modules'), path.join(tmp, 'node_modules'), 'dir');
    // Clone the current committed implementation. No real approval is created.
    writeSyntheticPublicAuthorization(tmp);
    const launchConfig = path.join(tmp, 'content/production-launch.json');
    writeFileSync(launchConfig, JSON.stringify({ formatVersion: 1, authorization: null }));
    const metadata = (await preparePublicPack(tmp)).metadata;
    const syntheticPack = JSON.parse(readFileSync(path.join(tmp, 'synthetic/content.json')));
    assert.deepEqual(metadata.storyTopics, Object.fromEntries(syntheticPack.arcs.filter(a => typeof a.title === 'string').map(a => [a.id, a.title])));
    assert.deepEqual(metadata.wordChallenges.map(d => d.kind), ['root-affix', 'reduplication']);
    assert.ok(!JSON.stringify(metadata).includes('never ship'));
    assert.notEqual(publicBuildId(tmp, metadata), publicBuildId(tmp, { ...metadata, wordChallenges: [] }));
    const registryPath = path.join(tmp, 'content/runtime-word-challenges.json');
    const registry = readFileSync(registryPath);
    writeFileSync(registryPath, '[]');
    await assert.rejects(preparePublicPack(tmp), /subject/);
    writeFileSync(registryPath, registry);
    assert.notEqual(publicBuildId(tmp, metadata), publicBuildId(tmp, {
      ...metadata, projection: { ...metadata.projection, sha256: 'b'.repeat(64) },
    }));
    const env = { ...process.env, BM_PACK_MODE: 'public-v1', BM_BUILD_DIR: 'synthetic-dist' };
    delete env.VERCEL_ENV; delete env.VERCEL_TARGET_ENV; delete env.VERCEL; delete env.VERCEL_PROJECT_ID;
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
    env.VERCEL_PROJECT_ID = 'prj_synthetic';
    const production = build();
    assert.notEqual(production.status, 0);
    assert.match(production.stderr, /separate launch authorization/);
    const publicBytes = readFileSync(path.join(tmp, 'synthetic/authorization.json'));
    const launch = { formatVersion: 1, decision: 'approved', authority: 'synthetic only',
      environment: 'production', projectId: 'prj_synthetic', releaseId: 'synthetic',
      publicAuthorizationSha256: hash(publicBytes), buildSha256: buildFingerprint(tmp) };
    writeFileSync(path.join(tmp, 'synthetic/launch.json'), JSON.stringify(launch));
    writeFileSync(launchConfig, JSON.stringify({ formatVersion: 1, authorization: 'synthetic/launch.json' }));
    const approved = build();
    assert.equal(approved.status, 0, approved.stderr + approved.stdout);
    env.VERCEL_PROJECT_ID = 'prj_other';
    assert.match(build().stderr, /separate launch authorization/);
    env.VERCEL_PROJECT_ID = 'prj_synthetic';
    env.VERCEL_ENV = 'preview';
    assert.match(build().stderr, /separate launch authorization/);
    delete env.VERCEL_ENV; delete env.VERCEL_PROJECT_ID;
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

test('launch approval binds project, release, source and public authorization', () => {
  const publicBytes = Buffer.from('synthetic public authorization');
  const buildSha256 = 'a'.repeat(64);
  const authorization = { releaseId: 'synthetic' };
  const projectId = 'prj_synthetic';
  const launch = { formatVersion: 1, decision: 'approved', authority: 'synthetic only',
    environment: 'production', projectId, releaseId: authorization.releaseId,
    publicAuthorizationSha256: hash(publicBytes), buildSha256 };
  const request = { launch, publicBytes, authorization, buildSha256, projectId };
  assert.doesNotThrow(() => validateLaunchAuthorization(request));
  for (const patch of [
    { decision: 'pending' }, { authority: '' }, { environment: 'preview' },
    { projectId: 'prj_other' }, { releaseId: 'other' }, { buildSha256: 'b'.repeat(64) },
    { publicAuthorizationSha256: 'b'.repeat(64) },
  ]) assert.throws(() => validateLaunchAuthorization({ ...request, launch: { ...launch, ...patch } }), /separate launch authorization/);
  assert.throws(() => validateLaunchAuthorization({ ...request, projectId: undefined }), /separate launch authorization/);
});
