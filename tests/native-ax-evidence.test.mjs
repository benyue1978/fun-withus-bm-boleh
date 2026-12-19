import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => readFileSync(path);
const json = path => JSON.parse(read(path));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('recorded native AX evidence binds its tools and candidate', () => {
  const evidence = json('artifacts/QA-NATIVE-AX-01/evidence.json');
  assert.equal(evidence.tool, 'qa-native-ax');
  assert.equal(evidence.platform, 'macOS');
  assert.equal(evidence.trusted, true);
  assert.equal(evidence.toolHashes.runner, hash(read('scripts/qa-native-ax.mjs')));
  assert.equal(evidence.toolHashes.nativeHelper, hash(read('tools/accessibility/native-ax.swift')));
  const manifestPath = 'artifacts/LANG-FIX-03-BUILD/candidate/manifest.json';
  assert.equal(hash(read(manifestPath)), evidence.candidate.manifestSha256);
  const manifest = json(manifestPath);
  assert.equal(manifest.packVersion, evidence.candidate.packVersion);
  assert.equal(manifest.contentChecksum, evidence.candidate.contentChecksum);
  assert.deepEqual(evidence.checks, {
    checkButtonPress: true, continueButtonPresent: true, feedbackHeadingFocused: true,
    lessonHeading: true, radioPress: true, situationHeading: true, startButtonPress: true,
  });
  assert.ok(evidence.limitations.some(value => value.includes('No VoiceOver speech')));
});
