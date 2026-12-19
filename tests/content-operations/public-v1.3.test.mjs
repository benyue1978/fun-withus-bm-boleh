import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createPublicSchemaFixture } from '../../scripts/build-public-schema-fixture.mjs';
import { validateObservedPublicRun } from '../../tools/content-operations/public-v2.mjs';
import { evaluateRelease as evaluateObserved } from '../../tools/content-release/public-v2-gate.mjs';
import { validatePublicRun } from '../../tools/content-operations/public-v1.3.mjs';
import { evaluateRelease, REQUIRED_LENSES } from '../../tools/content-release/public-v1.3-gate.mjs';
import { canonicalChecksum, packContentChecksum } from '../../scripts/canonical-content.mjs';

const hash = b => createHash('sha256').update(b).digest('hex');
function fixture({ observed = false } = {}) {
  const files = new Map();
  const put = (path, value, revision = 'a'.repeat(40)) => {
    const bytes = Buffer.isBuffer(value) ? value : Buffer.from(JSON.stringify(value));
    files.set(path, bytes);
    return { path, sha256: hash(bytes), revision };
  };
  const read = p => {
    if (!files.has(p)) files.set(p, readFileSync(p));
    return files.get(p);
  };
  const dependencies = JSON.parse(read('tools/content-operations/public-v1.3-contract.json')).dependencies;
  const schema = dependencies[0], authorSkill = dependencies.find(d => d.path.includes('content-author/SKILL')),
    reviewerSkill = dependencies.find(d => d.path.includes('content-review/SKILL'));
  const { pack } = createPublicSchemaFixture();
  for (const r of pack.rightsRecords) { r.status = 'eligible'; r.permittedUses = ['learner-projection', 'public-distribution']; }
  for (const r of pack.editorialReviews) r.decision = 'approve';
  const reviewGroups = [['target', pack.targets], ['linguisticRecord', pack.linguisticRecords],
    ['spark', pack.sparks], ['reviewPrompt', pack.reviewPrompts],
    ['step', pack.puzzleInstances.flatMap(p => p.steps)],
    ['answerVariant', pack.puzzleInstances.flatMap(p => p.steps.flatMap(s => s.answerVariants))]];
  for (const [subjectType, subjects] of reviewGroups) for (const subject of subjects) {
    if (pack.editorialReviews.some(r => r.subjectType === subjectType && r.subjectId === subject.id)) continue;
    const id = subject.id + '-synthetic-review';
    pack.editorialReviews.push({ id, subjectType, subjectId: subject.id, locale: 'ms-MY',
      reviewerQualification: 'synthetic-agent-only', decision: 'approve', date: null, notes: 'Synthetic only.' });
    if (subject.editorialReviewIds) subject.editorialReviewIds.push(id);
  }
  const groups = { arc: pack.arcs, edition: pack.editions, target: pack.targets,
    puzzle: pack.puzzleInstances, spark: pack.sparks, reviewPrompt: pack.reviewPrompts };
  pack.contentVersions = pack.contentVersions.map(v => ({ ...v, checksum: v.entityType === 'pack'
    ? packContentChecksum(pack) : canonicalChecksum(groups[v.entityType].find(x => x.id === v.entityId)) }));
  const content = put('content.json', pack);
  const issue = put('issue.json', { url: 'https://github.com/example/project/issues/1', body: 'CONTENT-01' });
  const actor = { actorId: 'synthetic-author', roleId: 'content-author', runId: 'synthetic' };
  const reviewer = { actorId: 'synthetic-reviewer', roleId: 'content-review', runId: 'synthetic' };
  const skill = p => ({ path: p.path, sha256: p.sha256, version: '1.0.0' });
  const report = { reportVersion: '1.0.0', sourceIssue: 'https://github.com/example/project/issues/1',
    reviewIssue: 'https://github.com/example/project/issues/1', scope: 'Synthetic only',
    content: { path: content.path, sha256: content.sha256, schemaVersion: '1.3.0', contentVersion: pack.contentVersions.find(v => v.entityType === 'pack').id },
    author: actor, reviewer, schema, authorSkill: skill(authorSkill),
    reviewerSkill: skill(reviewerSkill), dependencies, artifactPaths: ['content.json', ...dependencies.map(d => d.path)],
    lenses: REQUIRED_LENSES.map(lensId => ({ lensId, result: 'pass', evidence: ['Synthetic test only'], findingIds: [] })),
    findings: [], verdict: 'pass', nextOwner: 'test', limits: ['Synthetic only'] };
  if (observed) {
    report.reportVersion = '2.0.0';
    for (const actor of [report.author, report.reviewer]) {
      actor.runId = null;
      actor.runIdAvailability = 'unavailable';
    }
  }
  const reportPin = put('report.json', report);
  const runDependencies = [...dependencies];
  let observedHandoff;
  if (observed) {
    const revision = 'a'.repeat(40);
    for (const p of ['content/reviews/review-report.v2.schema.json', 'tools/content-release/public-v2-gate.mjs'])
      runDependencies.push({ path: p, sha256: hash(read(p)), revision });
    const reportSha256 = hash(JSON.stringify(report));
    observedHandoff = { reportSha256 };
    for (const kind of ['author', 'reviewer']) {
      const actor = report[kind];
      const binding = { formatVersion: 1, kind, actorId: actor.actorId, roleId: actor.roleId,
        sourceIssue: report.sourceIssue, contentSha256: content.sha256, reportSha256 };
      const evidence = put(kind + '-evidence.json', { ...binding, description: 'Synthetic only',
        ...(kind === 'reviewer' ? { verdict: report.verdict, lenses: report.lenses.map(l => l.lensId), findings: [] } : {}) });
      const artifact = put(kind + '-artifact.json', { ...binding, evidence });
      const trace = put(kind + '-trace.json', { ...binding, artifact, runId: null,
        runIdAvailability: 'unavailable', observedBy: 'synthetic-coordinator', observation: 'Synthetic dispatch' });
      runDependencies.push(evidence, artifact, trace);
      observedHandoff[kind] = trace;
    }
  }
  function event(stage, who, inputs, outputs, extra = {}) {
    const dispatchId = stage + '-synthetic';
    const dispatchEvidence = put(stage + '-dispatch.json', { ...who, dispatchId, scope: 'Synthetic only', evidenceSource: 'Synthetic test' });
    return put(stage + '.json', { stage, scope: 'Synthetic only', ...who, dispatchId, dispatchEvidence, inputs, outputs, ...extra });
  }

  const resolveArtifact = p => ({ bytes: read(p), revision: observed
    ? runDependencies.find(d => d.path === p)?.revision : dependencies[0].revision });
  const result = (observed ? evaluateObserved : evaluateRelease)({ report, sourceIssue: report.sourceIssue, resolveArtifact, observedHandoff });
  const authorHandoff = put('author-handoff.json', { contentSha256: content.sha256, actorId: actor.actorId,
      sourceIssue: report.sourceIssue, schemaVersion: '1.3.0', scope: 'Synthetic only',
      sources: pack.sources.map(s => ({ sourceId: s.id, rightsRecordIds: s.rightsRecordIds,
        attribution: s.attributionText, claimLimits: 'Synthetic structural test only',
        evidenceLinkIds: pack.evidenceLinks.filter(l => l.sourceId === s.id).map(l => l.id) })) });
  const languageEvidence = put('language.json', { contentSha256: content.sha256, status: 'supported', evidenceReference: 'Synthetic only' });
  const events = [event('author', actor, [issue], [content, authorHandoff]),
    event('review', reviewer, [content, authorHandoff], [reportPin, languageEvidence], { reviewedHash: content.sha256 })];
  return { files, put, read, event, actor, reviewer, report, result, record: {
    version: observed ? '2.0.0' : '1.3.0', issue, backlogId: 'CONTENT-01', scope: 'Synthetic only', dependencies: runDependencies, events,
    ...(observed ? { observedHandoff } : {}),
    authorHandoff,
    content, report: reportPin, status: result.status, gate: put('gate.json', { status: result.status, codes: result.codes }),
    languageEvidence,
    projection: result.projection ? put('projection.json', result.projection) : null,
  } };
}
test('synthetic public handoff validates with distinct recorded actors', () => {
  const f = fixture();
  assert.equal(f.result.status, 'release-eligible', JSON.stringify(f.result.codes));
  assert.equal(validatePublicRun(f.record, f.read).status, 'release-eligible');
});
test('stale bytes and self review are rejected', () => {
  const f = fixture();
  f.files.set('content.json', Buffer.from('stale'));
  assert.throws(() => validatePublicRun(f.record, f.read), /STALE-ARTIFACT/);
  const g = fixture();
  const review = JSON.parse(g.read('review.json'));
  review.actorId = g.actor.actorId;
  review.dispatchEvidence = g.put('review-dispatch.json', { ...review, evidenceSource: 'Synthetic' });
  g.record.events[1] = g.put('review.json', review);
  assert.throws(() => validatePublicRun(g.record, g.read), /SELF-REVIEW/);
});
test('unverified language cannot produce a candidate projection', () => {
  const f = fixture();
  f.record.languageEvidence = f.put('language.json', { contentSha256: f.record.content.sha256,
    status: 'unverified', evidenceReference: 'Synthetic uncertainty' });
  const review = JSON.parse(f.read('review.json'));
  review.outputs[1] = f.record.languageEvidence;
  f.record.events[1] = f.put('review.json', review);
  assert.throws(() => validatePublicRun(f.record, f.read), /BLOCKED-PROJECTION/);
  f.record.projection = null;
  f.record.status = 'blocked';
  f.record.gate = f.put('gate.json', { status: 'blocked', codes: ['LANGUAGE-UNVERIFIED'] });
  assert.equal(validatePublicRun(f.record, f.read).status, 'blocked');
});
test('missing rights clearance blocks the public gate', () => {
  const f = fixture();
  const pack = JSON.parse(f.read('content.json'));
  pack.rightsRecords[0].status = 'unknown';
  const result = evaluateRelease({ report: { ...f.report, content: { ...f.report.content,
    sha256: hash(Buffer.from(JSON.stringify(pack))) } }, sourceIssue: f.report.sourceIssue,
    resolveArtifact: p => ({ bytes: p === 'content.json' ? Buffer.from(JSON.stringify(pack)) : f.read(p), revision: 'a'.repeat(40) }) });
  assert.equal(result.status, 'blocked');
  assert.ok(result.codes.includes('RIGHTS-UNKNOWN'));
  const observed = fixture({ observed: true });
  const internalPack = JSON.parse(observed.read('content.json'));
  internalPack.rightsRecords[0].permittedUses = ['learner-projection'];
  const bytes = Buffer.from(JSON.stringify(internalPack));
  const internalOnly = evaluateObserved({ report: { ...observed.report, content: {
    ...observed.report.content, sha256: hash(bytes) } }, sourceIssue: observed.report.sourceIssue,
    observedHandoff: observed.record.observedHandoff,
    resolveArtifact: p => ({ bytes: p === 'content.json' ? bytes : observed.read(p), revision: 'a'.repeat(40) }) });
  assert.ok(internalOnly.codes.includes('RIGHTS-UNKNOWN'));
});

