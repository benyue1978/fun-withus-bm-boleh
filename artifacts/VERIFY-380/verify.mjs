import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { readFileSync, writeFileSync } from 'node:fs';
import { assertCleanProjection } from '../../tools/content-release/gate.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const read = path => readFileSync(path);
const json = path => JSON.parse(read(path));
const runtimeRevision = '543739293a2d793edafe3525a82d19c95beef91d';
// The verified runtime inputs must still match the reviewed base revision.
execFileSync('git', ['diff', '--exit-code', runtimeRevision, '--', '.',
  ':(exclude)artifacts/VERIFY-380/**', ':(exclude)tests/browser/verify-380-corrected-glosses.spec.ts']);
const untracked = execFileSync('git', ['ls-files', '--others', '--exclude-standard', '-z'], { encoding: 'utf8' })
  .split('\0').filter(Boolean);
assert.deepEqual(untracked.filter(path => !path.startsWith('artifacts/VERIFY-380/')
  && path !== 'tests/browser/verify-380-corrected-glosses.spec.ts'), [], 'Unexpected untracked inputs');
const configPath = 'content/local-assembled-candidate.json';
const config = json(configPath);
assert.equal(hash(read(config.manifest)), config.sha256);
const manifest = json(config.manifest);
const files = manifest.files.map(file => {
  const path = 'artifacts/LANG-FIX-02-BUILD/candidate/' + file.name;
  assert.equal(hash(read(path)), file.sha256, path);
  return { path, sha256: file.sha256 };
});
const offlineBytes = read('dist/offline-manifest.json');
const offline = JSON.parse(offlineBytes);
assert.equal(offline.buildId, '543739293a2d');
assert.equal(offline.packFormat, 'learner-projection');
assert.equal(offline.packVersion, manifest.packVersion);
for (const file of offline.files)
  assert.equal(hash(read('dist/' + file.path)), file.sha256, file.path);
const projectionBytes = read('dist/' + offline.packPath);
const projection = JSON.parse(projectionBytes);
assertCleanProjection(projection);
assert.equal(hash(projectionBytes), hash(read('artifacts/LANG-FIX-02-BUILD/candidate/reviewed-projection.json')));
assert.equal(projection.contentVersionRef.checksum, manifest.contentChecksum);
const evaluatorHash = hash(read('artifacts/LANG-FIX-02-BUILD/candidate/evaluator.json'));
const evaluatorPath = 'content/learner/evaluator-' + evaluatorHash + '.json';
assert.ok(offline.files.some(file => file.path === evaluatorPath && file.sha256 === evaluatorHash));
const evaluatorBytes = read('dist/' + evaluatorPath);
assert.equal(hash(evaluatorBytes), evaluatorHash);
assert.equal(JSON.parse(evaluatorBytes).contentRef.checksum, manifest.contentChecksum);
assert.equal(projection.editions.length, 60);
assert.equal(projection.puzzles.length, 60);
assert.ok(projection.puzzles.every(puzzle => puzzle.steps.length === 8));
assert.equal(json('content/public-release.json').authorization, null);
assert.equal(json('content/production-launch.json').authorization, null);
const evidence = {
  issue: 380,
  runtimeRevision,
  configSha256: hash(read(configPath)),
  candidateManifestSha256: config.sha256,
  contentChecksum: manifest.contentChecksum,
  candidateFiles: files,
  buildId: offline.buildId,
  offlineManifestSha256: hash(offlineBytes),
  offlineFileCount: offline.files.length,
  projectionPath: offline.packPath,
  projectionSha256: hash(projectionBytes),
  evaluatorPath,
  evaluatorSha256: evaluatorHash,
  lessons: projection.editions.length,
  puzzleSteps: projection.puzzles.reduce((n, puzzle) => n + puzzle.steps.length, 0),
  highlights: projection.highlightRefs.length,
  browserSpecSha256: hash(read('tests/browser/verify-380-corrected-glosses.spec.ts')),
  publicReleaseConfigSha256: hash(read('content/public-release.json')),
  productionLaunchConfigSha256: hash(read('content/production-launch.json')),
  publicReleaseAuthorized: false,
};
const output = JSON.stringify(evidence, null, 2) + '\n';
const target = 'artifacts/VERIFY-380/evidence.json';
if (process.argv.includes('--write')) writeFileSync(target, output);
else assert.equal(read(target).toString(), output, 'Evidence differs from the verified build');
process.stdout.write('VERIFY-380 evidence verified\n');
