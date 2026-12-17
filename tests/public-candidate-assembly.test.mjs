import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createPublicSchemaFixture } from '../scripts/build-public-schema-fixture.mjs';
import { canonicalChecksum, packContentChecksum } from '../scripts/canonical-content.mjs';
import { curriculumTemplatePlan } from '../tools/content-operations/curriculum-template-plan.mjs';
import { assemblePublicCandidate, validateFullCandidate } from '../tools/content-operations/assemble-public-candidate.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const lenses = ['language-source-evidence', 'static-graph-answer-integrity',
  'temporal-release-review-state', 'learner-journey-transfer-recovery', 'process-portable-handoff'];

// Synthetic coordinator observations only. They cannot authorize a real release.
function fixture() {
  const templates = curriculumTemplatePlan.map(p => p.templateId);
  templates[1] = 'word-form-meaning.v1';
  templates[6] = 'situation-register.v1';
  const generated = createPublicSchemaFixture({ templateIds: templates }).pack;
  const full = JSON.parse(JSON.stringify(generated).replaceAll(/edition-(\d{2})/g, 'l$1'));
  for (const mark of full.highlightRefs) {
    const spark = full.sparks.find(s => s.id === mark.sparkId);
    mark.bodyChecksum = hash(spark.body);
  }
  for (const puzzle of full.puzzleInstances) if (puzzle.templateRef.id === 'word-form-meaning.v1') {
    for (const step of puzzle.steps) {
      const target = full.targets.find(t => t.id === step.targetId);
      target.forms = [...new Set([...target.forms, step.interaction.forms[0].text])];
    }
  }
  for (const prompt of full.reviewPrompts) {
    const target = full.targets.find(t => t.id === prompt.targetId);
    prompt.answerModel = 'Saya ' + target.forms[0] + ' di sini.';
  }
  for (const version of full.contentVersions) {
    if (version.entityType === 'puzzle') version.checksum = canonicalChecksum(full.puzzleInstances.find(p => p.id === version.entityId));
  }
  const files = new Map();
  const put = (path, value) => {
    const bytes = Buffer.from(JSON.stringify(value));
    files.set(path, bytes);
    return { path, sha256: hash(bytes), revision: 'synthetic' };
  };
  const deps = ['content/schema/content.schema.v1.3.0.json', 'skills/bm-boleh-content-author/SKILL.md',
    'skills/bm-boleh-content-review/SKILL.md', 'docs/curriculum/blueprint.md'].map(path => ({
      path, sha256: hash(readFileSync(path)), revision: 'synthetic',
    }));
  const entries = [];
  for (let index = 0; index < 9; index++) {
    const editions = index < 8 ? full.editions.slice(index * 7, index * 7 + 7) : full.editions.slice(56);
    const editionIds = editions.map(e => e.id), ids = new Set(editionIds);
    const targetIds = new Set(editions.flatMap(e => e.newTargetIds));
    const puzzles = full.puzzleInstances.filter(p => ids.has(p.editionId));
    const sparks = full.sparks.filter(s => ids.has(s.editionId));
    const targets = full.targets.filter(t => targetIds.has(t.id));
    const records = full.linguisticRecords.filter(r => targetIds.has(r.targetId));
    const prompts = full.reviewPrompts.filter(p => ids.has(p.introducedByEditionId));
    const subjects = new Set([...targets, ...records, ...sparks, ...prompts,
      ...puzzles.flatMap(p => p.steps)].map(x => x.id));
    const links = full.evidenceLinks.filter(e => subjects.has(e.subjectId));
    const sourceIds = new Set(links.map(e => e.sourceId));
    const sources = full.sources.filter(s => sourceIds.has(s.id));
    const rightsIds = new Set(sources.flatMap(s => s.rightsRecordIds));
    const rights = full.rightsRecords.filter(r => rightsIds.has(r.id)).map(r => ({
      ...r, status: 'eligible', permittedUses: ['learner-projection'],
    }));
    const arcs = index < 8 ? [full.arcs[index]] : [];
    const versions = globalThis.structuredClone(full.contentVersions.filter(v => v.entityType === 'pack'
      || puzzles.some(p => p.id === v.entityId)));
    const pack = { ...full, arcIds: arcs.map(a => a.id), editionIds, arcs, editions, targets,
      linguisticRecords: records, puzzleInstances: puzzles, sparks,
      highlightRefs: full.highlightRefs.filter(h => sparks.some(s => s.id === h.sparkId)),
      reviewPrompts: prompts, sources, evidenceLinks: links, rightsRecords: rights,
      contentAssets: [], editorialReviews: [], contentVersions: versions };
    versions[0].checksum = packContentChecksum(pack);
    const scopeId = 'synthetic-' + index;
    const handoff = { scopeId, contentSha256: hash(Buffer.from(JSON.stringify(pack))),
      authorId: 'synthetic-author', reviewerId: 'synthetic-reviewer', authorRunId: null,
      reviewerRunId: null, runIdAvailability: 'unavailable',
      sourceIssue: 'https://github.com/example/repo/issues/1', lenses };
    for (const [kind, actorId, roleId] of [['author', handoff.authorId, 'content-author'],
      ['reviewer', handoff.reviewerId, 'content-review']]) {
      const prefix = scopeId + '-' + kind;
      const content = put(scopeId + '-content', pack);
      const evidence = put(prefix + '-evidence', { synthetic: kind });
      const artifact = put(prefix + '-artifact', { formatVersion: 1, kind, actorId, roleId,
        scopeId, sourceIssue: handoff.sourceIssue, contentSha256: handoff.contentSha256, content, evidence,
        ...(kind === 'reviewer' ? { verdict: 'pass', lenses, findings: [] } : {}) });
      handoff[kind + 'Trace'] = put(prefix + '-trace', { formatVersion: 1, kind, actorId, roleId,
        scopeId, sourceIssue: handoff.sourceIssue, contentSha256: handoff.contentSha256,
        runId: null, runIdAvailability: 'unavailable', observedBy: 'synthetic-coordinator',
        observation: 'Synthetic test only', artifact });
    }
    const batch = { contractVersion: '1.1.0', scopeId, kind: index < 8 ? 'daily' : 'synthesis',
      pack, dependencies: deps, handoff };
    if (index === 8) batch.acceptedBatches = entries.map(e => ({ ...e.batch, reviewReceipt: e.receipt }));
    const batchPin = put(scopeId + '-batch', batch);
    const receipt = put(scopeId + '-receipt', { scopeId, batchSha256: batchPin.sha256,
      reviewerId: handoff.reviewerId, reviewerRunId: null, reviewerTraceSha256: handoff.reviewerTrace.sha256,
      disposition: 'accepted', verdict: 'pass', lenses, findings: [], evidenceReference: 'synthetic only' });
    const words = puzzles.filter(p => curriculumTemplatePlan.find(plan =>
      plan.editionId === p.editionId)?.challengeKind).map(puzzle => ({
      kind: curriculumTemplatePlan.find(plan => plan.editionId === puzzle.editionId).challengeKind,
      pack: { schemaVersion: pack.schemaVersion, packId: pack.packId,
        packVersion: pack.packVersion, checksum: versions[0].checksum },
      editionId: puzzle.editionId, puzzleId: puzzle.id, targets: puzzle.steps.map(step => ({
        stepId: step.id, targetId: step.targetId, form: step.interaction.forms[0].text,
      })),
    }));
    entries.push({ batch: batchPin, receipt, wordChallenges: put(scopeId + '-words', words) });
  }
  return { entries, files, read: p => files.get(p) ?? readFileSync(p) };
}

