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
import { buildFingerprint, preparePublicPack, publicBuildId } from '../scripts/public-release.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
test('synthetic public candidate builds with verified offline assets', async () => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'host02-'));
  try {
    execFileSync('git', ['clone', '--quiet', '--shared', process.cwd(), tmp]);
    copyFileSync(path.join(process.cwd(), 'vite.config.ts'), path.join(tmp, 'vite.config.ts'));
    for (const file of ['scripts/public-release.mjs', 'scripts/word-challenge-descriptors.mjs'])
      copyFileSync(path.join(process.cwd(), file), path.join(tmp, file));
    symlinkSync(path.join(process.cwd(), 'node_modules'), path.join(tmp, 'node_modules'), 'dir');
    // Clone the current committed implementation. No real approval is created.
    writeSyntheticPublicAuthorization(tmp);
    const oldEnv = process.env.VERCEL_ENV;
    process.env.VERCEL_ENV = 'production';
    try { await assert.rejects(preparePublicPack(tmp), /separate launch authorization/); }
    finally { if (oldEnv === undefined) delete process.env.VERCEL_ENV; else process.env.VERCEL_ENV = oldEnv; }
    const metadata = (await preparePublicPack(tmp)).metadata;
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
