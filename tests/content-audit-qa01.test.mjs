import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import process from 'node:process';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { auditContentPack, auditStandaloneFiles, buildSelfTestReport, REPO_ROOT, standaloneExitCode, WORD_COUNT_POLICY } from '../tools/content-audit/audit.mjs';
import { canonicalChecksum, packContentChecksum } from '../scripts/canonical-content.mjs';
import { runArc03Conformance } from '../scripts/arc03-conformance.mjs';

const manifest = JSON.parse(readFileSync(path.join(REPO_ROOT, 'artifacts/QA-01/cases.json'), 'utf8'));
const sourceFixture = JSON.parse(readFileSync(path.join(REPO_ROOT, manifest.baseFixtures['1.2.0']), 'utf8')).pack;
const sha256 = (value) => createHash('sha256').update(value).digest('hex');

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function withChecksums(pack) {
  const entities = new Map([
    ['pack', new Map([[pack.packId, pack]])],
    ['arc', new Map((pack.arcs ?? []).map((item) => [item.id, item]))],
    ['edition', new Map((pack.editions ?? []).map((item) => [item.id, item]))],
    ['target', new Map((pack.targets ?? []).map((item) => [item.id, item]))],
    ['puzzle', new Map((pack.puzzleInstances ?? []).map((item) => [item.id, item]))],
    ['spark', new Map((pack.sparks ?? []).map((item) => [item.id, item]))],
    ['reviewPrompt', new Map((pack.reviewPrompts ?? []).map((item) => [item.id, item]))],
  ]);
  pack.contentVersions = pack.contentVersions.map((version) => {
    const subject = entities.get(version.entityType)?.get(version.entityId);
    if (!subject) return version;
    return { ...version, checksum: version.entityType === 'pack' ? packContentChecksum(pack) : canonicalChecksum(subject) };
  });
  return pack;
}

function ids(result) {
  return new Set(result.findings.map(({ id }) => id));
}

function audit(pack) {
  return auditContentPack({ pack: withChecksums(pack) });
}

function findingCount(result, id) {
  return result.findings.find((finding) => finding.id === id)?.count ?? 0;
}

function setAllSparkBodies(pack, wordCount) {
  const body = Array.from({ length: wordCount }, (_, index) => `kata${index + 1}`).join(' ');
  for (const spark of pack.sparks) {
    spark.body = body;
    for (const ref of pack.highlightRefs.filter(({ sparkId }) => sparkId === spark.id)) {
      ref.startOffset = 0;
      ref.endOffset = 1;
      ref.bodyChecksum = sha256(body);
    }
  }
  return pack;
}

function applyMutation(pack, mutation) {
  switch (mutation) {
    case 'remove-pack-version': delete pack.packVersion; break;
    case 'duplicate-target-id': pack.targets[1].id = pack.targets[0].id; break;
    case 'dangle-evidence-subject': pack.evidenceLinks[0].subjectId = 'missing-subject'; break;
    case 'reuse-evidence-link': pack.targets[1].evidenceLinkIds.push(pack.targets[0].evidenceLinkIds[0]); break;
    case 'remove-source-attribution': delete pack.sources[0].attributionText; break;
    case 'remove-permitted-use': pack.rightsRecords[0].permittedUses = []; break;
    case 'decompose-authored-text': pack.sparks[0].title = 'Cafe\u0301'; break;
    case 'overflow-highlight-span': pack.highlightRefs[0].endOffset = [...pack.sparks[0].body].length + 1; break;
    case 'orphan-highlight': pack.sparks[0].highlightRefIds[0] = 'missing-highlight'; break;
    case 'stale-highlight-checksum': pack.highlightRefs[0].bodyChecksum = '0'.repeat(64); break;
    case 'revoke-rights': pack.rightsRecords[0].status = 'revoked'; break;
    case 'reject-review': pack.editorialReviews[0].decision = 'reject'; break;
    case 'cross-reference-review': {
      pack.targets[0].editorialReviewIds ??= [];
      pack.targets[0].editorialReviewIds.push(pack.editorialReviews.at(-1).id);
      break;
    }
    case 'short-spark': setAllSparkBodies(pack, 179); break;
    case 'long-spark': setAllSparkBodies(pack, 251); break;
    case 'rebind-puzzle-template': {
      const puzzle = pack.puzzleInstances[0];
      const other = pack.templates.find(({ id }) => id !== puzzle.templateRef.id);
      puzzle.templateRef = { id: other.id, version: other.version };
      break;
    }
    case 'reuse-rights-record': pack.sources[1].rightsRecordIds.push(pack.rightsRecords[0].id); break;
    case 'duplicate-eligible-rights': {
      const right = pack.rightsRecords[0];
      const duplicate = pack.rightsRecords[1];
      pack.sources[1].rightsRecordIds = pack.sources[1].rightsRecordIds.filter((id) => id !== duplicate.id);
      pack.sources[0].rightsRecordIds.push(duplicate.id);
      duplicate.subjectId = right.subjectId;
      right.status = 'eligible';
      duplicate.status = 'eligible';
      break;
    }
    case 'duplicate-entity-version': {
      const version = pack.contentVersions.find(({ entityType }) => entityType !== 'pack');
      pack.contentVersions.push({ ...version, id: 'duplicate-content-version' });
      break;
    }
    default: throw new Error(`Unknown QA-01 mutation ${mutation}.`);
  }
  return withChecksums(pack);
}

