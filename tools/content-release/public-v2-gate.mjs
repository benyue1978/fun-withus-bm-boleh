import { createHash } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import { auditContentPack, REPO_ROOT } from '../content-audit/public-v1.3.mjs';
import { projectLearnerPack } from '../../scripts/public-contract-v1.3.mjs';
import { buildEvaluationManifest } from '../../scripts/public-contract-v1.3.mjs';

export const REQUIRED_LENSES = Object.freeze([
  'language-source-evidence', 'static-graph-answer-integrity', 'temporal-release-review-state',
  'learner-journey-transfer-recovery', 'process-portable-handoff',
]);
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const nonempty = (value) => typeof value === 'string' && value.trim().length > 0;
const schemaPath = 'content/reviews/review-report.v2.schema.json';
const validate = new Ajv2020({ allErrors: true }).compile(JSON.parse(readFileSync(path.join(REPO_ROOT, schemaPath))));
const forbidden = new Set([
  'editorialReviewIds', 'editorialReviews', 'rightsRecords', 'sources', 'evidenceLinks',
  'reviewer', 'author', 'actorId', 'roleId', 'runId', 'reviewStatus', 'releaseEligibility',
  'eligibility', 'verdict', 'findings', 'lenses', 'answerVariants', 'responseRoutes',
  'reviewReport', 'workflow', 'releaseStatus', 'qualifiedMalayEditor',
]);
export function assertCleanProjection(value) {
  if (Array.isArray(value)) { value.forEach(assertCleanProjection); return; }
  if (value && typeof value === 'object') for (const [key, child] of Object.entries(value)) {
    if (forbidden.has(key)) throw new Error('PROJECTION-WORKFLOW-001');
    assertCleanProjection(child);
  }
}

// Bindings are a separately supplied release request. Revisions are recorded assertions;
// hashes verify bytes, and this portable gate does not attest Git history or actor identity.
export function repositoryResolver(bindings, root = REPO_ROOT) {
  const base = realpathSync(root);
  return (relative) => {
    if (!nonempty(relative) || path.isAbsolute(relative) || relative.split(/[\\/]/).includes('..')) throw new Error('Unsafe path');
    const full = realpathSync(path.join(base, relative));
    if (!full.startsWith(base + path.sep)) throw new Error('Unsafe path');
    return { bytes: readFileSync(full), revision: bindings[relative] };
  };
}

