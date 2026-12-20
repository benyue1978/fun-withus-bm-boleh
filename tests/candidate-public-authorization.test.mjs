import test from 'node:test';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import process from 'node:process';
import path from 'node:path';
import { writeSyntheticPublicAuthorization } from './synthetic-public-authorization.mjs';
import { buildFingerprint, evaluatePublicAuthorization, preparePublicPack } from '../scripts/public-release.mjs';
import { buildEvaluationManifest, projectLearnerPack } from '../scripts/public-contract-v1.3.mjs';
import { applyReadingGlosses } from '../scripts/reading-glosses.mjs';
import { loadCandidatePublicAssets } from '../scripts/candidate-public-assets.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('synthetic v2 authorization binds the complete candidate sidecars and rejects tampering', async () => {
  const root = mkdtempSync(path.join(os.tmpdir(), 'candidate-public-'));
  try {
    execFileSync('git', ['clone', '--quiet', '--shared', process.cwd(), root]);
    writeSyntheticPublicAuthorization(root);
    const read = file => readFileSync(path.join(root, file));
    const json = file => JSON.parse(read(file));
    const put = (file, value) => {
      const bytes = Buffer.from(JSON.stringify(value) + '\n');
      mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
      writeFileSync(path.join(root, file), bytes);
      return hash(bytes);
    };
    const auth = json('synthetic/authorization.json');
    const pack = json(auth.subject.contentPath);
    const projection = projectLearnerPack(pack);
    const plan = json('artifacts/FB-02/coverage.json');
    const decisions = ['01', '02'].flatMap(part => json('artifacts/FB-02/review-decisions-' + part + '.json'));
    const dir = 'synthetic/candidate/';
    const values = {
      'pack.json': pack, 'projection.json': projection,
      'reviewed-projection.json': applyReadingGlosses(pack, projection, projection.contentVersionRef.checksum, plan, decisions),
      'evaluator.json': buildEvaluationManifest(pack), 'audit.json': {},
      'credits.json': { formatVersion: 2, packId: pack.packId, packVersion: pack.packVersion,
        contentChecksum: projection.contentVersionRef.checksum,
        displayReview: { status: 'reviewed', reference: 'synthetic-test-only' },
        entries: pack.sources.flatMap(source => source.rightsRecordIds.map(id => {
          const right = pack.rightsRecords.find(r => r.id === id);
          return { sourceId: source.id, rightsRecordId: id, display: {
            title: source.title, creator: source.creatorAttribution, publisher: source.publisher ?? source.creatorAttribution,
            license: 'Synthetic public license', licenseUrl: null, attribution: right.attribution,
            sourceUrl: source.canonicalUrl, scopeNotice: source.usageMode } };
        })), formatChanges: [{ lesson: 1, from: 'choice', to: 'reading' }] },
      'word-challenges.json': json('content/runtime-word-challenges.json'),
      'morphology-practice.json': json('content/morphology-practice.v1.json'),
      'dialogue-practice.json': json('content/dialogue-practice.v1.json'),
      'gloss-plan.json': plan, 'gloss-decisions.json': decisions,
    };
    // The candidate must contain the exact content bytes pinned by the subject.
    const files = Object.entries(values).map(([name, value]) => ({ name, sha256: put(dir + name, value) }));
    assert.equal(files.find(f => f.name === 'pack.json').sha256, auth.subject.contentSha256);
    const manifestPath = dir + 'manifest.json';
    const manifestSha256 = put(manifestPath, { formatVersion: 1, packId: pack.packId,
      packVersion: pack.packVersion, contentChecksum: projection.contentVersionRef.checksum, files });
    auth.formatVersion = 2;
    Object.assign(auth.subject, { assetManifestPath: manifestPath, assetManifestSha256: manifestSha256,
      buildSha256: buildFingerprint(root) });
    const s = auth.subject;
    const subjectSha256 = hash(JSON.stringify([s.contentPath, s.contentSha256, s.reportPath, s.reportSha256,
      s.bindingsPath, s.bindingsSha256, s.buildSha256, s.assetManifestPath, s.assetManifestSha256]));
    const resolveArtifact = file => ({ bytes: read(file) });
    const assets = loadCandidatePublicAssets({ manifestPath, manifestSha256, contentBytes: read(s.contentPath),
      pack, projection, resolveArtifact });
    for (const [kind, pin] of Object.entries(auth.evidence)) {
      const record = json(pin.path);
      record.subjectSha256 = subjectSha256;
      if (record.agentReview) {
        const review = json(record.agentReview.path);
        review.subjectSha256 = subjectSha256;
        record.agentReview.sha256 = put(record.agentReview.path, review);
      }
      if (kind === 'rights') record.creditsSha256 = assets.evidenceHashes.creditsSha256;
      if (kind.startsWith('reading-gloss-')) record.contentSha256 = assets.evidenceHashes.glossSha256;
      if (kind.startsWith('morphology-')) record.contentSha256 = assets.evidenceHashes.morphologySha256;
      if (kind.startsWith('dialogue-')) record.contentSha256 = assets.evidenceHashes.dialogueSha256;
      pin.sha256 = put(pin.path, record);
    }
    put('synthetic/authorization.json', auth);
    const request = { authorization: auth, resolveArtifact, buildSha256: buildFingerprint(root) };
    assert.deepEqual(evaluatePublicAuthorization(request).projection, projection);
    const bundle = await preparePublicPack(root);
    assert.deepEqual(bundle.sourceCredits, assets.credits);
    assert.equal(bundle.sourceCredits.formatChanges.length, 1);
    assert.ok(bundle.sourceCredits.entries.every(entry => !('rightsRecordId' in entry) && !('permittedUses' in entry)));
    assert.equal(assets.evidenceHashes.creditsSha256, files.find(f => f.name === 'credits.json').sha256);
    assert.deepEqual(bundle.localPractice.morphology, assets.morphology);
    assert.deepEqual(JSON.parse(bundle.assets[0].bytes), assets.projection);
    writeFileSync(path.join(root, dir + 'dialogue-practice.json'), '{}');
    assert.throws(() => evaluatePublicAuthorization(request), /candidate assets/);
    assert.throws(() => evaluatePublicAuthorization({ ...request, authorization: {
      ...auth, subject: { ...s, assetManifestSha256: 'a'.repeat(64) } } }), /stale artifact/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