test('QA-01 deterministic report pins all schema generations and ARC-03 vectors', () => {
  const report = buildSelfTestReport();
  const expected = JSON.parse(readFileSync(path.join(REPO_ROOT, 'artifacts/QA-01/expected-report.json'), 'utf8'));
  assert.deepEqual(report, expected);
  assert.equal(report.schemaCases.length, 3);
  assert.equal(report.schemaCases.every(({ structuralStatus }) => structuralStatus === 'pass'), true);
  assert.equal(report.arc03.responseCases, manifest.scope.arc03ResponseCaseCount);
});

test('accepted schema fixtures report structural validation separately from release blockers', () => {
  for (const [version, fixturePath] of Object.entries(manifest.baseFixtures)) {
    const fixture = JSON.parse(readFileSync(path.join(REPO_ROOT, fixturePath), 'utf8'));
    const result = auditContentPack({ pack: fixture.pack, learnerProjection: fixture.learnerProjection });
    assert.equal(result.structuralStatus, 'pass', version);
    assert.equal(result.candidateStatus, 'blocked', version);
    assert.ok(result.blockerIds.includes('RIGHTS-STATUS-001'), version);
    assert.ok(result.blockerIds.includes('REVIEW-STATUS-001'), version);
  }
});

for (const scenario of manifest.negativeCases) {
  test(`QA-01 finding is stable: ${scenario.id}`, () => {
    const pack = applyMutation(clone(sourceFixture), scenario.mutation);
    assert.ok(ids(audit(pack)).has(scenario.expectedFinding), scenario.expectedFinding);
  });
}

test('Spark word bounds count Unicode tokens consistently at both inclusive edges', () => {
  assert.deepEqual(WORD_COUNT_POLICY, { min: 180, max: 250, unit: 'unicode-word-token-v1' });
  for (const count of [180, 250]) {
    const result = audit(setAllSparkBodies(clone(sourceFixture), count));
    assert.equal(findingCount(result, 'WORDCOUNT-SPARK-001'), 0, `${count} words`);
  }
});

test('highlight offsets count Unicode scalar values, including supplementary characters', () => {
  const pack = clone(sourceFixture);
  const spark = pack.sparks[0];
  const ref = pack.highlightRefs.find(({ sparkId }) => sparkId === spark.id);
  spark.body = 'A😀 café';
  ref.startOffset = 1;
  ref.endOffset = 2;
  ref.bodyChecksum = sha256(spark.body);
  const result = audit(pack);
  assert.equal(findingCount(result, 'GRAPH-HIGHLIGHT-001'), 0);
});

test('multiple non-current historical rights records for one subject remain representable', () => {
  const pack = clone(sourceFixture);
  const source = pack.sources[0];
  const previous = { ...pack.rightsRecords[0], id: 'historical-rights-record', status: 'expired', expiresAt: '2026-01-01' };
  pack.rightsRecords.push(previous);
  source.rightsRecordIds.push(previous.id);
  const result = audit(pack);
  assert.equal(findingCount(result, 'PROV-RIGHTS-MULTI-001'), 0);
  assert.ok(result.blockerIds.includes('RIGHTS-STATUS-001'));
});