test('assembles only nine accepted ordered batches into a full internal candidate', () => {
  const f = fixture();
  const result = assemblePublicCandidate(f.entries, f.read);
  assert.equal(result.status, 'internal-candidate-only');
  assert.equal(result.pack.editions.length, 60);
  assert.equal(result.pack.targets.length, 448);
  assert.equal(result.pack.reviewPrompts.length, 896);
  assert.equal(result.pack.arcs.length, 8);
  assert.equal(result.learnerProjection.editions.length, 60);
  assert.ok(result.sourceMap.length);
  assert.equal(result.adaptations.length, 2);
  assert.ok(result.adaptations.every(a => a.reviewStatus === 'independent-semantic-review-required'));
  const ordered = result.pack.puzzleInstances.find(p => p.editionId === 'l07');
  for (const step of ordered.steps) {
    const accepted = step.answerVariants.find(a => a.decision === 'accept').response;
    const first = step.interaction.items.find(i => i.id === accepted.orderedItemIds[0]).text.split(' ')[0];
    assert.ok(step.hints[0].text.includes(first));
    assert.match(step.hints[1].text, /ketiga-tiga bahagian/);
  }
  assert.equal(result.wordChallenges.length, curriculumTemplatePlan.filter(p => p.challengeKind).length);
  assert.ok(result.wordChallenges.length);
  assert.ok(result.wordChallenges.every(d => d.pack.checksum === result.checksum));
  assert.deepEqual(result.auditBlockers, ['REVIEW-STATUS-001']);
  const broken = globalThis.structuredClone(result.pack);
  broken.targets.pop();
  assert.throws(() => validateFullCandidate(broken), /FULL-GATE/);
  assert.equal(new Set(result.pack.sources.map(s => s.id)).size, result.pack.sources.length);
});
test('rejects missing, reordered, stale and unaccepted inputs', () => {
  const f = fixture();
  assert.throws(() => assemblePublicCandidate(f.entries.slice(1), f.read), /BATCH-COUNT/);
  const swapped = [...f.entries]; [swapped[0], swapped[1]] = [swapped[1], swapped[0]];
  assert.throws(() => assemblePublicCandidate(swapped, f.read), /BATCH-ORDER/);
  f.files.set(f.entries[0].receipt.path, Buffer.from('{}'));
  assert.throws(() => assemblePublicCandidate(f.entries, f.read), /STALE-PIN|RECORD/);
});

