import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => readFileSync(path);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('native AX 134 evidence binds its candidate and tools', () => {
  const evidence = JSON.parse(read('artifacts/QA-NATIVE-AX-04/evidence.json'));
  const manifestBytes = read('artifacts/LANG-FIX-04-BUILD/candidate/manifest.json');
  const manifest = JSON.parse(manifestBytes);
  assert.equal(evidence.candidate.manifestSha256, hash(manifestBytes));
  assert.equal(evidence.candidate.packVersion, manifest.packVersion);
  assert.equal(evidence.candidate.contentChecksum, manifest.contentChecksum);
  assert.equal(evidence.toolHashes.runner, hash(read('scripts/qa-native-ax-134.mjs')));
  assert.equal(evidence.toolHashes.nativeHelper, hash(read('tools/accessibility/native-ax.swift')));
  assert.equal(evidence.trusted, true);
  assert.ok(Object.values(evidence.checks).every(value => value === true));
  assert.equal(Object.keys(evidence.checks).length, 7);
  assert.ok(evidence.limitations.some(value => value.includes('No VoiceOver')));
});
