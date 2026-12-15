import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import test from 'node:test';
import { prepareProductionPack } from '../scripts/production-pack.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
test('default config has no implicit release and rejects unsafe or incomplete requests', async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'bm-pack-'));
  try {
    mkdirSync(path.join(root, 'content'));
    const config = path.join(root, 'content/runtime-candidate.json');
    writeFileSync(config, JSON.stringify({ formatVersion: 1, releaseReport: null, releaseBindings: null }));
    assert.equal(await prepareProductionPack(root), null);
    assert.equal(await prepareProductionPack(root, 'unconfigured-test'), null);
    writeFileSync(config, JSON.stringify({ formatVersion: 1, purpose: 'local-internal-draft-evaluation', releaseReport: '../private.json', releaseBindings: null }));
    await assert.rejects(prepareProductionPack(root), /Unsafe candidate path/);
    writeFileSync(config, JSON.stringify({ formatVersion: 1, purpose: 'public-release', releaseReport: 'content/report.json', releaseBindings: 'content/bindings.json' }));
    await assert.rejects(prepareProductionPack(root), /Unsupported runtime candidate purpose/);
    await assert.rejects(prepareProductionPack(root, 'unknown'), /Unsupported runtime candidate mode/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('explicit synthetic candidate passes the gate and exposes only pinned learner assets', async () => {
  const bundle = await prepareProductionPack(process.cwd(), 'synthetic-test');
  assert.equal(bundle.metadata.formatVersion, 1);
  assert.equal(bundle.assets.length, 2);
  for (const asset of bundle.assets) {
    assert.equal(hash(asset.bytes), asset.sha256);
    assert.ok(asset.path.endsWith(asset.sha256 + '.json'));
  }
  const projection = JSON.parse(bundle.assets[0].bytes);
  const evaluator = JSON.parse(bundle.assets[1].bytes);
  assert.equal(projection.editions.length, 30);
  assert.equal(projection.puzzles.length, 30);
  assert.equal(projection.puzzles.flatMap(p => p.steps).length, 150);
  assert.equal(new Set(projection.puzzles.map(p => p.templateRef.id)).size, 4);
  assert.equal(evaluator.contentRef.checksum, projection.contentVersionRef.checksum);
  for (const key of ['rightsRecords', 'editorialReviews', 'sources', 'answerVariants', 'responseRoutes', 'actorId'])
    assert.equal(JSON.stringify(projection).includes('"' + key + '"'), false, key);
  assert.equal(JSON.stringify(evaluator).includes('"rationale"'), false);
});
