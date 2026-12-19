import { Buffer } from 'node:buffer';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { loadCandidatePublicAssets } from '../scripts/candidate-public-assets.mjs';
import { projectLearnerPack } from '../scripts/public-contract-v1.3.mjs';
import { validatePublicCredits } from '../scripts/rights-provenance.mjs';

const dir = 'artifacts/LANG-FIX-03-BUILD/candidate/';
const manifestPath = dir + 'manifest.json';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const resolveArtifact = file => ({ bytes: readFileSync(file) });
const json = file => JSON.parse(resolveArtifact(file).bytes);
function request() {
  const contentBytes = resolveArtifact(dir + 'pack.json').bytes;
  const pack = JSON.parse(contentBytes);
  return { manifestPath, manifestSha256: hash(resolveArtifact(manifestPath).bytes), contentBytes,
    pack, projection: projectLearnerPack(pack), resolveArtifact };
}
function modifiedManifest(req, change, overrides = new Map()) {
  const manifest = json(manifestPath);
  change(manifest);
  const bytes = Buffer.from(JSON.stringify(manifest) + '\n');
  return { ...req, manifestSha256: hash(bytes), resolveArtifact: file =>
    file === manifestPath ? { bytes } : overrides.has(file) ? { bytes: overrides.get(file) } : resolveArtifact(file) };
}

test('LANG-FIX-03 assets reproduce the pinned local reviewed projection', () => {
  const req = request();
  const result = loadCandidatePublicAssets(req);
  assert.deepEqual(result.projection, json(dir + 'reviewed-projection.json'));
  assert.equal(result.projection.highlightRefs.length, 522);
  assert.deepEqual(result.wordChallenges, json(dir + 'word-challenges.json'));
  assert.deepEqual(result.morphology, json(dir + 'morphology-practice.json'));
  assert.deepEqual(result.dialogue, json(dir + 'dialogue-practice.json'));
  validatePublicCredits(result.credits, req.pack);
  assert.equal(result.credits.entries.length, 195);
  assert.equal(result.assetSha256['pack.json'], hash(req.contentBytes));
  assert.equal(result.evidenceHashes.creditsSha256, hash(JSON.stringify(result.credits) + '\n'));
  assert.match(result.evidenceHashes.glossSha256, /^[a-f0-9]{64}$/);
  assert.ok(result.credits.entries.every(e => !e.permittedUses.includes('public-distribution')));
});
test('rejects unsafe paths, changed pins, duplicate or unknown files', () => {
  const req = request();
  assert.throws(() => loadCandidatePublicAssets({ ...req, manifestPath: '../manifest.json' }));
  assert.throws(() => loadCandidatePublicAssets({ ...req, manifestSha256: 'a'.repeat(64) }));
  for (const name of ['../pack.json', 'pack.json', 'unknown.json']) {
    assert.throws(() => loadCandidatePublicAssets(modifiedManifest(req, m => { m.files[1].name = name; })));
  }
});
test('rejects mismatched pack bytes, projection and tampered sidecars', () => {
  const req = request();
  assert.throws(() => loadCandidatePublicAssets({ ...req, contentBytes: Buffer.from('{}') }));
  const projection = JSON.parse(JSON.stringify(req.projection));
  projection.sparks[0].body += ' changed';
  assert.throws(() => loadCandidatePublicAssets({ ...req, projection }));
  const tampered = new Map([[dir + 'morphology-practice.json', Buffer.from('{}')]]);
  assert.throws(() => loadCandidatePublicAssets(modifiedManifest(req, () => {}, tampered)));
});
test('rejects repinned sidecars with stale candidate bindings', () => {
  const req = request();
  const file = dir + 'dialogue-practice.json', dialogue = json(file);
  dialogue.packChecksum = 'a'.repeat(64);
  const bytes = Buffer.from(JSON.stringify(dialogue) + '\n');
  const updated = modifiedManifest(req, m => {
    m.files.find(f => f.name === 'dialogue-practice.json').sha256 = hash(bytes);
  }, new Map([[file, bytes]]));
  assert.throws(() => loadCandidatePublicAssets(updated), /Invalid dialogue practice/);
});

test('rejects a repinned evaluator that differs from the candidate', () => {
  const req = request(), file = dir + 'evaluator.json', evaluator = json(file);
  evaluator.contentRef.checksum = 'a'.repeat(64);
  const bytes = Buffer.from(JSON.stringify(evaluator) + '\n');
  const updated = modifiedManifest(req, m => {
    m.files.find(f => f.name === 'evaluator.json').sha256 = hash(bytes);
  }, new Map([[file, bytes]]));
  assert.throws(() => loadCandidatePublicAssets(updated), /Invalid candidate public asset binding/);
});
