import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { prepareProductionPack } from '../../scripts/production-pack.mjs';

const read = p => readFileSync(p);
const json = p => JSON.parse(read(p));
const sha = b => createHash('sha256').update(b).digest('hex');
const configPath = process.argv.find(a => a.startsWith('--config='))?.slice('--config='.length) ?? 'vercel.json';
const config = json(configPath);
const routes = ['/learn', '/learn/archive', '/learn/puzzle', '/learn/feedback', '/learn/spark', '/learn/review', '/learn/pocket', '/learn/progress', '/smoke', '/learn/explore', '/learn/practice', '/learn/credits', '/study'];
const immutable = 'public, max-age=31536000, immutable';
const revalidate = 'public, max-age=0, must-revalidate';

// Model only the exact paths and named regular expressions used by this config.
// Vercel serves existing filesystem entries before applying rewrites.
function matches(source, pathname) {
  if (!source.includes(':')) return source === pathname;
  const m = /^([^:]+):file\((.+)\)$/.exec(source);
  assert(m, 'Unsupported source pattern: ' + source);
  const prefix = m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp('^' + prefix + '(?:' + m[2] + ')$').test(pathname);
}
function cacheFor(pathname) {
  const rules = config.headers.filter(r => matches(r.source, pathname));
  const values = rules.flatMap(r => r.headers.filter(h => h.key.toLowerCase() === 'cache-control').map(h => h.value));
  assert(values.length <= 1, 'Overlapping cache rules: ' + pathname);
  return values[0] ?? null;
}
function route(pathname, files) {
  if (files.has(pathname)) return { kind: 'file', path: pathname };
  const rewrite = config.rewrites.find(r => matches(r.source, pathname));
  return rewrite ? { kind: 'rewrite', path: rewrite.destination } : { kind: 'not-found' };
}
assert.equal(config.git?.deploymentEnabled, false, 'Automatic Git deployments must remain disabled');
assert.equal(config.framework, 'vite');
assert.equal(config.buildCommand, 'pnpm build');
assert.equal(config.outputDirectory, 'dist');
assert.deepEqual(config.rewrites.map(r => r.source), routes);
assert(config.rewrites.every(r => r.destination === '/index.html'));
assert.equal(new Set(config.headers.map(r => r.source)).size, config.headers.length);
for (const p of ['/', '/index.html', ...routes, '/sw.js', '/offline-manifest.json', '/manifest.webmanifest'])
  assert.equal(cacheFor(p), revalidate, p);
const files = new Set(['/index.html', '/sw.js', '/offline-manifest.json', '/content/learner/projection-' + 'a'.repeat(64) + '.json']);
for (const p of routes) assert.deepEqual(route(p, files), { kind: 'rewrite', path: '/index.html' });
for (const p of ['/content/missing.json', '/content/learner/projection-' + 'b'.repeat(64) + '.json',
  '/assets/missing.js', '/fonts/missing.woff2', '/learn/missing', '/learn/explore/missing', '/study/missing', '/unknown'])
  assert.deepEqual(route(p, files), { kind: 'not-found' }, p);
assert.deepEqual(route('/content/learner/projection-' + 'a'.repeat(64) + '.json', files),
  { kind: 'file', path: '/content/learner/projection-' + 'a'.repeat(64) + '.json' });
for (const p of ['/assets/plain.js', '/content/learner/projection-short.json', '/content/other.json'])
  assert.equal(cacheFor(p), null, p);
for (const p of ['/assets/index-Ab_12345.js', '/assets/index-Ab_12345.css',
  '/content/learner/projection-' + 'a'.repeat(64) + '.json', '/content/learner/evaluator-' + 'b'.repeat(64) + '.json'])
  assert.equal(cacheFor(p), immutable, p);

const prior = process.env.VERCEL_ENV;
try {
  process.env.VERCEL_ENV = 'production';
  await assert.rejects(prepareProductionPack(process.cwd()), /not authorized for Vercel Production/);
  await assert.rejects(prepareProductionPack(process.cwd(), 'synthetic-test'), /not authorized for Vercel Production/);
  await assert.rejects(prepareProductionPack(process.cwd(), 'unconfigured-test'), /not authorized for Vercel Production/);
} finally {
  if (prior === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = prior;
}

const result = { status: 'pass', configSha256: sha(read(configPath)), explicitRoutes: routes.length, automaticGitDeployments: false,
  scope: 'Local configuration model and static build; hosted behavior remains unverified.' };
if (!process.argv.includes('--config-only')) {
  const dir = mkdtempSync(path.join(tmpdir(), 'bm-host-04-'));
  try {
    execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], {
      env: { ...process.env, BM_BUILD_DIR: dir, BM_PACK_MODE: 'local-assembled', BUILD_ID: 'host04proof', VERCEL_ENV: '' },
      stdio: 'pipe', maxBuffer: 8 * 1024 * 1024,
    });
    const manifest = json(path.join(dir, 'offline-manifest.json'));
    assert.equal(manifest.packFormat, 'learner-projection');
    assert.equal(manifest.packId, 'bm-boleh-public-candidate-v1');
    for (const file of manifest.files) {
      assert.equal(sha(read(path.join(dir, file.path))), file.sha256, file.path);
      if (/^assets\/.*\.(js|css)$/.test(file.path) || /^content\/learner\//.test(file.path))
        assert.equal(cacheFor('/' + file.path), immutable, file.path);
    }
    assert(manifest.files.some(f => f.path === manifest.packPath));
    assert(!manifest.files.some(f => /smoke-pack|offline-example|internal-v1/.test(f.path)));
    const bundle = await prepareProductionPack(process.cwd());
    for (const asset of bundle.assets) {
      assert.equal(sha(read(path.join(dir, asset.path))), asset.sha256);
      assert.equal(cacheFor('/' + asset.path), immutable);
    }
    const worker = read(path.join(dir, 'sw.js')).toString();
    assert(worker.includes(sha(read(path.join(dir, 'offline-manifest.json')))));
    result.offlineFiles = manifest.files.length;
    result.manifestSha256 = sha(read(path.join(dir, 'offline-manifest.json')));
    result.projectionSha256 = bundle.metadata.projection.sha256;
    result.evaluatorSha256 = bundle.metadata.evaluator.sha256;
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const output = JSON.stringify(result, null, 2) + '\n';
process.stdout.write(output);
