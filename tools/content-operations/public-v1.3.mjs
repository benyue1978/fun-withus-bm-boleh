import { createHash } from 'node:crypto';
import Ajv2020 from 'ajv/dist/2020.js';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';
import { isDeepStrictEqual } from 'node:util';
import { evaluateRelease as evaluateLegacy, REQUIRED_LENSES, assertCleanProjection } from '../content-release/public-v1.3-gate.mjs';
import { evaluateRelease as evaluateObserved } from '../content-release/public-v2-gate.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const nonempty = s => typeof s === 'string' && s.trim().length > 0;
function requireThat(ok, code) { if (!ok) throw new Error(code); }
export function readArtifact(p) {
  requireThat(nonempty(p) && !path.isAbsolute(p) && !p.split(/[\\/]/).includes('..'), 'UNSAFE-PATH');
  const full = realpathSync(path.join(root, p));
  requireThat(full.startsWith(realpathSync(root) + path.sep), 'UNSAFE-PATH');
  return readFileSync(full);
}

const validateObservedReport = new Ajv2020({ allErrors: true }).compile(
  JSON.parse(readArtifact('content/reviews/review-report.v2.schema.json')));
const validateReport = new Ajv2020({ allErrors: true }).compile(
  JSON.parse(readArtifact('content/reviews/review-report.schema.json')));

// Recorded actor and dispatch assertions require external verification by the coordinator.
export function validatePublicRun(record, read = readArtifact) {
  return validatePublicRunVersion(record, read, false);
}

