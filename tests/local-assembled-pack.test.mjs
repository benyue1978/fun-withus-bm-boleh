import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { prepareProductionPack } from '../scripts/production-pack.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('local build resolves the pinned real 60-lesson candidate and clean assets', async () => {
  const config = JSON.parse(readFileSync('content/local-assembled-candidate.json'));
  assert.equal(hash(readFileSync(config.manifest)), config.sha256);
  const bundle = await prepareProductionPack(process.cwd(), 'local-assembled');
  const [projection, evaluator] = bundle.assets.map(asset => {
    assert.equal(hash(asset.bytes), asset.sha256);
    return JSON.parse(asset.bytes);
  });
  assert.equal(projection.editions.length, 60);
  assert.equal(projection.puzzles.length, 60);
  assert.equal(new Set(projection.puzzles.map(p => p.templateRef.id)).size, 4);
  assert.equal(evaluator.contentRef.checksum, projection.contentVersionRef.checksum);
  assert.equal(bundle.metadata.contentChecksum, projection.contentVersionRef.checksum);
  for (const key of ['rightsRecords', 'editorialReviews', 'sources', 'answerVariants', 'responseRoutes', 'actorId'])
    assert.equal(JSON.stringify(projection).includes('"' + key + '"'), false, key);
});

test('local candidate rejects stale pins, unsafe paths and every hosted environment', async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'bm-local-pack-'));
  const outside = mkdtempSync(path.join(os.tmpdir(), 'bm-outside-pack-'));
  const markers = ['VERCEL_ENV', 'VERCEL', 'VERCEL_TARGET_ENV'];
  const previous = Object.fromEntries(markers.map(k => [k, process.env[k]]));
  const realConfig = JSON.parse(readFileSync('content/local-assembled-candidate.json'));
  try {
    for (const key of markers) delete process.env[key];
    mkdirSync(path.join(root, 'content'));
    const config = path.join(root, 'content/local-assembled-candidate.json');
    const write = value => writeFileSync(config, JSON.stringify(value));
    write({ ...realConfig, manifest: '../outside.json' });
    await assert.rejects(prepareProductionPack(root, 'local-assembled'), /manifest pin mismatch/);
    write({ ...realConfig, sha256: '0'.repeat(64) });
    await assert.rejects(prepareProductionPack(root, 'local-assembled'), /manifest pin mismatch/);

    // A correctly pinned path must still stay inside the supplied root.
    unlinkSync(config);
    const externalConfig = path.join(outside, 'config.json');
    writeFileSync(externalConfig, JSON.stringify(realConfig));
    symlinkSync(externalConfig, config);
    await assert.rejects(prepareProductionPack(root, 'local-assembled'), /Unsafe candidate path/);
    unlinkSync(config);
    write(realConfig);

    const manifestPath = path.join(root, realConfig.manifest);
    mkdirSync(path.dirname(manifestPath), { recursive: true });
    writeFileSync(manifestPath, '{}');
    await assert.rejects(prepareProductionPack(root, 'local-assembled'), /manifest pin mismatch/);
    writeFileSync(manifestPath, readFileSync(realConfig.manifest));
    const manifest = JSON.parse(readFileSync(realConfig.manifest));
    writeFileSync(path.join(path.dirname(manifestPath), manifest.files[0].name), '{}');
    await assert.rejects(prepareProductionPack(root, 'local-assembled'), /artifact pin mismatch/);

    for (const marker of markers) {
      process.env[marker] = marker === 'VERCEL' ? '1' : 'production';
      await assert.rejects(prepareProductionPack(root, 'local-assembled'), /not authorized/);
      delete process.env[marker];
    }
  } finally {
    for (const key of markers) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
    rmSync(root, { recursive: true, force: true });
    rmSync(outside, { recursive: true, force: true });
  }
});
