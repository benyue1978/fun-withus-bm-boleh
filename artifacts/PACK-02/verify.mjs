import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { evaluateRelease, repositoryResolver, assertCleanProjection } from '../../tools/content-release/gate.mjs';
import { prepareProductionPack } from '../../scripts/production-pack.mjs';

const read = p => readFileSync(p);
const json = p => JSON.parse(read(p));
const sha = b => createHash('sha256').update(b).digest('hex');
const config = json('content/runtime-candidate.json');
assert.equal(config.purpose, 'local-internal-draft-evaluation');
const report = json(config.releaseReport);
const bindings = json(config.releaseBindings);
assert.deepEqual(report.dependencies, json('artifacts/PACK-02/review-inputs.json'));
const resolveArtifact = repositoryResolver(bindings.revisions);
for (const pin of report.dependencies) {
  assert.equal(sha(read(pin.path)), pin.sha256, pin.path);
  assert.equal(bindings.revisions[pin.path], pin.revision, pin.path);
  if (process.argv.includes('--git')) {
    const bytes = execFileSync('git', ['show', pin.revision + ':' + pin.path], { maxBuffer: 32 * 1024 * 1024 });
    assert.equal(sha(bytes), pin.sha256, pin.path + ' Git revision');
  }
}
const request = { report, sourceIssue: bindings.sourceIssue, editorEvidence: bindings.editorEvidence, resolveArtifact };
const result = evaluateRelease(request);
assert.equal(result.status, 'release-eligible', result.codes.join(', '));
assert.equal(result.editorReview.status, 'not-assessed');
assertCleanProjection(result.projection);
const rights = json('artifacts/CNT-18/rights-scope.json');
assert.equal(rights.intendedUse, config.purpose);
assert.equal(rights.publicRelease, 'blocked');
assert.equal(rights.originalCopyPublicClearance, 'not-established');
assert(rights.originalMaterials.every(x => x.publicClearance === 'not-established'));

const self = globalThis.structuredClone(report);
self.reviewer.actorId = self.author.actorId;
assert(evaluateRelease({ ...request, report: self }).codes.includes('SELF-REVIEW'));
const stale = globalThis.structuredClone(report);
stale.content.sha256 = '0'.repeat(64);
assert(evaluateRelease({ ...request, report: stale }).codes.includes('STALE-CONTENT'));
const missingLens = globalThis.structuredClone(report);
missingLens.lenses.pop();
assert(evaluateRelease({ ...request, report: missingLens }).codes.some(c => c.startsWith('LENS-MISSING:')));
const altered = globalThis.structuredClone(JSON.parse(read(report.content.path)));
altered.rightsRecords[0].status = 'revoked';
const alteredBytes = Buffer.from(JSON.stringify(altered));
const revoked = globalThis.structuredClone(report);
revoked.content.sha256 = sha(alteredBytes);
assert(evaluateRelease({ ...request, report: revoked, resolveArtifact: p =>
  p === report.content.path ? { bytes: alteredBytes, revision: bindings.revisions[p] } : resolveArtifact(p)
}).codes.includes('RIGHTS-REVOKED'));

const previous = process.env.VERCEL_ENV;
try {
  process.env.VERCEL_ENV = 'production';
  await assert.rejects(prepareProductionPack(process.cwd()), /not authorized for Vercel Production/);
} finally {
  if (previous === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = previous;
}
const bundle = await prepareProductionPack(process.cwd());
assert.equal(bundle.metadata.packId, 'bm-boleh-malay-30');
assert.equal(bundle.metadata.packVersion, '1.0.0');
assert.equal(bundle.metadata.contentChecksum, '6b74f41a1faacd11653f0b2594d447f41b79b3dc9378620db25ef68c8dcdd732');
for (const asset of bundle.assets) assert.equal(sha(asset.bytes), asset.sha256, asset.path);

if (process.argv.includes('--dist')) {
  const dir = process.env.BM_BUILD_DIR ?? 'dist';
  const manifest = json(dir + '/offline-manifest.json');
  assert.equal(manifest.packFormat, 'learner-projection');
  assert.equal(manifest.packId, bundle.metadata.packId);
  assert.equal(manifest.packVersion, bundle.metadata.packVersion);
  assert.equal(manifest.packPath, bundle.metadata.projection.path);
  assert(!manifest.files.some(f => /smoke-pack|offline-example|cnt-18|internal-v1/.test(f.path)));
  for (const file of manifest.files) assert.equal(sha(read(dir + '/' + file.path)), file.sha256, file.path);
  for (const asset of bundle.assets) {
    assert(manifest.files.some(f => f.path === asset.path && f.sha256 === asset.sha256), asset.path);
    assert.equal(sha(read(dir + '/' + asset.path)), asset.sha256, asset.path);
  }
}
console.log(JSON.stringify({ status: 'pass', contentSha256: report.content.sha256,
  dependencies: report.dependencies.length, projectionSha256: bundle.metadata.projection.sha256,
  evaluatorSha256: bundle.metadata.evaluator.sha256, publicRelease: rights.publicRelease,
  distVerified: process.argv.includes('--dist') }, null, 2));
