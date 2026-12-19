import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { applyPromptCorrections, buildLangFix04, SOURCE_MANIFEST_SHA } from '../scripts/build-lang-fix-04.mjs';
import { canonicalChecksum, packContentChecksum } from '../scripts/canonical-content.mjs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sourceDir = 'artifacts/LANG-FIX-03-BUILD/candidate';
const source = read(sourceDir + '/pack.json');
const candidate = buildLangFix04();

test('only the two prompts and their version records change', () => {
  assert.equal(hash(readFileSync(sourceDir + '/manifest.json')), SOURCE_MANIFEST_SHA);
  const expected = globalThis.structuredClone(source);
  const changes = [
    ['l01-puzzle', 'l01-step-4', 'Greet a visitor arriving at eight in the evening.', 'Which phrase means “good evening”?'],
    ['l43-puzzle', 'l43-step-2', 'Name the Saturday event.', 'Which word means “event” in general?'],
  ];
  for (const [puzzleId, stepId, before, after] of changes) {
    const puzzle = expected.puzzleInstances.find(p => p.id === puzzleId);
    const step = puzzle.steps.find(s => s.id === stepId);
    assert.equal(step.prompt, before);
    step.prompt = after;
    const record = expected.contentVersions.find(v => v.entityType === 'puzzle' && v.entityId === puzzleId);
    record.entityVersion = '1.3.4';
    record.checksum = canonicalChecksum(puzzle);
  }
  expected.packVersion = '1.3.4';
  const record = expected.contentVersions.find(v => v.entityType === 'pack' && v.entityId === expected.packId);
  record.id = 'candidate-pack-version-lang-fix-04';
  record.entityVersion = '1.3.4';
  record.checksum = packContentChecksum(expected);
  assert.deepEqual(candidate.pack, expected);
});

test('candidate projections and sidecars bind to new checksum', () => {
  const checksum = packContentChecksum(candidate.pack);
  assert.equal(candidate.metadata.contentChecksum, checksum);
  assert.equal(candidate.projection.contentVersionRef.checksum, checksum);
  assert.equal(candidate.reviewedProjection.contentVersionRef.checksum, checksum);
  assert.equal(candidate.evaluationManifest.contentRef.checksum, checksum);
  assert.equal(candidate.morphology.packChecksum, checksum);
  assert.equal(candidate.dialogue.packChecksum, checksum);
  assert.equal(candidate.credits.contentChecksum, checksum);
  assert.ok(candidate.wordChallenges.every(d => d.pack.checksum === checksum && d.pack.packVersion === '1.3.4'));
  assert.equal(candidate.audit.structuralStatus, 'pass');
});

test('stale source is rejected', () => {
  const stale = globalThis.structuredClone(source);
  stale.puzzleInstances[0].steps[0].prompt += ' changed';
  assert.throws(() => applyPromptCorrections(stale), /Stale correction source/);
});
