import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { projectLearnerPack } from './learner-projection.mjs';

const output = path.resolve('content/schema/fixtures');
mkdirSync(output, { recursive: true });
const checksum = (value) => createHash('sha256').update(value).digest('hex');
const editionId = (n) => `edition-${String(n).padStart(2, '0')}`;
const targetId = (n) => `target-${String(n).padStart(3, '0')}`;
const templateIds = ['choice.v1', 'recall.v1', 'reorder.v1', 'dialogue.v1'];
const templates = templateIds.map((id, i) => ({
  id, version: 1, inputKind: ['choice', 'text', 'sequence', 'choice'][i],
  normalizationPolicy: ['exact-option-key', 'nfc-trim-lower', 'exact-sequence', 'exact-option-key'][i],
  evaluationPolicy: ['single-correct', 'accepted-answer-set', 'exact-order', 'single-correct'][i],
  a11yContract: ['semantic-options', 'labeled-text-input', 'keyboard-reorder', 'semantic-options'][i],
}));

const arcs = Array.from({ length: 4 }, (_, i) => ({
  id: `arc-${i + 1}`, title: `Synthetic arc ${i + 1}`, sequence: i + 1,
  editionIds: Array.from({ length: 7 }, (_, j) => editionId(i * 7 + j + 1)),
}));

const editions = [];
const targets = [];
const linguisticRecords = [];
const puzzleInstances = [];
const sparks = [];
const highlightRefs = [];
const reviewPrompts = [];
const sources = [];
const evidenceLinks = [];
const rightsRecords = [];
const editorialReviews = [];