export function validatePublicRunVersion(record, read, observed) {
  const evaluateRelease = observed ? evaluateObserved : evaluateLegacy;
  const pin = p => {
    requireThat(p && nonempty(p.path) && /^[a-f0-9]{64}$/.test(p.sha256), 'PIN-MISSING');
    const bytes = read(p.path);
    requireThat(hash(bytes) === p.sha256, 'STALE-ARTIFACT');
    return bytes;
  };
  const json = p => JSON.parse(pin(p));
  requireThat(record.version === (observed ? '2.0.0' : '1.3.0'), 'VERSION');
  const issue = json(record.issue);
  requireThat(/^https:\/\/github\.com\/[^/]+\/[^/]+\/issues\/[1-9]\d*$/.test(issue.url) &&
    nonempty(record.backlogId) && issue.body?.split(/\s+/).includes(record.backlogId), 'ISSUE');
  requireThat(nonempty(record.scope) && record.dependencies?.length && record.dependencies.every(d => {
    pin(d); return nonempty(d.revision);
  }), 'DEPENDENCIES');
  const contract = JSON.parse(read('tools/content-operations/public-v1.3-contract.json'));
  requireThat(contract.version === '1.3.0' && contract.dependencies.every(d =>
    record.dependencies.some(p => p.path === d.path && p.sha256 === d.sha256 && p.revision === d.revision)),
  'DEPENDENCY-REVISION');
  if (observed) requireThat(['content/reviews/review-report.v2.schema.json',
    'tools/content-release/public-v2-gate.mjs'].every(p => record.dependencies.some(d => d.path === p)), 'DEPENDENCIES');
  const requiredPaths = ['content/schema/content.schema.v1.3.0.json',
    'skills/bm-boleh-content-author/SKILL.md', 'skills/bm-boleh-content-review/SKILL.md'];
  requireThat(requiredPaths.every(p => record.dependencies.some(d => d.path === p)), 'DEPENDENCIES');
  const events = record.events?.map(json);
  requireThat(events && (events.length === 2 || events.length === 4), 'EVENTS');
  const stages = events.length === 2 ? ['author', 'review'] : ['author', 'review', 'fix', 'recheck'];
  for (const [i, e] of events.entries()) {
    requireThat(e.stage === stages[i] && nonempty(e.actorId) && nonempty(e.dispatchId) &&
      e.dispatchEvidence && (observed ? e.runId === null && e.runIdAvailability === 'unavailable' : nonempty(e.runId)) &&
      e.roleId === (i % 2 === 0 ? 'content-author' : 'content-review'), 'ACTOR-EVIDENCE');
    requireThat(e.scope === record.scope && e.inputs?.length && e.outputs?.length, 'HANDOFF');
    [...e.inputs, ...e.outputs].forEach(pin);
    const dispatch = json(e.dispatchEvidence);
    requireThat(dispatch.actorId === e.actorId && dispatch.dispatchId === e.dispatchId &&
      dispatch.roleId === e.roleId && dispatch.runId === e.runId &&
      (!observed || dispatch.runIdAvailability === 'unavailable') && dispatch.scope === record.scope &&
      nonempty(dispatch.evidenceSource), 'DISPATCH-BINDING');
  }
  const [author, review, fix, recheck] = events;
  const includes = (list, p) => list.some(x => x.path === p.path && x.sha256 === p.sha256);
  const separate = (a, b) => a.actorId.trim() !== b.actorId.trim() && a.dispatchId !== b.dispatchId;
  requireThat(separate(author, review), 'SELF-REVIEW');
  requireThat(includes(author.inputs, record.issue), 'ISSUE-BINDING');
  let content = author.outputs[0];
  function checkReview(e, subject) {
    requireThat(includes(e.inputs, subject) && e.reviewedHash === subject.sha256, 'REVIEW-BINDING');
    const report = json(e.outputs[0]);
    requireThat(report.content?.path === subject.path && report.content.sha256 === subject.sha256 &&
      (observed ? validateObservedReport(report) : validateReport(report)) && report.scope === record.scope && report.sourceIssue === issue.url && report.author?.actorId === author.actorId &&
      report.author.roleId === author.roleId && report.author.runId === author.runId &&
      report.reviewer?.actorId === e.actorId && report.reviewer.roleId === e.roleId &&
      report.reviewer.runId === e.runId && report.content.schemaVersion === '1.3.0', 'REPORT-BINDING');
    requireThat(Array.isArray(report.lenses) && report.lenses.length === REQUIRED_LENSES.length &&
      REQUIRED_LENSES.every(l => report.lenses.filter(x => x.lensId === l).length === 1), 'LENSES');
    for (const p of [report.schema, report.authorSkill, report.reviewerSkill, ...report.dependencies]) {
      requireThat(record.dependencies.some(d => d.path === p.path && d.sha256 === p.sha256), 'REPORT-DEPENDENCY');
    }
    return report;
  }
  const initial = checkReview(review, content);
  let report = initial;
  if (fix) {
    requireThat(fix.actorId === author.actorId && separate(author, recheck) &&
      includes(fix.inputs, content) && includes(fix.inputs, review.outputs[0]) &&
      fix.outputs[0].sha256 !== content.sha256, 'FIX-BINDING');
    content = fix.outputs[0];
    report = checkReview(recheck, content);
    for (const f of initial.findings) {
      const resolved = report.findings.find(x => x.id === f.id);
      const severity = { S1: 1, S2: 2, S3: 3 };
      requireThat(resolved && severity[resolved.severity] <= severity[f.severity] && (resolved.recheck?.result !== 'verified' ||
        (resolved.recheck.actorId === recheck.actorId && resolved.recheck.contentSha256 === content.sha256 &&
         nonempty(resolved.fixReference) && fix.findingIds?.includes(f.id))), 'RECHECK-BINDING');
    }
  }
  requireThat(record.content.path === content.path && record.content.sha256 === content.sha256 &&
    record.report.path === (recheck ?? review).outputs[0].path &&
    record.report.sha256 === (recheck ?? review).outputs[0].sha256, 'FINAL-BINDING');
  const pack = json(content);
  requireThat(pack.schemaVersion === '1.3.0', 'CONTENT-VERSION');
  requireThat(includes((fix ?? author).outputs, record.authorHandoff) &&
    includes((recheck ?? review).inputs, record.authorHandoff) &&
    includes((recheck ?? review).outputs, record.languageEvidence), 'EVIDENCE-HANDOFF');
  const handoff = json(record.authorHandoff);
  requireThat(handoff.contentSha256 === content.sha256 && handoff.actorId === author.actorId &&
    handoff.sourceIssue === issue.url && handoff.schemaVersion === '1.3.0' &&
    handoff.scope === record.scope && Array.isArray(handoff.sources) &&
    handoff.sources.length === pack.sources.length, 'AUTHOR-HANDOFF');
  requireThat(new Set(handoff.sources.map(s => s.sourceId)).size === pack.sources.length &&
    pack.sources.every(source => {
      const entry = handoff.sources.find(s => s.sourceId === source.id);
      const links = pack.evidenceLinks.filter(l => l.sourceId === source.id).map(l => l.id).sort();
      return entry && nonempty(entry.claimLimits) && nonempty(entry.attribution) &&
        isDeepStrictEqual([...entry.rightsRecordIds].sort(), [...source.rightsRecordIds].sort()) &&
        isDeepStrictEqual([...entry.evidenceLinkIds].sort(), links) &&
        entry.rightsRecordIds.every(id => pack.rightsRecords.some(r => r.id === id && r.subjectId === source.id));
    }), 'SOURCE-RIGHTS-BINDING');
  const resolveArtifact = p => {
    const d = [...record.dependencies, content].find(x => x.path === p);
    requireThat(d, 'UNBOUND-ARTIFACT');
    return { bytes: pin(d), revision: d.revision };
  };
  const result = evaluateRelease({ report, sourceIssue: issue.url, resolveArtifact,
    ...(observed ? { observedHandoff: record.observedHandoff } : {}),
    editorEvidence: record.editorEvidence ?? null });
  const language = json(record.languageEvidence);
  requireThat(language.contentSha256 === content.sha256 && nonempty(language.evidenceReference) &&
    ['supported', 'unverified'].includes(language.status), 'LANGUAGE-EVIDENCE');
  if (language.status !== 'supported') {
    result.status = 'blocked';
    result.codes = [...new Set([...result.codes, 'LANGUAGE-UNVERIFIED'])].sort();
    result.projection = null;
  }
  if (result.projection) {
    assertCleanProjection(result.projection);
    requireThat(record.projection && isDeepStrictEqual(json(record.projection), result.projection), 'PROJECTION');
  } else requireThat(!record.projection, 'BLOCKED-PROJECTION');
  requireThat(record.status === result.status && isDeepStrictEqual(json(record.gate), {
    status: result.status, codes: result.codes,
  }), 'GATE-EVIDENCE');
  return result;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const record = JSON.parse(readArtifact(process.argv[2]));
    const result = record.version === '2.0.0' ? validatePublicRunVersion(record, readArtifact, true) : validatePublicRun(record);
    process.stdout.write(JSON.stringify({ status: result.status, codes: result.codes }) + '\n');
    if (result.status === 'blocked') process.exitCode = 2;
  } catch (error) { process.stderr.write('public-content-operations: blocked ' + error.message + '\n'); process.exitCode = 1; }
}