test('ARC-03 conformance covers typed valid, rejected, unmatched and recovery cases', () => {
  const result = runArc03Conformance();
  assert.equal(result.templates, 4);
  assert.equal(result.cases, 25);
  assert.ok(result.outcomes.unmatched >= 14);
});

test('standalone source parsing reports duplicate keys, unsafe numbers, and malformed UTF-8', (t) => {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'bm-boleh-qa01-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const packPath = path.join(directory, 'pack.json');

  writeFileSync(packPath, '{"schemaVersion":"1.2.0","schemaVersion":"1.2.0"}');
  assert.ok(ids(auditStandaloneFiles({ packPath }).result).has('CONTENT-JSON-DUPLICATE-KEY-001'));

  writeFileSync(packPath, '{"schemaVersion":"1.2.0","portable":9007199254740993}');
  assert.ok(ids(auditStandaloneFiles({ packPath }).result).has('CONTENT-NUMBER-001'));

  writeFileSync(packPath, Buffer.from([0x7b, 0x22, 0x78, 0x22, 0x3a, 0xff, 0x7d]));
  assert.ok(ids(auditStandaloneFiles({ packPath }).result).has('CONTENT-UTF8-001'));
});

test('standalone audit accepts separate exact pack, projection, and evaluator inputs', (t) => {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'bm-boleh-qa01-files-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const sourcePath = path.join(REPO_ROOT, manifest.baseFixtures['1.2.0']);
  const fixture = JSON.parse(readFileSync(sourcePath, 'utf8'));
  const evaluatorPath = path.resolve(path.dirname(sourcePath), fixture.evaluationManifestFile);
  const packPath = path.join(directory, 'pack.json');
  const projectionPath = path.join(directory, 'projection.json');
  const evaluatorOutputPath = path.join(directory, 'evaluator.json');
  writeFileSync(packPath, JSON.stringify(fixture.pack));
  writeFileSync(projectionPath, JSON.stringify(fixture.learnerProjection));
  writeFileSync(evaluatorOutputPath, readFileSync(evaluatorPath));
  const result = auditStandaloneFiles({ packPath, projectionPath, evaluatorPath: evaluatorOutputPath });
  assert.equal(result.result.structuralStatus, 'pass');
  assert.equal(standaloneExitCode(result.result), 2);
  assert.equal(result.files.length, 3);
  assert.ok(result.result.blockerIds.includes('RIGHTS-STATUS-001'));

  const cliPath = path.join(REPO_ROOT, 'tools/content-audit/cli.mjs');
  const blockedRun = spawnSync(process.execPath, [cliPath, '--pack', packPath], { encoding: 'utf8' });
  assert.equal(blockedRun.status, 2, blockedRun.stderr);
  const invalidPack = { ...fixture.pack };
  delete invalidPack.packVersion;
  const invalidPackPath = path.join(directory, 'invalid-pack.json');
  writeFileSync(invalidPackPath, JSON.stringify(invalidPack));
  const invalidRun = spawnSync(process.execPath, [cliPath, '--pack', invalidPackPath], { encoding: 'utf8' });
  assert.equal(invalidRun.status, 1, invalidRun.stderr);
});

test('standalone exit codes distinguish structural failure from candidate blockers', () => {
  assert.equal(standaloneExitCode({ structuralStatus: 'fail', candidateStatus: 'blocked' }), 1);
  assert.equal(standaloneExitCode({ structuralStatus: 'pass', candidateStatus: 'blocked' }), 2);
  assert.equal(standaloneExitCode({ structuralStatus: 'pass', candidateStatus: 'recorded-fields-clear' }), 0);
});

test('malformed collection shapes return stable schema findings without throwing', () => {
  const result = auditContentPack({
    pack: {
      schemaVersion: '1.2.0',
      sources: 'not-an-array',
      rightsRecords: [null],
      editorialReviews: [null],
      evidenceLinks: [null],
      sparks: [null],
    },
  });
  assert.ok(ids(result).has('SCHEMA-001'));
});
