import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { test } from 'node:test';
import { prepareAgentEdit01Local, prepareProductionPack } from '../scripts/production-pack.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('opt-in candidate binds all runtime assets and support without changing local default', async () => {
  const candidate = await prepareProductionPack(process.cwd(), 'agent-edit-01');
  const manifest = JSON.parse(readFileSync('artifacts/AGENT-EDIT-01/candidate/manifest.json'));
  const [projection, evaluator] = candidate.assets.map(asset => {
    assert.equal(hash(asset.bytes), asset.sha256);
    return JSON.parse(asset.bytes);
  });
  assert.equal(candidate.metadata.packVersion, '1.3.5');
  assert.equal(candidate.metadata.contentChecksum, manifest.contentChecksum);
  assert.equal(projection.contentVersionRef.checksum, manifest.contentChecksum);
  assert.equal(evaluator.contentRef.checksum, manifest.contentChecksum);
  for (const sidecar of [candidate.lessonSupport, candidate.localPractice.morphology, candidate.localPractice.dialogue])
    assert.equal(sidecar.contentChecksum ?? sidecar.packChecksum, manifest.contentChecksum);
  assert.equal(candidate.lessonSupport.packVersion, '1.3.5');
  assert.equal((await prepareProductionPack(process.cwd())).metadata.packVersion, '1.3.4');
  for (const key of ['rightsRecords', 'editorialReviews', 'answerVariants', 'responseRoutes'])
    assert.equal(JSON.stringify(projection).includes('"' + key + '"'), false);
});

test('candidate rejects modified artifacts and support', async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'bm-agent-edit-'));
  try {
    cpSync('artifacts/AGENT-EDIT-01/candidate', path.join(root, 'artifacts/AGENT-EDIT-01/candidate'), { recursive: true });
    cpSync('content/learner-copy', path.join(root, 'content/learner-copy'), { recursive: true });
    const pack = path.join(root, 'artifacts/AGENT-EDIT-01/candidate/pack.json');
    const original = readFileSync(pack);
    writeFileSync(pack, '{}');
    await assert.rejects(prepareProductionPack(root, 'agent-edit-01'), /artifact pin mismatch/);
    writeFileSync(pack, original);
    const support = path.join(root, 'content/learner-copy/lesson-support.agent-edit-01.v1.json');
    const data = JSON.parse(readFileSync(support));
    data.hints = {};
    writeFileSync(support, JSON.stringify(data));
    await assert.rejects(prepareProductionPack(root, 'agent-edit-01'));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('candidate refuses every Vercel environment marker', () => {
  const markers = ['VERCEL', 'VERCEL_ENV', 'VERCEL_TARGET_ENV'];
  const original = Object.fromEntries(markers.map(key => [key, process.env[key]]));
  try {
    for (const key of markers) delete process.env[key];
    for (const key of markers) {
      process.env[key] = '1';
      assert.throws(() => prepareAgentEdit01Local(process.cwd()), /not authorized for Vercel/);
      delete process.env[key];
    }
  } finally {
    for (const key of markers) {
      if (original[key] === undefined) delete process.env[key];
      else process.env[key] = original[key];
    }
  }
});
