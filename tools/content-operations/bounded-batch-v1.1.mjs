import { Buffer } from 'node:buffer';
import { URL } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { checkPack, checkUniqueIds } from '../../scripts/schema-validate-bounded-v1.mjs';
import { containsIllFormedUnicode } from '../../scripts/canonical-content.mjs';
import { validateBoundedBatch as validateLegacyBatch } from './bounded-batch-v1.mjs';
const countWords = value => [...value.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’‐‑‒–—-][\p{L}\p{M}\p{N}]+)*/gu)].length;

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const schema = JSON.parse(readFileSync(new URL('../../content/schema/content.schema.v1.3.0.json', import.meta.url)));
const boundedSchema = JSON.parse(JSON.stringify(schema));
for (const key of ['arcIds', 'editionIds', 'arcs', 'editions', 'targets', 'puzzleInstances', 'sparks', 'reviewPrompts']) {
  delete boundedSchema.properties[key].minItems;
  delete boundedSchema.properties[key].maxItems;
}
const validateEnvelope = new Ajv2020({ strict: false }).compile(JSON.parse(readFileSync(new URL('../../content/schema/bounded-batch.v1.1.0.schema.json', import.meta.url))));
const validatePack = new Ajv2020({ allErrors: true, strict: false }).compile(boundedSchema);
const nonempty = x => typeof x === 'string' && x.trim().length > 0;
const digest = x => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x);
const normalize = x => x.normalize('NFC').trim().replace(/\s+/gu, ' ').toLocaleLowerCase('en');

