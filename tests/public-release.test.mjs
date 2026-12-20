import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import process from 'node:process';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { selectLessonSupport, lessonSupportPaths } from '../scripts/select-lesson-support.ts';
import { canonicalChecksum, packContentChecksum } from '../scripts/canonical-content.mjs';
import { prepareRightsHistory } from '../scripts/rights-provenance.mjs';
import { readingGlossEvidenceHash } from '../scripts/reading-glosses.mjs';
import { validatePublicAuthorization, preparePublicPack, evaluatePublicAuthorization } from '../scripts/public-release.mjs';

const hash = value => createHash('sha256').update(value).digest('hex');
function fixture() {
  const files = new Map();
  const put = (path, value) => {
    const bytes = Buffer.from(JSON.stringify(value));
    files.set(path, bytes);
    return hash(bytes);
  };
  const skillPath = 'skills/bm-boleh-malay-editor/SKILL.md';
  const skillBytes = readFileSync(skillPath);
  files.set(skillPath, skillBytes);
  const morphologySha256 = put('content/morphology-practice.v1.json', { lessons: [{ editionId: 'l01' }] });
  const dialogueSha256 = put('content/dialogue-practice.v1.json', { lessons: [{ editionId: 'l01' }] });

  const glossFiles = ['artifacts/FB-02/coverage.json', 'artifacts/FB-02/review-decisions-01.json',
    'artifacts/FB-02/review-decisions-02.json'];
  glossFiles.forEach(file => put(file, { stories: [{ editionId: 'l01', spans: [{ id: 'l01-gloss-1' }] }] }));
  const glossSha256 = readingGlossEvidenceHash(glossFiles.map(file => files.get(file)));
  const before = { packId: 'synthetic', packVersion: '1.0.0', editions: [{ id: 'l01', puzzleInstanceId: 'l01-puzzle' }], puzzleInstances: [{ id: 'l01-puzzle', steps: [{ id: 'l01-step-1' }] }], sources: [{ id: 'source', title: 'synthetic only', creatorAttribution: 'synthetic',
    publisher: 'synthetic', canonicalUrl: 'https://example.org/source', usageMode: 'synthetic use',
    rightsRecordIds: ['right'] }], rightsRecords: [
    { id: 'right', subjectType: 'sourceRecord', subjectId: 'source', licenseOrConsent: 'synthetic',
      attribution: 'synthetic', status: 'eligible', permittedUses: ['learner-projection'] },
  ] };
  const pack = globalThis.structuredClone(before);
  pack.rightsRecords[0].permittedUses.push('public-distribution');
  const review = { formatVersion: 1, sourceChecksum: packContentChecksum(before), intendedUse: 'public-distribution',
    reviewer: { id: 'synthetic', role: 'rights-reviewer', qualification: 'agent-rights-reviewer' },
    records: [{ kind: 'rightsRecord', id: 'right', beforeSha256: canonicalChecksum(before.rightsRecords[0]),
      afterSha256: canonicalChecksum(pack.rightsRecords[0]), decision: 'approved',
      evidenceReference: 'grant', evidenceSha256: hash('synthetic only') },
    { kind: 'sourceRecord', id: 'source', beforeSha256: canonicalChecksum(before.sources[0]),
      afterSha256: canonicalChecksum(pack.sources[0]), decision: 'approved',
      evidenceReference: 'grant', evidenceSha256: hash('synthetic only') }] };
  const scaffoldSha256 = put('content/learner-copy/lesson-support.v1.json', {
    schemaVersion: 1, packId: pack.packId, packVersion: pack.packVersion,
    contentChecksum: packContentChecksum(pack), hints: {}, feedback: {},
    scaffolds: { 'l01-step-1': { clue: 'Look.', form: 'helo', formLocale: 'ms-MY',
      meaning: 'hello', meaningLocale: 'en', words: 1 } },
  });
  const contentSha256 = put('content', pack);
  files.set('grant', Buffer.from('synthetic only'));
  const baselineSha256 = put('baseline', before);
  put('content/rights-lineages.json', { formatVersion: 1, lineages: [{ workflow: 'synthetic-rights-revision',
    packId: before.packId, candidateVersion: before.packVersion, sourceRevision: 'a'.repeat(40), sourceChecksum: packContentChecksum(before),
    baselineArtifact: { path: 'baseline', sha256: baselineSha256, contentChecksum: packContentChecksum(before) } }] });
  const history = { ...prepareRightsHistory(before, pack, review, file => files.get(file), 'synthetic-rights-revision'), contentSha256 };
  const provenance = { path: 'history', sha256: put('history', history) };
  const creditsSha256 = put('src/assets/credits/public-credits.json', {
    packId: pack.packId, packVersion: pack.packVersion, contentChecksum: packContentChecksum(pack),
    entries: [{ title: 'synthetic only', creator: 'synthetic', publisher: 'synthetic', license: 'synthetic',
      attribution: 'synthetic', sourceUrl: 'https://example.org/source', licenseUrl: null, sourceIds: ['source'],
      rightsRecordId: 'right', scopeNotice: 'synthetic use', permittedUses: pack.rightsRecords[0].permittedUses }], formatChanges: [],
  });
  const subject = {
    contentPath: 'content', contentSha256,
    reportPath: 'report', reportSha256: put('report', {}),
    bindingsPath: 'bindings', bindingsSha256: put('bindings', {}),
    buildSha256: 'a'.repeat(64),
  };
  const subjectSha256 = hash(JSON.stringify([subject.contentPath, subject.contentSha256,
    subject.reportPath, subject.reportSha256, subject.bindingsPath, subject.bindingsSha256, subject.buildSha256]));
  const evidence = {};
  for (const kind of ['editorial', 'rights', 'pilot', 'privacy', 'qa', 'rollback', 'morphology-editorial', 'morphology-rights', 'dialogue-editorial', 'dialogue-rights', 'scaffold-editorial', 'scaffold-rights', 'reading-gloss-editorial', 'reading-gloss-rights']) {
    const record = { formatVersion: 1, kind, subjectSha256, decision: 'approved', authority: 'synthetic-test',
      provenanceSha256: provenance.sha256, creditsSha256, contentSha256: kind.startsWith('reading-gloss-') ? glossSha256 : kind.startsWith('scaffold-') ? scaffoldSha256 : kind.startsWith('dialogue-') ? dialogueSha256 : morphologySha256, qualification: 'qualified-malay-editor', scope: 'public-distribution', rollbackTarget: 'synthetic-previous' };
    if (kind === 'editorial' || kind.endsWith('-editorial')) {
      const reviewPath = 'synthetic-review-' + kind;
      record.qualification = 'agent-malay-editor';
      record.agentReview = { path: reviewPath, sha256: put(reviewPath, { formatVersion: 1, kind,
        subjectSha256, skillSha256: hash(skillBytes), decision: 'accepted',
        authorId: 'synthetic-author', reviewerId: 'synthetic-reviewer', total: 1, reviewed: 1, blockingFindings: 0, decisions: [{ id: kind === 'scaffold-editorial' ? 'l01-step-1' : kind === 'reading-gloss-editorial' ? 'l01-gloss-1' : 'l01', decision: 'accepted', blockingFindings: 0 }] }) };
    }
    evidence[kind] = { path: kind, sha256: put(kind, record) };
  }
  return { authorization: { formatVersion: 1, decision: 'approved', authority: 'synthetic-test',
    releaseId: 'synthetic-test', subject, evidence, provenance }, buildSha256: subject.buildSha256,
    resolveArtifact: path => files.has(path) ? { bytes: files.get(path) } : null, files, put };
}

