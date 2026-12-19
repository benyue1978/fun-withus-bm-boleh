import { Buffer } from 'node:buffer';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { loadCandidatePublicAssets } from '../scripts/candidate-public-assets.mjs';
import { projectLearnerPack, buildEvaluationManifest } from '../scripts/public-contract-v1.3.mjs';
import { packContentChecksum } from '../scripts/canonical-content.mjs';
import { planReadingGlosses, applyReadingGlosses } from '../scripts/reading-glosses.mjs';

const dir = 'artifacts/LANG-FIX-03-BUILD/candidate/';
const manifestPath = dir + 'manifest.json';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = name => readFileSync(dir + name);
const json = name => JSON.parse(read(name));
const encode = value => Buffer.from(JSON.stringify(value) + '\n');
const resolveArtifact = file => ({ bytes: readFileSync(file) });
function localRequest() {
  const contentBytes = read('pack.json'), pack = JSON.parse(contentBytes);
  return { manifestPath, manifestSha256: hash(read('manifest.json')), contentBytes,
    pack, projection: projectLearnerPack(pack), resolveArtifact };
}
// Entirely synthetic approvals and public display text. Never write these
// modified records to the candidate directory.
function synthetic({ publicRights = true, noSourceUrl = false } = {}) {
  const pack = json('pack.json');
  if (noSourceUrl) pack.sources[0].canonicalUrl = null;
  for (const r of pack.rightsRecords) {
    r.licenseOrConsent = 'PRIVATE-SYNTHETIC-REFERENCE';
    if (publicRights) r.permittedUses.push('public-distribution');
  }
  const checksum = packContentChecksum(pack);
  pack.contentVersions.find(v => v.entityType === 'pack').checksum = checksum;
  const projection = projectLearnerPack(pack);
  const words = json('word-challenges.json').map(d => ({ ...d, pack: { ...d.pack, checksum } }));
  const morphology = { ...json('morphology-practice.json'), packChecksum: checksum };
  const dialogue = { ...json('dialogue-practice.json'), packChecksum: checksum };
  const plan = planReadingGlosses(pack, projection, checksum), decisions = json('gloss-decisions.json');
  const reviewed = applyReadingGlosses(pack, projection, checksum, plan, decisions);
  const rights = new Map(pack.rightsRecords.map(r => [r.id, r]));
  const credits = { formatVersion: 2, packId: pack.packId, packVersion: pack.packVersion, contentChecksum: checksum,
    displayReview: { status: 'reviewed', reference: 'synthetic-private-review' },
    entries: pack.sources.flatMap(s => s.rightsRecordIds.map(id => ({
      sourceId: s.id, rightsRecordId: id, display: { title: s.title, creator: s.creatorAttribution,
        publisher: s.publisher ?? s.creatorAttribution, license: 'Reviewed synthetic license',
        attribution: rights.get(id).attribution, sourceUrl: s.canonicalUrl,
        licenseUrl: 'https://example.org/license', scopeNotice: 'Reviewed synthetic scope' },
    }))), formatChanges: [{ lesson: 2, from: 'word meaning', to: 'situational choice' }] };
  const files = new Map(Object.entries({ 'pack.json': pack, 'projection.json': projection,
    'reviewed-projection.json': reviewed, 'evaluator.json': buildEvaluationManifest(pack),
    'word-challenges.json': words, 'morphology-practice.json': morphology, 'dialogue-practice.json': dialogue,
    'credits.json': credits, 'gloss-plan.json': plan, 'gloss-decisions.json': decisions,
    'audit.json': json('audit.json') }));
  return { pack, projection, files };
}
function request(fixture, mutate = () => {}) {
  const files = new Map([...fixture.files].map(([name, value]) => [name, JSON.parse(JSON.stringify(value))]));
  mutate(files);
  const bytes = new Map([...files].map(([name, value]) => [dir + name, encode(value)]));
  const manifest = json('manifest.json');
  manifest.contentChecksum = packContentChecksum(fixture.pack);
  for (const entry of manifest.files) entry.sha256 = hash(bytes.get(dir + entry.name));
  bytes.set(manifestPath, encode(manifest));
  return { manifestPath, manifestSha256: hash(bytes.get(manifestPath)), contentBytes: bytes.get(dir + 'pack.json'),
    pack: fixture.pack, projection: fixture.projection,
    resolveArtifact: file => ({ bytes: bytes.get(file) }) };
}
const fixture = synthetic();