export function evaluateRelease({ report, resolveArtifact, sourceIssue, observedHandoff, editorEvidence = null }) {
  const codes = new Set();
  const fail = (code) => codes.add(code);
  for (const lens of REQUIRED_LENSES) {
    if (!Array.isArray(report?.lenses) || !report.lenses.some((item) => item?.lensId === lens)) fail('LENS-MISSING:' + lens);
  }
  if (!nonempty(report?.sourceIssue) || report.sourceIssue !== sourceIssue) fail('SOURCE-ISSUE-MISSING');
  if (!Array.isArray(report?.dependencies) || !report.dependencies.length ||
      !Array.isArray(report?.artifactPaths) || !report.artifactPaths.length) fail('HANDOFF-MISSING');
  if (!validate(report)) fail('REPORT-MALFORMED');
  if (codes.size) return { status: 'blocked', codes: [...codes].sort(), projection: null };
  // Observations are supplied by the separately pinned coordinator bindings.
  const readObservation = pin => {
    try {
      if (!pin || !nonempty(pin.path) || !/^[a-f0-9]{64}$/.test(pin.sha256) ||
          !/^[a-f0-9]{40}$/.test(pin.revision)) throw new Error();
      const artifact = resolveArtifact(pin.path);
      if (hash(artifact.bytes) !== pin.sha256 || artifact.revision !== pin.revision) throw new Error();
      return JSON.parse(artifact.bytes);
    } catch { fail('OBSERVATION-STALE'); return null; }
  };
  if (observedHandoff?.reportSha256 !== hash(JSON.stringify(report))) fail('REPORT-BINDING');
  const observations = [];
  for (const [kind, roleId] of [['author', 'content-author'], ['reviewer', 'content-review']]) {
    const trace = readObservation(observedHandoff?.[kind]);
    const actor = report[kind];
    if (!trace || trace.formatVersion !== 1 || trace.kind !== kind || trace.actorId !== actor.actorId ||
        actor.roleId !== roleId || trace.roleId !== roleId || trace.sourceIssue !== sourceIssue ||
        trace.contentSha256 !== report.content.sha256 || trace.reportSha256 !== observedHandoff?.reportSha256 ||
        !/^[a-f0-9]{64}$/.test(trace.reportSha256) || !nonempty(trace.observedBy) ||
        !nonempty(trace.observation) || trace.runId !== null || trace.runIdAvailability !== 'unavailable')
      fail('OBSERVATION-BINDING');
    const artifact = readObservation(trace?.artifact);
    if (!artifact || artifact.formatVersion !== 1 || artifact.kind !== kind ||
        artifact.actorId !== actor.actorId || artifact.roleId !== roleId ||
        artifact.sourceIssue !== sourceIssue || artifact.contentSha256 !== report.content.sha256 ||
        artifact.reportSha256 !== observedHandoff?.reportSha256 || !artifact.evidence)
      fail('OBSERVATION-BINDING');
    const evidence = readObservation(artifact?.evidence);
    if (!evidence || evidence.formatVersion !== 1 || evidence.kind !== kind ||
        evidence.actorId !== actor.actorId || evidence.roleId !== roleId ||
        evidence.sourceIssue !== sourceIssue || evidence.contentSha256 !== report.content.sha256 ||
        evidence.reportSha256 !== observedHandoff?.reportSha256 || !nonempty(evidence.description) ||
        (kind === 'reviewer' && (evidence.verdict !== report.verdict ||
          JSON.stringify(evidence.lenses) !== JSON.stringify(report.lenses.map(l => l.lensId)) ||
          JSON.stringify(evidence.findings) !== JSON.stringify(report.findings.map(f => ({
            id: f.id, severity: f.severity, disposition: f.disposition, recheck: f.recheck
          })))))) fail('OBSERVATION-EVIDENCE');
    observations.push({ trace, artifact });
  }
  const [authorObservation, reviewerObservation] = observations;
  if (!authorObservation.trace || !reviewerObservation.trace ||
      authorObservation.trace.observedBy !== reviewerObservation.trace.observedBy ||
      [report.author.actorId.trim(), report.reviewer.actorId.trim()].includes(authorObservation.trace.observedBy?.trim()) ||
      observedHandoff?.author?.sha256 === observedHandoff?.reviewer?.sha256 ||
      authorObservation.trace.artifact?.sha256 === reviewerObservation.trace.artifact?.sha256 ||
      authorObservation.artifact?.evidence?.sha256 === reviewerObservation.artifact?.evidence?.sha256)
    fail('OBSERVATION-SEPARATION');
  if (!nonempty(report.author.actorId) || !nonempty(report.reviewer.actorId) ||
      report.author.actorId.trim() === report.reviewer.actorId.trim()) fail('SELF-REVIEW');
  if (!/^https:\/\/github\.com\/[^/]+\/[^/]+\/issues\/[1-9]\d*$/.test(report.sourceIssue) ||
      report.sourceIssue !== sourceIssue) fail('SOURCE-ISSUE-MISSING');
  if (!report.dependencies.length || !report.artifactPaths.includes(report.content.path) ||
      report.dependencies.some((pin) => !report.artifactPaths.includes(pin.path))) fail('HANDOFF-MISSING');
  const read = (p) => { try { return resolveArtifact(p); } catch { return null; } };
  const content = read(report.content.path);
  if (!content || hash(content.bytes) !== report.content.sha256) fail('STALE-CONTENT');
  for (const [name, pin] of [['SCHEMA', report.schema], ['AUTHOR-SKILL', report.authorSkill], ['REVIEWER-SKILL', report.reviewerSkill]]) {
    const artifact = read(pin.path);
    const canonicalPath = name === 'AUTHOR-SKILL' ? 'skills/bm-boleh-content-author/SKILL.md'
      : name === 'REVIEWER-SKILL' ? 'skills/bm-boleh-content-review/SKILL.md' : null;
    if ((canonicalPath && pin.path !== canonicalPath) || !artifact || hash(artifact.bytes) !== pin.sha256 ||
        (pin.revision && pin.revision !== artifact.revision)) fail('STALE-' + name);
    if (pin.version && (!artifact || !artifact.bytes.toString().replaceAll('`', '').includes('Skill version: ' + pin.version))) fail('STALE-' + name);
  }
  for (const pin of report.dependencies) {
    const artifact = read(pin.path);
    if (!artifact) fail('DEPENDENCY-MISSING');
    else if (hash(artifact.bytes) !== pin.sha256 || artifact.revision !== pin.revision) fail('STALE-DEPENDENCY');
  }
  for (const p of report.artifactPaths) if (!read(p)) fail('ARTIFACT-MISSING');
  for (const lens of report.lenses) if (lens.result !== 'pass') fail('LENS-BLOCKED');
  const findings = new Map(report.findings.map((f) => [f.id, f]));
  if (findings.size !== report.findings.length) fail('FINDING-REFERENCE');
  for (const lens of report.lenses) for (const id of lens.findingIds) {
    if (findings.get(id)?.lensId !== lens.lensId) fail('FINDING-REFERENCE');
  }
  for (const f of report.findings) {
    if (!report.lenses.some((lens) => lens.lensId === f.lensId && lens.findingIds.includes(f.id))) fail('FINDING-REFERENCE');
    if ((f.severity === 'S1' || f.severity === 'S2') &&
      (f.disposition !== 'fixed' || f.recheck.result !== 'verified' ||
       !nonempty(f.recheck.actorId) || !nonempty(f.recheck.roleId) ||
       f.recheck.actorId.trim() !== report.reviewer.actorId.trim() ||
       f.recheck.roleId !== report.reviewer.roleId ||
       f.recheck.contentSha256 !== report.content.sha256 ||
       ['unassigned', 'none'].includes(f.fixReference.toLowerCase()))) fail('FINDING-BLOCKING');
  }
  if (report.verdict !== 'pass') fail('REVIEW-BLOCKED');
  let editorReview = { status: 'not-assessed' };
  if (editorEvidence !== null) {
    const evidence = read(editorEvidence.path);
    if (editorEvidence.qualification !== 'qualified-malay-editor' || !evidence ||
        hash(evidence.bytes) !== editorEvidence.sha256) fail('EDITOR-EVIDENCE-INVALID');
    else editorReview = { status: 'recorded-unverified', path: editorEvidence.path, sha256: editorEvidence.sha256 };
  }
  let projection = null;
  if (content) try {
    const pack = JSON.parse(content.bytes);
    const expectedSchema = 'content/schema/content.schema.v' + pack.schemaVersion + '.json';
    if (report.schema.path !== expectedSchema || report.content.schemaVersion !== pack.schemaVersion ||
        report.content.contentVersion !== pack.contentVersions.find((v) => v.entityType === 'pack')?.id) fail('STALE-SCHEMA');
    if (!Array.isArray(pack.rightsRecords) || !pack.rightsRecords.length) fail('RIGHTS-UNKNOWN');
    else for (const rights of pack.rightsRecords) {
      if (rights.status === 'revoked' || rights.revokedAt) fail('RIGHTS-REVOKED');
      else if (rights.status !== 'eligible' || !rights.permittedUses?.includes('learner-projection') || !rights.permittedUses.includes('public-distribution') || rights.expiresAt) fail('RIGHTS-UNKNOWN');
    }
    projection = projectLearnerPack(pack);
    const evaluationManifest = buildEvaluationManifest(pack);
    const audit = auditContentPack({ pack, learnerProjection: projection, evaluationManifest });
    if (audit.structuralStatus !== 'pass' || audit.candidateStatus !== 'recorded-fields-clear') fail('GRAPH-AUDIT-FAILED');
    try { assertCleanProjection(projection); } catch { fail('PROJECTION-WORKFLOW-001'); }
  } catch { fail('GRAPH-AUDIT-FAILED'); }
  if (codes.size) return { status: 'blocked', codes: [...codes].sort(), projection: null };
  return { status: 'release-eligible', codes: [], editorReview, projection };
}