/** Internal structural validation only. read resolves pinned artifact bytes. */
export function validateBoundedBatch(batch, read, seen = new Set()) {
  const errors = [];
  const fail = (id, detail = '') => errors.push({ id, detail });
  const pin = p => {
    try {
      if (!p || !nonempty(p.path) || !digest(p.sha256) || !nonempty(p.revision)) throw new Error();
      const bytes = read(p.path);
      if (hash(bytes) !== p.sha256) throw new Error();
      return bytes;
    } catch { fail('BATCH-PIN', p?.path ?? 'missing'); return null; }
  };
  if (!validateEnvelope(batch)) { fail('BATCH-CONTRACT'); return { status: 'blocked', errors }; }
  if (!batch || batch.contractVersion !== '1.1.0' || !['daily', 'synthesis'].includes(batch.kind)
    || !nonempty(batch.scopeId) || !batch.pack || seen.has(batch.scopeId)) {
    fail('BATCH-CONTRACT'); return { status: 'blocked', errors };
  }
  const nextSeen = new Set([...seen, batch.scopeId]);
  const required = ['content/schema/content.schema.v1.3.0.json', 'skills/bm-boleh-content-author/SKILL.md',
    'skills/bm-boleh-content-review/SKILL.md', 'docs/curriculum/blueprint.md'];
  if (!Array.isArray(batch.dependencies) || !required.every(path => batch.dependencies.some(p => p.path === path)))
    fail('BATCH-DEPENDENCIES');
  for (const p of batch.dependencies ?? []) pin(p);
  const h = batch.handoff;
  if (!h || h.scopeId !== batch.scopeId || !nonempty(h.authorId) || !nonempty(h.reviewerId)
    || h.authorId.trim() === h.reviewerId.trim() || !nonempty(h.sourceIssue)
    || h.runIdAvailability !== 'unavailable' || h.authorRunId !== null || h.reviewerRunId !== null
    || !Array.isArray(h.lenses) || h.lenses.length !== 5
    || new Set(h.lenses).size !== 5 || !['language-source-evidence', 'static-graph-answer-integrity',
      'temporal-release-review-state', 'learner-journey-transfer-recovery', 'process-portable-handoff'].every(x => h.lenses.includes(x)))
    fail('BATCH-HANDOFF');
  // These are coordinator observations of actual dispatches. The validator
  // checks their bindings and bytes, never whether a model actually performed a review.
  const traces = [];
  for (const [kind, ref, actorId, roleId] of [
    ['author', h?.authorTrace, h?.authorId, 'content-author'],
    ['reviewer', h?.reviewerTrace, h?.reviewerId, 'content-review'],
  ]) {
    const bytes = pin(ref);
    try {
      const trace = bytes && JSON.parse(bytes);
      if (!trace || trace.formatVersion !== 1 || trace.kind !== kind || trace.actorId !== actorId
        || trace.roleId !== roleId || trace.scopeId !== batch.scopeId || trace.sourceIssue !== h.sourceIssue
        || trace.contentSha256 !== h.contentSha256 || trace.runId !== null || trace.runIdAvailability !== 'unavailable'
        || !nonempty(trace.observedBy) || [h.authorId, h.reviewerId].some(id => id.trim() === trace.observedBy.trim())
        || !nonempty(trace.observation)) throw new Error();
      const artifactBytes = pin(trace.artifact);
      const artifact = artifactBytes && JSON.parse(artifactBytes);
      if (!artifact || artifact.formatVersion !== 1 || artifact.kind !== kind || artifact.actorId !== actorId
        || artifact.roleId !== roleId || artifact.scopeId !== batch.scopeId || artifact.sourceIssue !== h.sourceIssue
        || artifact.contentSha256 !== h.contentSha256 || !pin(artifact.evidence)
        || artifact.evidence.path === artifact.content?.path
        || artifact.evidence.sha256 === artifact.content?.sha256) throw new Error();
      const contentBytes = pin(artifact.content);
      if (!contentBytes || hash(Buffer.from(JSON.stringify(JSON.parse(contentBytes)))) !== h.contentSha256) throw new Error();
      if (kind === 'reviewer' && (artifact.verdict !== 'pass' || !Array.isArray(artifact.lenses)
        || !h.lenses.every(l => artifact.lenses.includes(l)) || !Array.isArray(artifact.findings)
        || artifact.findings.some(f => !nonempty(f.id) || !['S1', 'S2', 'S3'].includes(f.severity)
          || !['verified', 'open', 'deferred'].includes(f.disposition)
          || (['S1', 'S2'].includes(f.severity) && f.disposition !== 'verified')))) throw new Error();
      traces.push({ ...trace, boundArtifact: artifact });
    } catch { fail('BATCH-TRACE', kind); }
  }
  if (traces.length !== 2 || h?.authorTrace?.path === h?.reviewerTrace?.path
    || traces[0]?.artifact?.path === traces[1]?.artifact?.path
    || traces[0]?.boundArtifact?.evidence?.path === traces[1]?.boundArtifact?.evidence?.path
    || traces[0]?.boundArtifact?.evidence?.sha256 === traces[1]?.boundArtifact?.evidence?.sha256
    || traces[0]?.observedBy !== traces[1]?.observedBy) fail('BATCH-TRACE-SEPARATION');
  const pack = batch.pack;
  if (h?.contentSha256 !== hash(Buffer.from(JSON.stringify(pack)))) fail('BATCH-HANDOFF-HASH');
  if (pack.schemaVersion !== '1.3.0' || !validatePack(pack) || containsIllFormedUnicode(pack)) {
    fail('BATCH-SCHEMA', JSON.stringify(validatePack.errors)); return { status: 'blocked', errors };
  }
  const daily = batch.kind === 'daily';
  if (pack.editions.length !== (daily ? 7 : 4) || pack.editions.some(e => e.editionType !== batch.kind)
    || pack.puzzleInstances.length !== pack.editions.length || pack.sparks.length !== pack.editions.length
    || pack.arcs.length !== (daily ? 1 : 0) || pack.targets.length !== (daily ? 56 : 0))
    fail('BATCH-SCOPE');
  if (daily && pack.arcs[0] && JSON.stringify(pack.arcs[0].editionIds) !== JSON.stringify(pack.editionIds))
    fail('BATCH-ARC');
  for (const e of pack.editions) if (daily && (e.newTargetIds.length !== 8 || e.reviewPromptIds.length !== 16))
    fail('BATCH-CARDINALITY', e.id);
  const acceptedTargets = [];
  if (!daily) {
    if (!Array.isArray(batch.acceptedBatches) || !batch.acceptedBatches.length) fail('BATCH-CROSS-REF');
    for (const ref of batch.acceptedBatches ?? []) {
      const bytes = pin(ref);
      if (!bytes) continue;
      try {
        const prior = JSON.parse(bytes);
        if (prior.kind !== 'daily') { fail('BATCH-CROSS-REF'); continue; }
        const result = prior.contractVersion === '1.0.0'
          ? validateLegacyBatch(prior, read, nextSeen) : validateBoundedBatch(prior, read, nextSeen);
        const receiptBytes = pin(ref.reviewReceipt);
        const receipt = receiptBytes && JSON.parse(receiptBytes);
        if (prior.kind !== 'daily' || result.status !== 'valid-internal-batch' || !receipt
          || receipt.scopeId !== prior.scopeId || receipt.batchSha256 !== ref.sha256
          || receipt.reviewerId !== prior.handoff.reviewerId || receipt.disposition !== 'accepted'
          || receipt.reviewerId === prior.handoff.authorId
          || receipt.reviewerRunId !== prior.handoff.reviewerRunId
          || (prior.contractVersion === '1.1.0' && receipt.reviewerTraceSha256 !== prior.handoff.reviewerTrace.sha256)
          || !Array.isArray(receipt.lenses) || !prior.handoff.lenses.every(l => receipt.lenses.includes(l))
          || !Array.isArray(receipt.findings) || !nonempty(receipt.evidenceReference) || receipt.verdict !== 'pass'
          || receipt.findings?.some(f => ['S1', 'S2'].includes(f.severity) && f.disposition !== 'verified')) { fail('BATCH-CROSS-REF'); continue; }
        if (prior.pack.editions.some(e => e.releaseLocalDate >= pack.editions[0].releaseLocalDate)) {
          fail('BATCH-CROSS-TEMPORAL'); continue;
        }
        acceptedTargets.push(...prior.pack.targets);
      } catch { fail('BATCH-CROSS-REF'); }
    }
  } else if ((batch.acceptedBatches ?? []).length) fail('BATCH-CROSS-REF');
  if (new Set(acceptedTargets.map(t => t.id)).size !== acceptedTargets.length) fail('BATCH-CROSS-DUPLICATE');
  if (daily) for (const e of pack.editions) {
    const prompts = pack.reviewPrompts.filter(p => e.reviewPromptIds.includes(p.id));
    if (new Set(prompts.map(p => normalize(p.transferContext))).size !== 16) fail('BATCH-TRANSFER-DISTINCT', e.id);
  }
  if (!daily && (pack.targets.length || pack.reviewPrompts.length || pack.editions.some(e => e.arcId !== null)))
    fail('BATCH-SYNTHESIS');
  const localErrors = [];
  checkUniqueIds(pack, localErrors);
  checkPack(pack, localErrors, { kind: batch.kind, acceptedTargets });
  errors.push(...localErrors);
  const checkNfc = value => {
    if (typeof value === 'string' && value.normalize('NFC') !== value) fail('BATCH-NFC');
    else if (Array.isArray(value)) value.forEach(checkNfc);
    else if (value && typeof value === 'object') Object.values(value).forEach(checkNfc);
  };
  checkNfc(pack);
  for (const spark of pack.sparks) {
    const words = countWords(spark.body);
    if (words < 180 || words > 250) fail('BATCH-STORY-LENGTH', spark.id);
  }
  for (const source of pack.sources) {
    if (![source.attributionText, source.creatorAttribution, source.usageMode].every(nonempty))
      fail('BATCH-PROVENANCE', source.id);
  }
  for (const asset of pack.contentAssets) if (!asset.rightsRecordIds?.length) fail('BATCH-RIGHTS-REFERENCE', asset.id);
  const rightsRefs = [...pack.sources.map(s => ({ type: 'sourceRecord', ...s })),
    ...pack.contentAssets.map(s => ({ type: 'contentAsset', ...s }))]
    .flatMap(s => s.rightsRecordIds.map(id => ({ id, subjectId: s.id, type: s.type })));
  for (const rights of pack.rightsRecords) {
    const refs = rightsRefs.filter(r => r.id === rights.id);
    if (refs.length !== 1 || refs[0].subjectId !== rights.subjectId || refs[0].type !== rights.subjectType)
      fail('BATCH-RIGHTS-REFERENCE', rights.id);
  }
  for (const rights of pack.rightsRecords) if (rights.status !== 'eligible' || rights.revokedAt
    || rights.expiresAt || !rights.permittedUses.includes('learner-projection')) fail('BATCH-RIGHTS', rights.id);
  if (!pack.sources.length || !pack.evidenceLinks.length || !pack.rightsRecords.length) fail('BATCH-PROVENANCE');
  return { status: errors.length ? 'blocked' : 'valid-internal-batch', errors };
}