test('ordering fallback binds the selected model to its own situation', async () => {
  const { normalizeCurriculumTemplates } = await import('../tools/content-operations/normalize-curriculum-templates.mjs');
  const templateIds = curriculumTemplatePlan.map(p => p.templateId);
  templateIds[6] = 'situation-register.v1';
  const pack = createPublicSchemaFixture({ templateIds }).pack;
  const puzzle = pack.puzzleInstances.find(p => p.editionId === 'edition-07');
  for (const step of puzzle.steps) {
    const target = pack.targets.find(t => t.id === step.targetId);
    for (const prompt of pack.reviewPrompts.filter(p => p.targetId === step.targetId))
      prompt.answerModel = 'Saya ' + target.forms[0] + ' di sini.';
  }
  const targetId = puzzle.steps[0].targetId;
  const prompts = pack.reviewPrompts.filter(p => p.targetId === targetId);
  const target = pack.targets.find(t => t.id === targetId);
  prompts[0].answerModel = 'No';
  prompts[0].transferContext = 'First situation';
  prompts[1].answerModel = 'Saya ' + target.forms[0] + ' di sini.';
  prompts[1].transferContext = 'Second situation';
  const adapted = { ...pack, puzzleInstances: [{ ...puzzle, editionId: 'l07' }] };
  normalizeCurriculumTemplates(adapted);
  assert.match(adapted.puzzleInstances[0].steps[0].prompt, /Second situation/);
});

function replacePin(f, pin, change) {
  const value = JSON.parse(f.files.get(pin.path));
  change(value);
  const bytes = Buffer.from(JSON.stringify(value));
  f.files.set(pin.path, bytes);
  pin.sha256 = hash(bytes);
}

test('rejects duplicate scopes, unaccepted receipts and mismatched synthesis dependencies', () => {
  const duplicate = fixture();
  replacePin(duplicate, duplicate.entries[1].batch, b => { b.scopeId = 'synthetic-0'; });
  assert.throws(() => assemblePublicCandidate(duplicate.entries, duplicate.read), /DUPLICATE-SCOPE/);
  const unaccepted = fixture();
  replacePin(unaccepted, unaccepted.entries[0].receipt, r => { r.disposition = 'pending'; });
  assert.throws(() => assemblePublicCandidate(unaccepted.entries, unaccepted.read), /REVIEW-RECEIPT/);
  const synthesis = fixture();
  replacePin(synthesis, synthesis.entries[8].batch, b => { b.acceptedBatches.reverse(); });
  replacePin(synthesis, synthesis.entries[8].receipt, r => { r.batchSha256 = synthesis.entries[8].batch.sha256; });
  assert.throws(() => assemblePublicCandidate(synthesis.entries, synthesis.read), /SYNTHESIS-DEPENDENCIES/);
});