test('substituted handoffs and mismatched scope cannot pass', () => {
  const f = fixture();
  const handoff = JSON.parse(f.read('author-handoff.json'));
  f.record.authorHandoff = f.put('replacement.json', { ...handoff, scope: 'Different scope' });
  assert.throws(() => validatePublicRun(f.record, f.read), /EVIDENCE-HANDOFF/);
  f.record.authorHandoff = { path: 'author-handoff.json', sha256: hash(f.read('author-handoff.json')) };
  f.record.scope = 'Different scope';
  assert.throws(() => validatePublicRun(f.record, f.read), /HANDOFF/);
  f.record.scope = 'Synthetic only';
  f.record.languageEvidence = f.put('replacement-language.json', { contentSha256: f.record.content.sha256,
    status: 'supported', evidenceReference: 'Substituted synthetic evidence' });
  assert.throws(() => validatePublicRun(f.record, f.read), /EVIDENCE-HANDOFF/);
});

test('coordinated scope substitution cannot rewrite dispatch scope', () => {
  const f = fixture();
  f.record.scope = 'Substituted scope';
  const handoff = JSON.parse(f.read('author-handoff.json'));
  f.record.authorHandoff = f.put('author-handoff.json', { ...handoff, scope: f.record.scope });
  const author = JSON.parse(f.read('author.json'));
  author.scope = f.record.scope;
  author.outputs[1] = f.record.authorHandoff;
  f.record.events[0] = f.put('author.json', author);
  const review = JSON.parse(f.read('review.json'));
  review.scope = f.record.scope;
  review.inputs[1] = f.record.authorHandoff;
  f.record.events[1] = f.put('review.json', review);
  assert.throws(() => validatePublicRun(f.record, f.read), /DISPATCH-BINDING/);
});

