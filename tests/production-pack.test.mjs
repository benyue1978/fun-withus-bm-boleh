import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import test from 'node:test';
import { prepareProductionPack } from '../scripts/production-pack.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
test('rejects unsafe and incomplete requests', async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'bm-pack-'));
  try {
    mkdirSync(path.join(root, 'content'));
    const config = path.join(root, 'content/local-assembled-candidate.json');
    assert.equal(await prepareProductionPack(root, 'unconfigured-test'), null);
    writeFileSync(config, JSON.stringify({ formatVersion: 1, purpose: 'local-internal-evaluation', manifest: '../private.json' }));
    await assert.rejects(prepareProductionPack(root), /manifest pin mismatch/);
    writeFileSync(config, JSON.stringify({ formatVersion: 1, purpose: 'public-release' }));
    await assert.rejects(prepareProductionPack(root), /Unsupported local candidate configuration/);
    await assert.rejects(prepareProductionPack(root, 'unknown'), /Unsupported runtime candidate mode/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('current local candidate exposes only pinned learner assets', async () => {
  const bundle = await prepareProductionPack(process.cwd(), 'local-assembled');
  assert.equal(bundle.metadata.packVersion, '1.3.2');
  assert.equal(bundle.assets.length, 2);
  for (const asset of bundle.assets) {
    assert.equal(hash(asset.bytes), asset.sha256);
    assert.ok(asset.path.endsWith(asset.sha256 + '.json'));
  }
  const projection = JSON.parse(bundle.assets[0].bytes);
  const evaluator = JSON.parse(bundle.assets[1].bytes);
  assert.equal(projection.schemaVersion, '1.3.0');
  assert.equal(projection.editions.length, 60);
  assert.equal(projection.puzzles.flatMap(p => p.steps).length, 480);
  assert.equal(new Set(projection.puzzles.map(p => p.templateRef.id)).size, 4);
  assert.equal(evaluator.contentRef.checksum, projection.contentVersionRef.checksum);
  for (const key of ['rightsRecords', 'editorialReviews', 'sources', 'answerVariants', 'responseRoutes', 'actorId'])
    assert.equal(JSON.stringify(projection).includes('"' + key + '"'), false, key);
  assert.equal(JSON.stringify(evaluator).includes('"rationale"'), false);
  await assert.rejects(prepareProductionPack(process.cwd(), 'synthetic-test'), /Unsupported runtime candidate mode/);
});
