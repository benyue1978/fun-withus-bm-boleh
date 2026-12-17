import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import process from 'node:process';
import { test } from 'node:test';
import { prepareAssembledInternalPack, prepareProductionPack } from '../scripts/production-pack.mjs';
import { candidateFixture } from './fixtures/public-candidate-assembly.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('internal assembled bundle binds projection and evaluator without workflow records', () => {
  const f = candidateFixture();
  const bytes = Buffer.from(JSON.stringify({ entries: f.entries }));
  assert.throws(() => prepareAssembledInternalPack(bytes, '0'.repeat(64), f.read), /manifest pin/);
  const bundle = prepareAssembledInternalPack(bytes, hash(bytes), f.read);
  assert.equal(bundle.assets.length, 2);
  for (const asset of bundle.assets) assert.equal(hash(asset.bytes), asset.sha256);
  const projection = JSON.parse(bundle.assets[0].bytes);
  const evaluator = JSON.parse(bundle.assets[1].bytes);
  assert.equal(projection.editions.length, 60);
  assert.equal(projection.contentVersionRef.checksum, bundle.metadata.contentChecksum);
  assert.equal(evaluator.contentRef.checksum, bundle.metadata.contentChecksum);
  assert.ok(bundle.metadata.wordChallenges.length);
  assert.equal(JSON.stringify(projection).includes('"editorialReviews"'), false);
});

test('assembled mode is prohibited on Vercel', async () => {
  const markers = ['VERCEL_ENV', 'VERCEL', 'VERCEL_TARGET_ENV'];
  const previous = Object.fromEntries(markers.map(k => [k, process.env[k]]));
  try {
    for (const marker of markers) {
      for (const key of markers) delete process.env[key];
      process.env[marker] = marker === 'VERCEL' ? '1' : 'production';
      await assert.rejects(prepareProductionPack(process.cwd(), 'assembled-internal'), /not authorized/);
    }
  } finally {
    for (const key of markers) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});
