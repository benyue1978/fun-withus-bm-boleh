import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => readFileSync(path);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

test('native AX 05 evidence binds its source, candidate and tools', () => {
  const evidence = JSON.parse(read('artifacts/QA-NATIVE-AX-05/evidence.json'));
  const manifestBytes = read('artifacts/LANG-FIX-04-BUILD/candidate/manifest.json');
  const manifest = JSON.parse(manifestBytes);
  assert.equal(evidence.source.revision, 'b540be48b756f5e70d0be197ce219cc638966d47');
  assert.equal(evidence.source.tree, 'bf294359977681edd2f5231108c4c1ce16c9da74');
  assert.equal(evidence.source.buildId, evidence.source.revision.slice(0, 12));
  assert.equal(evidence.candidate.manifestSha256, hash(manifestBytes));
  assert.equal(evidence.candidate.packVersion, manifest.packVersion);
  assert.equal(evidence.candidate.contentChecksum, manifest.contentChecksum);
  assert.equal(evidence.toolHashes.runner, hash(read('scripts/qa-native-ax-05.mjs')));
  assert.equal(evidence.toolHashes.nativeHelper, hash(read('tools/accessibility/native-ax-05.swift')));
  assert.equal(evidence.trusted, true);
  const checks = ['lessonHeading', 'startButtonPress', 'situationHeading', 'lessonThemeHeading',
    'radioPress', 'checkButtonPress', 'feedbackHeadingFocused', 'continueButtonPress', 'nextQuestionHeading'];
  assert.deepEqual(Object.keys(evidence.checks).sort(), checks.sort());
  assert.ok(Object.values(evidence.checks).every(value => value === true));
  assert.ok(evidence.limitations.some(value => value.includes('No VoiceOver')));
});