for (let day = 1; day <= 30; day += 1) {
  const eid = editionId(day);
  const daily = day <= 28;
  const arcNumber = daily ? Math.ceil(day / 7) : null;
  const firstTarget = daily ? (day - 1) * 5 + 1 : ((day - 29) * 5 + 1);
  const stepIds = Array.from({ length: 5 }, (_, i) => `${eid}-step-${i + 1}`);
  const targetIds = Array.from({ length: 5 }, (_, i) => targetId(firstTarget + i));
  const templateIndex = (day - 1) % 4;
  const templateId = templateIds[templateIndex];

  editions.push({
    id: eid, releaseLocalDate: day <= 28 ? `2027-02-${String(day).padStart(2, '0')}` : `2027-03-0${day - 28}`,
    editionType: daily ? 'daily' : 'synthesis', arcId: daily ? `arc-${arcNumber}` : null,
    puzzleInstanceId: `${eid}-puzzle`, sparkId: `${eid}-spark`,
    newTargetIds: daily ? targetIds : [],
    reviewPromptIds: daily ? targetIds.map((_, i) => `${eid}-review-${i + 1}`) : [],
  });

  const steps = targetIds.map((tid, i) => {
    const sid = stepIds[i];
    return {
      id: sid, sequence: i + 1, targetId: tid,
      prompt: `Synthetic prompt ${sid}`,
      options: [
        { id: `${sid}-option-a`, label: 'Synthetic correct choice', correct: true, rationale: 'Synthetic rationale.' },
        { id: `${sid}-option-b`, label: 'Synthetic distractor', correct: false, rationale: 'Synthetic rationale.' },
      ],
      answerVariants: [{ id: `${sid}-answer-1`, normalizedValue: 'synthetic', decision: 'accept', rationale: 'Synthetic rationale.' }],
    };
  });
  puzzleInstances.push({
    id: `${eid}-puzzle`, editionId: eid,
    templateRef: { id: templateId, version: 1 },
    authoringLocale: 'en-MY', learningLocale: 'ms-MY',
    prompt: `Synthetic puzzle prompt for ${eid}`,
    stepIds, targetIds, steps,
  });

  const body = `Synthetic Spark narrative for ${eid}.`;
  sparks.push({ id: `${eid}-spark`, editionId: eid, title: `Synthetic Spark ${day}`,
    body, highlightRefIds: [`${eid}-highlight-1`], evidenceLinkIds: [`${eid}-spark-evidence`] });
  highlightRefs.push({ id: `${eid}-highlight-1`, sparkId: `${eid}-spark`, targetId: targetIds[0],
    locale: 'ms-MY', startOffset: 10, endOffset: 15, bodyChecksum: checksum(body) });

  for (let i = 0; i < targetIds.length; i += 1) {
    const tid = targetIds[i];
    const sid = stepIds[i];
    if (!daily) continue;
    if (daily) reviewPrompts.push({ id: `${eid}-review-${i + 1}`, targetId: tid,
      transferContext: `Synthetic transfer context for ${tid}.`, answerModel: 'Synthetic response model.',
      introducedByEditionId: eid });

    const target = { id: tid, kind: 'expression', forms: [`synthetic-${tid}`],
      glosses: [{ locale: 'en', text: `Synthetic gloss ${tid}.` }], register: ['unreviewed'], region: ['unspecified'],
      introducedByStepId: sid, evidenceLinkIds: [`${tid}-target-evidence`],
      ...(tid === 'target-001' ? { editorialReviewIds: ['target-001-review'] } : {}) };
    targets.push(target);

    for (let recordN = 1; recordN <= 2; recordN += 1) {
      const rid = `${tid}-ling-${recordN}`;
      linguisticRecords.push({ id: rid, targetId: tid, kind: recordN === 1 ? 'example' : 'usage-note',
        locale: 'en', text: `Synthetic language record ${rid}.`, context: `Synthetic context ${rid}.`,
        evidenceLinkIds: [`${rid}-evidence`] });
    }

    if (tid === 'target-001') editorialReviews.push({ id: 'target-001-review', subjectType: 'target', subjectId: tid,
      locale: 'ms-MY', reviewerQualification: 'unverified-synthetic', decision: 'not-reviewed', date: null,
      notes: 'Synthetic structural fixture only.' });

    const sourceId = `${tid}-source`;
    const rightsId = `${tid}-rights`;
    sources.push({ id: sourceId, title: `Synthetic source for ${tid}`, creatorAttribution: 'Synthetic fixture generator',
      publisher: 'Synthetic only', canonicalUrl: null, publishedAt: null, accessDate: '2026-12-07',
      attributionText: 'Synthetic test data; no external source.', usageMode: 'synthetic-test-only',
      rightsRecordIds: [rightsId] });
    rightsRecords.push({ id: rightsId, subjectType: 'sourceRecord', subjectId: sourceId,
      licenseOrConsent: 'not-applicable-synthetic', attribution: 'Synthetic only', permittedUses: [],
      status: 'unknown' });
    evidenceLinks.push({ id: `${tid}-target-evidence`, subjectType: 'target', subjectId: tid,
      sourceId, claim: 'Synthetic fixture integrity only.', locator: 'generated fixture' });
    for (let recordN = 1; recordN <= 2; recordN += 1) {
      const rid = `${tid}-ling-${recordN}`;
      evidenceLinks.push({ id: `${rid}-evidence`, subjectType: 'linguisticRecord', subjectId: rid,
        sourceId, claim: 'Synthetic fixture integrity only.', locator: 'generated fixture' });
    }
  }
  const stepSourceId = `${targetIds[0]}-source`;
  const firstAnswer = puzzleInstances.at(-1).steps[0].answerVariants[0];
  if (day === 1) {
    firstAnswer.editorialReviewIds = ['answer-001-review'];
    editorialReviews.push({ id: 'answer-001-review', subjectType: 'answerVariant', subjectId: firstAnswer.id,
      locale: 'en-MY', reviewerQualification: 'unverified-synthetic', decision: 'not-reviewed', date: null,
      notes: 'Synthetic structural fixture only.' });
  }
  evidenceLinks.push({ id: `${eid}-step-evidence`, subjectType: 'step', subjectId: stepIds[0],
    sourceId: stepSourceId, claim: 'Synthetic fixture integrity only.', locator: 'generated fixture' });
  evidenceLinks.push({ id: `${eid}-spark-evidence`, subjectType: 'spark', subjectId: `${eid}-spark`,
    sourceId: `${targetIds[0]}-source`, claim: 'Synthetic fixture integrity only.', locator: 'generated fixture' });
}
const pack = {
  format: 'bm-boleh-content-pack', schemaVersion: '1.0.0', packId: 'synthetic-conformance-pack',
  packVersion: '1.0.0', locale: 'en-MY', editionTimezone: 'Asia/Kuala_Lumpur', editionReleaseLocalTime: '00:00',
  arcIds: arcs.map((arc) => arc.id), editionIds: editions.map((edition) => edition.id),
  arcs, editions, targets, linguisticRecords, templates, puzzleInstances, sparks, highlightRefs,
  reviewPrompts, sources, contentAssets: [], evidenceLinks, rightsRecords, editorialReviews,
  contentVersions: [
    { id: 'pack-version-1', packId: 'synthetic-conformance-pack', entityType: 'pack',
      entityId: 'synthetic-conformance-pack', entityVersion: '1.0.0', checksum: checksum('synthetic-pack-v1'), status: 'draft' },
    { id: 'target-001-version-1', packId: 'synthetic-conformance-pack', entityType: 'target',
      entityId: 'target-001', entityVersion: '1.0.0', checksum: checksum(JSON.stringify(targets[0])), status: 'draft' },
  ],
};