test('review scope cannot narrow the dispatched scope', () => {
  const f = fixture();
  const report = { ...f.report, scope: 'Only the first lesson' };
  const pin = f.put('report.json', report);
  const review = JSON.parse(f.read('review.json'));
  review.outputs[0] = pin;
  f.record.report = pin;
  f.record.events[1] = f.put('review.json', review);
  assert.throws(() => validatePublicRun(f.record, f.read), /REPORT-BINDING/);
});

test('initial reports must be complete and blocking severity cannot be downgraded', () => {
  const f = fixture();
  const bad = { ...f.report };
  delete bad.verdict;
  const badPin = f.put('report.json', bad);
  const review = JSON.parse(f.read('review.json'));
  review.outputs[0] = badPin;
  f.record.events[1] = f.put('review.json', review);
  const dummy = f.put('dummy.json', { synthetic: true });
  f.record.events.push(f.event('fix', f.actor, [f.record.content, badPin], [dummy], { findingIds: [] }),
    f.event('recheck', f.reviewer, [dummy], [badPin], { reviewedHash: dummy.sha256 }));
  assert.throws(() => validatePublicRun(f.record, f.read), /REPORT-BINDING/);

  const g = fixture();
  const finding = { id: 'F1', severity: 'S2', lensId: REQUIRED_LENSES[0], evidence: 'Synthetic issue',
    disposition: 'open', fixReference: 'pending', recheck: { actorId: g.reviewer.actorId,
      roleId: g.reviewer.roleId, result: 'pending', evidence: 'Synthetic', contentSha256: g.record.content.sha256 } };
  const initial = JSON.parse(JSON.stringify(g.report));
  initial.findings = [finding]; initial.lenses[0].findingIds = ['F1']; initial.lenses[0].result = 'blocked'; initial.verdict = 'blocked';
  const initialPin = g.put('report.json', initial);
  const firstReview = JSON.parse(g.read('review.json')); firstReview.outputs[0] = initialPin;
  g.record.events[1] = g.put('review.json', firstReview);
  const fixed = g.put('fixed.json', { ...JSON.parse(g.read('content.json')), packVersion: '1.3.1' });
  const final = JSON.parse(JSON.stringify(initial));
  final.content = { ...final.content, path: fixed.path, sha256: fixed.sha256 };
  final.findings[0] = { ...finding, severity: 'S3', disposition: 'fixed', fixReference: 'fix',
    recheck: { ...finding.recheck, result: 'verified', contentSha256: fixed.sha256 } };
  final.lenses[0].result = 'pass'; final.verdict = 'pass';
  const finalPin = g.put('final.json', final);
  g.record.events.push(g.event('fix', g.actor, [g.record.content, initialPin], [fixed], { findingIds: ['F1'] }),
    g.event('recheck', g.reviewer, [fixed], [finalPin], { reviewedHash: fixed.sha256 }));
  assert.throws(() => validatePublicRun(g.record, g.read), /RECHECK-BINDING/);
});

test('observed coordinator binds full-pack review and rejects invented run IDs and stale traces', () => {
  const f = fixture({ observed: true });
  assert.equal(f.result.status, 'release-eligible', JSON.stringify(f.result.codes));
  assert.equal(validateObservedPublicRun(f.record, f.read).status, 'release-eligible');
  const event = JSON.parse(f.read('review.json'));
  event.runId = 'invented';
  f.record.events[1] = f.put('review.json', event);
  assert.throws(() => validateObservedPublicRun(f.record, f.read), /ACTOR-EVIDENCE/);
  const g = fixture({ observed: true });
  g.files.set('reviewer-trace.json', Buffer.from('{}'));
  assert.throws(() => validateObservedPublicRun(g.record, g.read), /STALE-ARTIFACT/);
});
