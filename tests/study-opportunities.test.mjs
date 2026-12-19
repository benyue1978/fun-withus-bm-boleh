import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { bindStudyOpportunities, generateStudyOpportunities } from '../scripts/study-opportunities.mjs';

function fixture() {
  return {
    contentVersionRef: { id: 'version' },
    editions: [{ id: 'e1', puzzleInstanceId: 'p1' }, { id: 'e2', puzzleInstanceId: 'p2' }],
    puzzles: [
      { id: 'p1', steps: [{ id: 's1', targetId: 't1', prompt: 'Lesson context' }] },
      { id: 'p2', steps: [{ id: 's2', targetId: 't1', prompt: 'Lesson context' }] },
    ],
    reviewPrompts: [
      { id: 'a', targetId: 't1', introducedByEditionId: 'e1', transferContext: 'Lesson context', answerModel: 'A' },
      { id: 'b', targetId: 't1', introducedByEditionId: 'e1', transferContext: 'Transfer context', answerModel: 'B' },
    ],
  };
}

test('binds repeated targets once and binds exact scoring inputs', () => {
  const projection = fixture();
  const bindings = bindStudyOpportunities(projection, 'protocol-v1');
  assert.equal(bindings.length, 1);
  assert.deepEqual(Object.keys(bindings[0]), ['opportunityId', 'reviewPromptId', 'targetId', 'scoringRevision']);
  assert.equal(bindings[0].reviewPromptId, 'b');
  assert.deepEqual(bindStudyOpportunities(projection, 'protocol-v1'), bindings);
  projection.reviewPrompts[1].answerModel = 'Changed';
  assert.notEqual(bindStudyOpportunities(projection, 'protocol-v1')[0].scoringRevision, bindings[0].scoringRevision);
  assert.notEqual(bindStudyOpportunities(fixture(), 'protocol-v2')[0].scoringRevision, bindings[0].scoringRevision);
});

test('rejects duplicate IDs, absent alternate and ambiguous repeated mappings', () => {
  const duplicate = fixture();
  duplicate.reviewPrompts.push({ ...duplicate.reviewPrompts[0] });
  assert.throws(() => bindStudyOpportunities(duplicate, 'v1'), /Ambiguous review prompt/);
  const same = fixture();
  same.reviewPrompts[1].transferContext = '  lesson  context ';
  assert.throws(() => bindStudyOpportunities(same, 'v1'), /Missing or ambiguous/);
  const changed = fixture();
  changed.puzzles[1].steps[0].prompt = 'Transfer context';
  assert.throws(() => bindStudyOpportunities(changed, 'v1'), /Missing or ambiguous|Inconsistent/);
});

test('rejects a changed candidate pin before reading candidate artifacts', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'study-bind-'));
  try {
    mkdirSync(path.join(root, 'content'));
    writeFileSync(path.join(root, 'content/local-assembled-candidate.json'),
      JSON.stringify({ formatVersion: 1, purpose: 'local-internal-evaluation', sha256: '0'.repeat(64) }));
    assert.throws(() => generateStudyOpportunities(root), /Candidate configuration pin mismatch/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('pinned candidate binds 448 targets with separate unapproved audit metadata', () => {
  const result = generateStudyOpportunities(process.cwd());
  assert.equal(result.opportunityBindings.length, 448);
  assert.equal(new Set(result.opportunityBindings.map(b => b.reviewPromptId)).size, 448);
  assert.equal(result.audit.status, 'unapproved-internal-candidate');
  assert.equal(result.audit.targetCount, 448);
  assert.equal(result.audit.contextBindings.length, 448);
  assert.equal(result.audit.contextBindings.reduce((sum, b) => sum + b.lessonStepIds.length, 0), 480);
  assert.ok(result.audit.contextBindings.every(b => b.baselinePromptId !== b.reviewPromptId));
  assert.equal(result.audit.scoringFiles.length, 6);
  const revised = generateStudyOpportunities(process.cwd(), 'rubric-v2');
  assert.notEqual(revised.opportunityBindings[0].scoringRevision, result.opportunityBindings[0].scoringRevision);
  assert.throws(() => generateStudyOpportunities(process.cwd(), '../private'), /Invalid protocol revision/);
});