const definitions = [{ name: 'valid-complete-pack.json', mutations: [], expected: { pass: true, errorIds: [] } }];
const orphanPuzzle = structuredClone(puzzleInstances[0]);
orphanPuzzle.id = 'orphan-puzzle';
orphanPuzzle.editionId = 'edition-missing';
orphanPuzzle.templateRef = { id: 'dialogue.v1', version: 1 };
orphanPuzzle.stepIds = orphanPuzzle.steps.map((_, i) => `orphan-puzzle-step-${i + 1}`);
orphanPuzzle.steps = orphanPuzzle.steps.map((step, i) => ({
  ...step,
  id: `orphan-puzzle-step-${i + 1}`,
  options: step.options.map((option, optionIndex) => ({ ...option, id: `orphan-puzzle-step-${i + 1}-option-${optionIndex + 1}` })),
  answerVariants: step.answerVariants.map((answer, answerIndex) => ({ ...answer, id: `orphan-puzzle-step-${i + 1}-answer-${answerIndex + 1}`, editorialReviewIds: undefined })),
}));
orphanPuzzle.targetIds = orphanPuzzle.steps.map((step) => step.targetId);

const invalids = [
  ['invalid-arc-cardinality.json', [{ op: 'remove-last', path: '/pack/arcs' }], ['GRAPH-ARC-001', 'GRAPH-EDITION-ARC-001', 'GRAPH-PACK-REF-001']],
  ['invalid-template-reference.json', [{ op: 'replace', path: '/pack/puzzleInstances/0/templateRef/id', value: 'day08-unresolved' }], 'GRAPH-TEMPLATE-001'],
  ['invalid-transfer-cardinality.json', [{ op: 'remove-last', path: '/pack/reviewPrompts' }], ['GRAPH-TRANSFER-001', 'GRAPH-EDITION-REF-001', 'GRAPH-TRANSFER-OWNERSHIP-001']],
  ['invalid-evidence-subject.json', [{ op: 'replace', path: '/pack/evidenceLinks/0/subjectId', value: 'missing-target' }], ['PROV-SUBJECT-001', 'PROV-LINK-001']],
  ['invalid-schema-type.json', [{ op: 'replace', path: '/pack/locale', value: 42 }], 'SCHEMA-001'],
  ['invalid-projection-workflow-field.json', [{ op: 'replace', path: '/learnerProjection/editions/0/status', value: 'released' }], ['PROJECTION-ALLOWLIST-001', 'PROJECTION-INTERNAL-001', 'PROJECTION-SCHEMA-001']],
  ['invalid-step-target-reference.json', [{ op: 'replace', path: '/pack/puzzleInstances/28/steps/0/targetId', value: 'target-missing' }, { op: 'replace', path: '/pack/puzzleInstances/28/targetIds/0', value: 'target-missing' }], ['GRAPH-TARGET-REF-001']],
  ['invalid-step-sequence.json', [{ op: 'replace', path: '/pack/puzzleInstances/0/steps/0/sequence', value: 2 }], ['GRAPH-STEP-SEQUENCE-001']],
  ['invalid-edition-target-ownership.json', [{ op: 'replace', path: '/pack/editions/0/newTargetIds', value: ['target-006', 'target-007', 'target-008', 'target-009', 'target-010'] }, { op: 'replace', path: '/pack/editions/1/newTargetIds', value: ['target-001', 'target-002', 'target-003', 'target-004', 'target-005'] }], ['GRAPH-EDITION-OWNERSHIP-001', 'GRAPH-TARGET-INTRO-001', 'GRAPH-TRANSFER-OWNERSHIP-001']],
  ['invalid-orphan-linguistic-record.json', [
    { op: 'append', path: '/pack/linguisticRecords', value: { id: 'orphan-linguistic-record', targetId: 'target-missing', kind: 'example', locale: 'en', text: 'Synthetic orphan record.', context: 'Synthetic context.', evidenceLinkIds: ['orphan-linguistic-evidence'] } },
    { op: 'append', path: '/pack/evidenceLinks', value: { id: 'orphan-linguistic-evidence', subjectType: 'linguisticRecord', subjectId: 'orphan-linguistic-record', sourceId: 'target-001-source', claim: 'Synthetic fixture integrity only.', locator: 'generated fixture' } },
  ], ['GRAPH-LINGUISTIC-REF-001']],
  ['invalid-empty-projection-targets.json', [{ op: 'replace', path: '/learnerProjection/targets', value: [] }], ['PROJECTION-HIGHLIGHT-REF-001', 'PROJECTION-MISMATCH-001']],
  ['invalid-projection-highlight-reference.json', [{ op: 'replace', path: '/learnerProjection/highlightRefs', value: [] }], ['PROJECTION-HIGHLIGHT-REF-001', 'PROJECTION-MISMATCH-001']],
  ['invalid-projection-content.json', [{ op: 'replace', path: '/learnerProjection/packId', value: 'unrelated-pack' }], ['PROJECTION-MISMATCH-001']],
  ['invalid-missing-editorial-review.json', [{ op: 'replace', path: '/pack/targets/0/editorialReviewIds/0', value: 'review-missing' }], ['REVIEW-REF-001']],
  ['invalid-wrong-editorial-subject.json', [{ op: 'replace', path: '/pack/editorialReviews/0/subjectId', value: 'target-002' }], ['REVIEW-SUBJECT-001']],
  ['invalid-empty-content-versions.json', [{ op: 'replace', path: '/pack/contentVersions', value: [] }], ['SCHEMA-001']],
  ['invalid-version-entity-reference.json', [{ op: 'replace', path: '/pack/contentVersions/1/entityId', value: 'missing-target' }], ['VERSION-REF-001']],
  ['invalid-null-projection.json', [{ op: 'replace', path: '/learnerProjection', value: null }], ['PROJECTION-SCHEMA-001']],
  ['invalid-projection-collection-type.json', [{ op: 'replace', path: '/learnerProjection/editions', value: {} }], ['PROJECTION-SCHEMA-001']],
  ['invalid-synthesis-introduction.json', [{ op: 'replace', path: '/pack/targets/0/introducedByStepId', value: 'edition-29-step-1' }], ['GRAPH-TARGET-INTRO-001']],
  ['invalid-orphan-puzzle.json', [{ op: 'append', path: '/pack/puzzleInstances', value: orphanPuzzle }], ['GRAPH-PUZZLE-CARDINALITY-001', 'GRAPH-PUZZLE-EDITION-001']],
  ['invalid-orphan-spark.json', [
    { op: 'append', path: '/pack/sparks', value: { id: 'orphan-spark', editionId: 'edition-missing', title: 'Synthetic orphan Spark', body: 'Synthetic Spark narrative for orphan.', highlightRefIds: ['orphan-highlight'], evidenceLinkIds: ['orphan-spark-evidence'] } },
    { op: 'append', path: '/pack/highlightRefs', value: { id: 'orphan-highlight', sparkId: 'orphan-spark', targetId: 'target-001', locale: 'ms-MY', startOffset: 10, endOffset: 15, bodyChecksum: checksum('Synthetic Spark narrative for orphan.') } },
    { op: 'append', path: '/pack/evidenceLinks', value: { id: 'orphan-spark-evidence', subjectType: 'spark', subjectId: 'orphan-spark', sourceId: 'target-001-source', claim: 'Synthetic fixture integrity only.', locator: 'generated fixture' } },
  ], ['GRAPH-SPARK-CARDINALITY-001', 'GRAPH-SPARK-EDITION-001']],
];
for (const [name, mutations, errorIds] of invalids) definitions.push({ name, mutations, expected: { pass: false, errorIds: Array.isArray(errorIds) ? errorIds : [errorIds] } });

for (const definition of definitions) {
  const fixture = definition.expected.pass
    ? { fixtureId: path.basename(definition.name, '.json'), pack, learnerProjection: projectLearnerPack(pack), expected: definition.expected }
    : { fixtureId: path.basename(definition.name, '.json'), baseFixture: 'valid-complete-pack.json', mutations: definition.mutations, expected: definition.expected };
  writeFileSync(path.join(output, definition.name), `${JSON.stringify(fixture, null, 2)}\n`);
}

writeFileSync(path.join(output, 'valid-v1.0-legacy-unicode.json'), `${JSON.stringify({
  fixtureId: 'valid-v1.0-legacy-unicode', baseFixture: 'valid-complete-pack.json',
  mutations: [{ op: 'replace', path: '/pack/puzzleInstances/0/steps/0/answerVariants/0/rationale', value: String.fromCharCode(0xd800) }],
  expected: { pass: true, errorIds: [] },
}, null, 2)}\n`);