test('synthetic authorization envelope binds all evidence and inputs', () => {
  assert.ok(validatePublicAuthorization(fixture()).content);
  // An envelope alone cannot bypass the content integrity gate.
  assert.throws(() => evaluatePublicAuthorization(fixture()), /content binding/);
});
test('pilot evidence is optional for public authorization', () => {
  const f = fixture();
  delete f.authorization.evidence.pilot;
  assert.ok(validatePublicAuthorization(f).content);
  f.authorization.evidence.pilot = { path: 'unavailable', sha256: 'invalid' };
  assert.ok(validatePublicAuthorization(f).content);
});
test('unapproved, stale and incomplete evidence fail closed', () => {
  for (const mutate of [
    f => { f.authorization = null; },
    f => { f.authorization.decision = 'pending'; },
    f => { f.buildSha256 = 'b'.repeat(64); },
    f => { f.files.delete('content'); },
    f => { f.files.set('report', Buffer.from('changed')); },
    f => { f.files.set('content/morphology-practice.v1.json', Buffer.from('changed')); },
    f => { delete f.authorization.evidence['morphology-rights']; },
    f => { delete f.authorization.evidence['dialogue-rights']; },
    f => { delete f.authorization.evidence['scaffold-rights']; },
    f => { delete f.authorization.evidence['reading-gloss-rights']; },
    f => { f.files.set('artifacts/FB-02/review-decisions-01.json', Buffer.from('changed')); },
    f => { f.files.set('content/learner-copy/lesson-support.v1.json', Buffer.from('changed')); },
    f => { f.files.set('content/dialogue-practice.v1.json', Buffer.from('changed')); },
    f => { f.files.delete('privacy'); },
    f => { f.authorization.provenance.sha256 = 'b'.repeat(64); },
    f => {
      const file = 'src/assets/credits/public-credits.json';
      const credits = JSON.parse(f.files.get(file));
      credits.entries[0].attribution = 'Changed synthetic attribution';
      f.put(file, credits);
    },
    f => { f.authorization.evidence.qa.sha256 = 'invalid'; },
    f => {
      const pin = f.authorization.evidence.editorial;
      const record = JSON.parse(f.files.get(pin.path));
      record.qualification = 'unqualified';
      pin.sha256 = f.put(pin.path, record);
    },
    f => {
      const pin = f.authorization.evidence.rollback;
      const record = JSON.parse(f.files.get(pin.path));
      record.subjectSha256 = 'b'.repeat(64);
      pin.sha256 = f.put(pin.path, record);
    },
  ]) {
    const f = fixture();
    mutate(f);
    assert.throws(() => validatePublicAuthorization(f), /Public release blocked/);
  }
});
test('editorial reviews require exact subject coverage and independent actors', () => {
  for (const kind of ['editorial', 'morphology-editorial', 'dialogue-editorial', 'scaffold-editorial', 'reading-gloss-editorial']) {
    for (const mutate of [
      review => { review.decisions = []; },
      review => { review.decisions[0].id = 'unknown'; },
      review => { review.decisions[0].decision = 'revise'; },
      review => { review.decisions[0].blockingFindings = 1; },
      review => { review.skillSha256 = 'b'.repeat(64); },
      review => { review.reviewerId = '  ' + review.authorId + ' '; },
      review => { review.decisions.push({ ...review.decisions[0] }); review.total++; review.reviewed++; },
    ]) {
      const f = fixture();
      const envelopePin = f.authorization.evidence[kind];
      const envelope = JSON.parse(f.files.get(envelopePin.path));
      const review = JSON.parse(f.files.get(envelope.agentReview.path));
      mutate(review);
      envelope.agentReview.sha256 = f.put(envelope.agentReview.path, review);
      envelopePin.sha256 = f.put(envelopePin.path, envelope);
      assert.throws(() => validatePublicAuthorization(f), /Public release blocked: invalid/);
    }
  }
});
test('invalid support schema and incomplete gloss span coverage are rejected', () => {
  const f = fixture();
  const path = 'content/learner-copy/lesson-support.v1.json';
  const support = JSON.parse(f.files.get(path));
  delete support.scaffolds['l01-step-1'].meaningLocale;
  f.put(path, support);
  assert.throws(() => validatePublicAuthorization(f), /invalid scaffold/);

  const g = fixture();
  const coverage = JSON.parse(g.files.get('artifacts/FB-02/coverage.json'));
  coverage.stories[0].spans.push({ id: 'l01-gloss-2' });
  g.put('artifacts/FB-02/coverage.json', coverage);
  // Rebind the gloss evidence hash so the coverage check is exercised.
  const pin = g.authorization.evidence['reading-gloss-editorial'];
  const envelope = JSON.parse(g.files.get(pin.path));
  envelope.contentSha256 = readingGlossEvidenceHash(['artifacts/FB-02/coverage.json',
    'artifacts/FB-02/review-decisions-01.json', 'artifacts/FB-02/review-decisions-02.json'].map(path => g.files.get(path)));
  pin.sha256 = g.put(pin.path, envelope);
  assert.throws(() => validatePublicAuthorization(g), /invalid reading-gloss-editorial/);
});
test('support selection is exact, unique and revision bound', () => {
  const files = new Map(lessonSupportPaths.map(path => [path, { bytes: readFileSync(path) }]));
  const old = JSON.parse(files.get(lessonSupportPaths[0]).bytes);
  const next = JSON.parse(files.get(lessonSupportPaths[1]).bytes);
  const read = path => files.get(path);
  for (const [index, data] of [old, next].entries()) {
    const selected = selectLessonSupport(data, read);
    assert.equal(selected.path, lessonSupportPaths[index]);
    assert.deepEqual(selected.bytes, files.get(selected.path).bytes);
  }
  assert.throws(() => selectLessonSupport({ ...next, contentChecksum: '0'.repeat(64) }, read), /No unique/);
  assert.throws(() => selectLessonSupport({ ...next, packVersion: old.packVersion }, read), /No unique/);
  files.set(lessonSupportPaths[0], files.get(lessonSupportPaths[1]));
  assert.throws(() => selectLessonSupport(next, read), /No unique/);
});
test('checked-in public build is disabled', async () => {
  await assert.rejects(preparePublicPack(process.cwd()), /Public release disabled/);
});