test('rejects the internal-only historical credits even when other candidate assets match', () => {
  assert.throws(() => loadCandidatePublicAssets(localRequest()), /Invalid candidate public asset binding/);
});
test('synthetic reviewed public display credits preserve formats and reproduce local gloss structure', () => {
  const req = request(fixture);
  const result = loadCandidatePublicAssets(req);
  assert.deepEqual(result.projection.highlightRefs, json('reviewed-projection.json').highlightRefs);
  assert.deepEqual(result.credits.formatChanges, [{ lesson: 2, from: 'word meaning', to: 'situational choice' }]);
  assert.equal(result.credits.entries.length, 195);
  const serialized = JSON.stringify(result.credits);
  for (const secret of ['PRIVATE-SYNTHETIC-REFERENCE', 'synthetic-private-review', 'rightsRecordId', 'permittedUses', 'sourceId'])
    assert.equal(serialized.includes(secret), false);
  assert.equal(result.evidenceHashes.creditsSha256, result.assetSha256['credits.json']);
});
test('rejects unsafe paths, pins, duplicate files and mismatched projections', () => {
  const req = request(fixture);
  assert.throws(() => loadCandidatePublicAssets({ ...req, manifestPath: '../manifest.json' }));
  assert.throws(() => loadCandidatePublicAssets({ ...req, manifestSha256: 'a'.repeat(64) }));
  assert.throws(() => loadCandidatePublicAssets({ ...req, contentBytes: Buffer.from('{}') }));
  assert.throws(() => loadCandidatePublicAssets({ ...req, projection: {} }));
  const invalid = { ...req, resolveArtifact: file => file.endsWith('morphology-practice.json')
    ? { bytes: Buffer.from('{}') } : req.resolveArtifact(file) };
  assert.throws(() => loadCandidatePublicAssets(invalid));
});
test('rejects unreviewed, private, unsafe or ambiguous credit fields', () => {
  const mutations = [
    c => { c.formatVersion = 1; },
    c => { c.displayReview.status = 'pending'; },
    c => { c.entries[0].display.licenseOrConsent = 'private'; },
    c => { c.entries[0].display.sourceUrl = 'https://user:secret@example.org/'; },
    c => { c.entries[0].display.attribution = 'unmatched'; },
    c => { c.entries[0].rightsRecordId = c.entries[1].rightsRecordId; },
    c => { c.entries.pop(); },
    c => { c.formatChanges.push({ ...c.formatChanges[0] }); },
    c => { c.formatChanges[0].internalNote = 'private'; },
  ];
  for (const mutate of mutations)
    assert.throws(() => loadCandidatePublicAssets(request(fixture, files => mutate(files.get('credits.json')))));
  assert.throws(() => loadCandidatePublicAssets(request(synthetic({ publicRights: false }))));
});
test('rejects repinned sidecar with stale candidate binding', () => {
  const req = request(fixture, files => { files.get('dialogue-practice.json').packChecksum = 'a'.repeat(64); });
  assert.throws(() => loadCandidatePublicAssets(req), /Invalid dialogue practice/);
});
test('rejects a repinned evaluator differing from the candidate', () => {
  const req = request(fixture, files => { files.get('evaluator.json').contentRef.checksum = 'a'.repeat(64); });
  assert.throws(() => loadCandidatePublicAssets(req), /Invalid candidate public asset binding/);
});

test('permits absent verified source links and rejects unsafe non-null links', () => {
  const noUrl = synthetic({ noSourceUrl: true });
  const result = loadCandidatePublicAssets(request(noUrl));
  assert.equal(result.credits.entries[0].sourceUrl, null);
  assert.throws(() => loadCandidatePublicAssets(request(noUrl, files => {
    files.get('credits.json').entries[0].display.sourceUrl = 'javascript:alert(1)';
  })));
});
