import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';

const base = 'artifacts/UI-05/captures';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('UI-05 captures bind their historical source and all responsive states', () => {
  const manifest = JSON.parse(readFileSync(base + '/manifest.json'));
  assert.equal(hash(readFileSync('artifacts/LANG-FIX-04-BUILD/candidate/manifest.json')), manifest.candidateManifestSha256);
  for (const source of manifest.sources) {
    const bytes = execFileSync('git', ['show', 'a7f7185a881528bf55eecc86e4ad3f762053988c:' + source.path]);
    assert.equal(hash(bytes), source.sha256, source.path);
  }
  const expected = new Set([1, 3, 4, 5, 57].flatMap(lesson => [320, 390, 768, 1440].map(width => 'l' + lesson + '-' + width + '.png')));
  for (const file of manifest.files) {
    assert.ok(expected.delete(file.path), 'Unexpected or duplicate capture: ' + file.path);
    const bytes = readFileSync(base + '/' + file.path);
    assert.equal(hash(bytes), file.sha256, file.path);
    assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), Number(file.path.match(/-(\d+)\.png$/)[1]));
  }
  assert.equal(expected.size, 0, 'Missing responsive captures');
});
