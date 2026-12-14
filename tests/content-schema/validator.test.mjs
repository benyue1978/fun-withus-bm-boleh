import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const fixturesDir = path.join(root, 'content/schema/fixtures');

function findFixtures(directory, prefix = '') {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const relative = path.join(prefix, entry.name);
    if (entry.isDirectory()) return findFixtures(path.join(directory, entry.name), relative);
    return /^(valid|invalid)-.*\.json$/.test(entry.name) ? [relative] : [];
  }).sort();
}

test('schema validation matches every fixture result and stable error ID', () => {
  const fixtures = findFixtures(fixturesDir);
  assert.ok(fixtures.length >= 2, 'positive and negative fixtures are required');
  const result = spawnSync('pnpm', ['schema:validate'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, CI: '1' },
  });

  assert.equal(result.error, undefined, result.error?.message);
  assert.equal(result.status, 0, `${result.stdout}${result.stderr}`);
  for (const relativePath of fixtures) {
    const fixture = JSON.parse(readFileSync(path.join(fixturesDir, relativePath), 'utf8'));
    assert.ok(result.stdout.includes(fixture.fixtureId), `${relativePath} was not included in schema validation output`);
  }
});

test('v1.1.0 answer keys stay in the evaluator artifact, outside the learner projection', () => {
  const fixturePath = path.join(fixturesDir, 'v1.1.0/valid-complete-pack.json');
  const fixture = JSON.parse(readFileSync(fixturePath, 'utf8'));
  const manifest = JSON.parse(readFileSync(path.join(path.dirname(fixturePath), fixture.evaluationManifestFile), 'utf8'));
  const projectedSteps = fixture.learnerProjection.puzzles.flatMap((puzzle) => puzzle.steps);
  const evaluatorSteps = manifest.puzzles.flatMap((puzzle) => puzzle.steps);

  assert.equal(projectedSteps.length, 150);
  assert.ok(projectedSteps.every((step) => !('acceptedResponses' in step) && !('answerVariants' in step)));
  assert.equal(evaluatorSteps.length, projectedSteps.length);
  assert.ok(evaluatorSteps.every((step) => step.acceptedResponses.length > 0));
  assert.equal(manifest.contentRef.packId, fixture.pack.packId);
  assert.equal(manifest.contentRef.packVersion, fixture.pack.packVersion);
});
