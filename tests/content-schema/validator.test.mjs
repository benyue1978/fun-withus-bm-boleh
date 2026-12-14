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

  for (const relativePath of fixtures) {
    const fixture = JSON.parse(readFileSync(path.join(fixturesDir, relativePath), 'utf8'));
    const result = spawnSync('pnpm', ['schema:validate', '--', relativePath], {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, CI: '1' },
    });

    assert.equal(result.error, undefined, `${name}: ${result.error?.message}`);
    assert.equal(result.status, 0, `${relativePath}: ${result.stdout}${result.stderr}`);
    assert.match(result.stdout, new RegExp(`expected ${fixture.expected.pass ? 'pass' : 'fail'}, got ${fixture.expected.pass ? 'pass' : 'fail'}`));
    for (const errorId of fixture.expected.errorIds) {
      assert.match(`${result.stdout}${result.stderr}`, new RegExp(errorId), `${relativePath} should report ${errorId}`);
    }
  }
});
