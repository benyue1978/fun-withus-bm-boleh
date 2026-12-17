import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
  const markers = ['VERCEL_ENV', 'VERCEL', 'VERCEL_TARGET_ENV'];
  const previous = Object.fromEntries(markers.map(k => [k, process.env[k]]));
  try {
    for (const key of markers) delete process.env[key];
    mkdirSync(path.join(root, 'content'));
    const config = path.join(root, 'content/local-assembled-candidate.json');
    const write = manifest => writeFileSync(config, JSON.stringify({
      formatVersion: 1, purpose: 'local-internal-evaluation', manifest, sha256: '0'.repeat(64),
    }));
    write('../outside.json');
    await assert.rejects(prepareProductionPack(root, 'local-assembled'), /Unsafe candidate path/);
    writeFileSync(path.join(root, 'manifest.json'), '{}');
    write('manifest.json');
    await assert.rejects(prepareProductionPack(root, 'local-assembled'), /manifest pin mismatch/);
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
  }
});
