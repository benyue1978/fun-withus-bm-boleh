import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { buildEvaluationManifest } from './evaluation-manifest.mjs';
import { projectLearnerPack } from './learner-projection.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaDir = path.join(root, 'content/schema');
const fixtureDir = path.join(schemaDir, 'fixtures/v1.2.0');
const clone = (value) => structuredClone(value);
const object = (required, properties) => ({ type: 'object', additionalProperties: false, required, properties });
const ref = (name) => ({ $ref: `#/$defs/${name}` });
const array = (items, minItems, maxItems) => ({ type: 'array', minItems, ...(maxItems ? { maxItems } : {}), items });

function replaceSchemaVersionReferences(value) {
  if (Array.isArray(value)) return value.map(replaceSchemaVersionReferences);
  if (!value || typeof value !== 'object') return value;
  for (const [key, child] of Object.entries(value)) {
    if (key === '$ref' && typeof child === 'string') value[key] = child.replaceAll('content-v1.1.0.schema.json', 'content-v1.2.0.schema.json');
    else value[key] = replaceSchemaVersionReferences(child);
  }
  return value;
}

function buildContentSchema() {
  const schema = clone(JSON.parse(readFileSync(path.join(schemaDir, 'content.schema.v1.1.0.json'), 'utf8')));
  schema.$id = 'https://bm-boleh.example/schemas/content-v1.2.0.schema.json';
  schema.title = 'BM Boleh portable content pack v1.2.0';
  schema.properties.schemaVersion.const = '1.2.0';

  const id = ref('id');
  const locale = ref('locale');
  const text = { type: 'string', minLength: 1 };
  schema.$defs.hint = object(['id', 'level', 'locale', 'text'], {
    id, level: { enum: [1, 2] }, locale, text,
  });
  schema.$defs.feedbackMessage = object(['id', 'locale', 'text'], { id, locale, text });

  const answerVariant = schema.$defs.answerVariant;
  answerVariant.required.push('feedbackRefId');
  answerVariant.properties.feedbackRefId = id;
  const step = schema.$defs.step;
  step.required.push('hints', 'feedbackMessages');
  step.properties.hints = { ...array(ref('hint'), 2, 2) };
  step.properties.feedbackMessages = array(ref('feedbackMessage'), 1);
  return schema;
}

function buildProjectionSchema(contentSchema) {
  const schema = replaceSchemaVersionReferences(clone(JSON.parse(readFileSync(path.join(schemaDir, 'learner-projection.v1.1.0.schema.json'), 'utf8'))));
  schema.$id = 'https://bm-boleh.example/schemas/learner-projection-v1.2.0.schema.json';
  schema.title = 'BM Boleh learner content projection v1.2.0';
  schema.properties.schemaVersion.const = '1.2.0';
  const hint = object(['id', 'level', 'locale', 'text'], {
    id: { $ref: `${contentSchema.$id}#/$defs/id` }, level: { enum: [1, 2] },
    locale: { $ref: `${contentSchema.$id}#/$defs/locale` }, text: { type: 'string', minLength: 1 },
  });
  const feedbackMessage = object(['id', 'locale', 'text'], {
    id: { $ref: `${contentSchema.$id}#/$defs/id` },
    locale: { $ref: `${contentSchema.$id}#/$defs/locale` }, text: { type: 'string', minLength: 1 },
  });
  const step = schema.$defs.step;
  step.required.push('hints', 'feedbackMessages');
  step.properties.hints = array(hint, 2, 2);
  step.properties.feedbackMessages = array(feedbackMessage, 1);
  return schema;
}

function buildEvaluationSchema(contentSchema) {
  const id = { $ref: `${contentSchema.$id}#/$defs/id` };
  const semver = { $ref: `${contentSchema.$id}#/$defs/semver` };
  const templateRef = { $ref: `${contentSchema.$id}#/$defs/templateRef` };
  const responseRoute = object(['response', 'outcome', 'feedbackRefId'], {
    response: { $ref: `${contentSchema.$id}#/$defs/answerResponse` },
    outcome: { enum: ['accepted', 'rejected'] }, feedbackRefId: id,
  });
  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: 'https://bm-boleh.example/schemas/evaluation-manifest-v1.2.0.schema.json',
    title: 'BM Boleh v1.2.0 evaluator-only manifest',
    ...object(['format', 'manifestVersion', 'contentRef', 'puzzles'], {
      format: { const: 'bm-boleh-evaluation-manifest' }, manifestVersion: { const: '1.2.0' },
      contentRef: object(['schemaVersion', 'packId', 'packVersion', 'checksum'], {
        schemaVersion: { const: '1.2.0' }, packId: id, packVersion: semver,
        checksum: { type: 'string', pattern: '^[a-f0-9]{64}$' },
      }),
      puzzles: array(object(['id', 'templateRef', 'steps'], {
        id, templateRef, steps: array(object(['id', 'responseRoutes'], {
          id, responseRoutes: array(responseRoute, 1),
        }), 5, 5),
      }), 30, 30),
    }),
  };
}

function rejectedResponse(interaction, accepted) {
  switch (interaction.kind) {
    case 'situation-register-choice': {
      const option = interaction.options.find(({ id }) => id !== accepted.optionId);
      if (!option) throw new Error('A synthetic rejected choice needs a second option.');
      return { kind: interaction.kind, optionId: option.id };
    }
    case 'word-form-meaning': {
      const meaning = interaction.meanings.find(({ id }) => id !== accepted.meaningId);
      if (!meaning) throw new Error('A synthetic rejected meaning response needs a second meaning.');
      return { kind: interaction.kind, formId: accepted.formId, meaningId: meaning.id };
    }
    case 'sentence-ordering':
      return { kind: interaction.kind, orderedItemIds: [...accepted.orderedItemIds].reverse() };
    case 'context-expression-matching': {
      if (accepted.pairs.length < 2) throw new Error('A synthetic rejected matching response needs two pairs.');
      const reorderedRightIds = accepted.pairs.map(({ rightItemId }) => rightItemId);
      [reorderedRightIds[0], reorderedRightIds[1]] = [reorderedRightIds[1], reorderedRightIds[0]];
      return {
        kind: interaction.kind,
        pairs: accepted.pairs.map(({ leftItemId }, index) => ({ leftItemId, rightItemId: reorderedRightIds[index] })),
      };
    }
    default:
      throw new Error(`Unsupported synthetic interaction ${interaction.kind}.`);
  }
}

function recomputeVersionChecksums(pack) {
  const versionEntities = new Map([
    ['pack', new Map([[pack.packId, pack]])],
    ['arc', new Map(pack.arcs.map((entity) => [entity.id, entity]))],
    ['edition', new Map(pack.editions.map((entity) => [entity.id, entity]))],
    ['target', new Map(pack.targets.map((entity) => [entity.id, entity]))],
    ['puzzle', new Map(pack.puzzleInstances.map((entity) => [entity.id, entity]))],
    ['spark', new Map(pack.sparks.map((entity) => [entity.id, entity]))],
    ['reviewPrompt', new Map(pack.reviewPrompts.map((entity) => [entity.id, entity]))],
  ]);
  pack.contentVersions = pack.contentVersions.map((version) => {
    const subject = versionEntities.get(version.entityType)?.get(version.entityId);
    const checksum = version.entityType === 'pack' ? packContentChecksum(pack) : canonicalChecksum(subject);
    return { ...version, checksum };
  });
  return pack;
}

function migrateFixturePack(source) {
  const pack = clone(source);
  pack.schemaVersion = '1.2.0';
  pack.packVersion = '1.2.0';
  for (const version of pack.contentVersions) {
    if (version.entityType === 'pack') version.entityVersion = pack.packVersion;
    if (version.entityType === 'puzzle') version.entityVersion = '1.2.0';
  }

  for (const puzzle of pack.puzzleInstances) for (const step of puzzle.steps) {
    const accepted = step.answerVariants.find(({ decision }) => decision === 'accept');
    if (!accepted) throw new Error(`Step ${step.id} has no accepted synthetic answer.`);
    const rejected = step.answerVariants.find(({ decision }) => decision === 'reject');
    const acceptedFeedbackId = `${step.id}-feedback-accept`;
    const rejectedFeedbackId = `${step.id}-feedback-reject`;
    step.hints = [
      { id: `${step.id}-hint-1`, level: 1, locale: puzzle.learningLocale, text: 'Notice the relationship in the context.' },
      { id: `${step.id}-hint-2`, level: 2, locale: puzzle.learningLocale, text: 'Compare the register and the intended meaning.' },
    ];
    step.feedbackMessages = [
      { id: acceptedFeedbackId, locale: puzzle.learningLocale, text: 'Synthetic accepted feedback for structural testing.' },
      { id: rejectedFeedbackId, locale: puzzle.learningLocale, text: 'Synthetic rejected feedback for structural testing.' },
    ];
    step.answerVariants = [
      { ...accepted, feedbackRefId: acceptedFeedbackId },
      {
        ...(rejected ?? { id: `${step.id}-answer-reject` }),
        response: rejectedResponse(step.interaction, accepted.response),
        decision: 'reject', feedbackRefId: rejectedFeedbackId,
        rationale: 'Synthetic internal rejection rationale; never learner copy.',
      },
    ];
  }

  return recomputeVersionChecksums(pack);
}

function writeJson(filename, value) {
  writeFileSync(path.join(fixtureDir, filename), `${JSON.stringify(value, null, 2)}\n`);
}

const contentSchema = buildContentSchema();
const projectionSchema = buildProjectionSchema(contentSchema);
const evaluationSchema = buildEvaluationSchema(contentSchema);
writeFileSync(path.join(schemaDir, 'content.schema.v1.2.0.json'), `${JSON.stringify(contentSchema, null, 2)}\n`);
writeFileSync(path.join(schemaDir, 'learner-projection.v1.2.0.schema.json'), `${JSON.stringify(projectionSchema, null, 2)}\n`);
writeFileSync(path.join(schemaDir, 'evaluation-manifest.v1.2.0.schema.json'), `${JSON.stringify(evaluationSchema, null, 2)}\n`);

const sourceFixture = JSON.parse(readFileSync(path.join(schemaDir, 'fixtures/v1.1.0/valid-complete-pack.json'), 'utf8'));
const pack = migrateFixturePack(sourceFixture.pack);
const learnerProjection = projectLearnerPack(pack);
const evaluationManifest = buildEvaluationManifest(pack);
mkdirSync(fixtureDir, { recursive: true });
writeJson('valid-complete-pack.json', {
  fixtureId: 'valid-complete-pack-v1.2.0', pack, learnerProjection,
  evaluationManifestFile: 'evaluator-manifest.v1.2.0.json', expected: { pass: true, errorIds: [] },
});
writeJson('evaluator-manifest.v1.2.0.json', evaluationManifest);
writeJson('valid-hints-feedback-all-interactions.json', {
  fixtureId: 'valid-hints-feedback-all-interactions-v1.2.0', baseFixture: 'valid-complete-pack.json', mutations: [],
  expected: { pass: true, errorIds: [] },
});

const invalidFixtures = [
  {
    filename: 'invalid-missing-second-hint.json',
    mutations: [
      { op: 'remove-index', path: '/pack/puzzleInstances/0/steps/0/hints/1' },
      { op: 'remove-index', path: '/learnerProjection/puzzles/0/steps/0/hints/1' },
    ],
    errorIds: ['PROJECTION-SCHEMA-001', 'SCHEMA-001'],
  },
  {
    filename: 'invalid-duplicate-hint-level.json',
    mutations: [
      { op: 'replace', path: '/pack/puzzleInstances/0/steps/0/hints/1/level', value: 1 },
      { op: 'replace', path: '/learnerProjection/puzzles/0/steps/0/hints/1/level', value: 1 },
    ],
    errorIds: ['HINT-LEVEL-001', 'VERSION-CHECKSUM-001'],
  },
  {
    filename: 'invalid-hint-order.json',
    mutations: [
      { op: 'replace', path: '/pack/puzzleInstances/0/steps/0/hints/0/level', value: 2 },
      { op: 'replace', path: '/pack/puzzleInstances/0/steps/0/hints/1/level', value: 1 },
      { op: 'replace', path: '/learnerProjection/puzzles/0/steps/0/hints/0/level', value: 2 },
      { op: 'replace', path: '/learnerProjection/puzzles/0/steps/0/hints/1/level', value: 1 },
    ],
    errorIds: ['HINT-LEVEL-001', 'VERSION-CHECKSUM-001'],
  },
  {
    filename: 'invalid-feedback-reference.json',
    mutations: [
      { op: 'replace', path: '/pack/puzzleInstances/0/steps/0/answerVariants/0/feedbackRefId', value: 'missing-feedback' },
      { op: 'replace', path: '/evaluationManifest/puzzles/0/steps/0/responseRoutes/0/feedbackRefId', value: 'missing-feedback' },
    ],
    errorIds: ['FEEDBACK-REF-001', 'VERSION-CHECKSUM-001'],
  },
  {
    filename: 'invalid-duplicate-feedback-id.json',
    mutations: [
      { op: 'replace', path: '/pack/puzzleInstances/0/steps/0/feedbackMessages/1/id', value: 'edition-01-step-1-feedback-accept' },
      { op: 'replace', path: '/pack/puzzleInstances/0/steps/0/answerVariants/1/feedbackRefId', value: 'edition-01-step-1-feedback-accept' },
      { op: 'replace', path: '/learnerProjection/puzzles/0/steps/0/feedbackMessages/1/id', value: 'edition-01-step-1-feedback-accept' },
      { op: 'replace', path: '/evaluationManifest/puzzles/0/steps/0/responseRoutes/1/feedbackRefId', value: 'edition-01-step-1-feedback-accept' },
    ],
    errorIds: ['FEEDBACK-ID-001', 'FEEDBACK-REF-001', 'GRAPH-ID-001', 'VERSION-CHECKSUM-001'],
  },
  {
    filename: 'invalid-feedback-locale-no-fallback.json',
    mutations: [
      { op: 'replace', path: '/pack/puzzleInstances/0/steps/0/feedbackMessages/1/locale', value: 'en-MY' },
      { op: 'replace', path: '/learnerProjection/puzzles/0/steps/0/feedbackMessages/1/locale', value: 'en-MY' },
    ],
    errorIds: ['FEEDBACK-LOCALE-001', 'VERSION-CHECKSUM-001'],
  },
  {
    filename: 'invalid-hint-locale-no-fallback.json',
    mutations: [
      { op: 'replace', path: '/pack/puzzleInstances/0/steps/0/hints/1/locale', value: 'en-MY' },
      { op: 'replace', path: '/learnerProjection/puzzles/0/steps/0/hints/1/locale', value: 'en-MY' },
    ],
    errorIds: ['HINT-LOCALE-001', 'VERSION-CHECKSUM-001'],
  },
  {
    filename: 'invalid-conflicting-feedback-route.json',
    mutations: [
      { op: 'append', path: '/pack/puzzleInstances/0/steps/0/answerVariants', value: {
        id: 'edition-01-step-1-answer-conflict', response: { kind: 'situation-register-choice', optionId: 'edition-01-step-1-option-a' },
        decision: 'reject', rationale: 'Synthetic conflicting route.', feedbackRefId: 'edition-01-step-1-feedback-reject',
      } },
      { op: 'append', path: '/evaluationManifest/puzzles/0/steps/0/responseRoutes', value: {
        response: { kind: 'situation-register-choice', optionId: 'edition-01-step-1-option-a' }, outcome: 'rejected',
        feedbackRefId: 'edition-01-step-1-feedback-reject',
      } },
    ],
    errorIds: ['INTERACTION-ANSWER-CONFLICT-001', 'VERSION-CHECKSUM-001'],
  },
  {
    filename: 'invalid-template-response-kind.json',
    mutations: [
      { op: 'replace', path: '/pack/puzzleInstances/0/steps/0/answerVariants/0/response', value: { kind: 'sentence-ordering', orderedItemIds: ['unknown-a', 'unknown-b'] } },
      { op: 'replace', path: '/evaluationManifest/puzzles/0/steps/0/responseRoutes/0/response', value: { kind: 'sentence-ordering', orderedItemIds: ['unknown-a', 'unknown-b'] } },
    ],
    errorIds: ['INTERACTION-ANSWER-KIND-001', 'VERSION-CHECKSUM-001'],
  },
  {
    filename: 'invalid-projection-route-leak.json',
    mutations: [
      { op: 'add', path: '/learnerProjection/puzzles/0/steps/0/feedbackRefId', value: 'edition-01-step-1-feedback-accept' },
      { op: 'add', path: '/learnerProjection/puzzles/0/steps/0/answerVariantId', value: 'edition-01-step-1-answer-1' },
      { op: 'add', path: '/learnerProjection/puzzles/0/steps/0/decision', value: 'accept' },
      { op: 'add', path: '/learnerProjection/puzzles/0/steps/0/rationale', value: 'Internal rationale.' },
      { op: 'add', path: '/learnerProjection/puzzles/0/steps/0/rightsStatus', value: 'cleared' },
      { op: 'add', path: '/learnerProjection/puzzles/0/steps/0/runId', value: 'run-synthetic' },
      { op: 'add', path: '/learnerProjection/puzzles/0/steps/0/releaseStatus', value: 'agent-reviewed' },
      { op: 'add', path: '/learnerProjection/puzzles/0/steps/0/workflowStatus', value: 'agent-review-pending' },
    ],
    errorIds: ['PROJECTION-ALLOWLIST-001', 'PROJECTION-INTERNAL-001', 'PROJECTION-SCHEMA-001'],
  },
  {
    filename: 'invalid-evaluator-version-reference.json',
    mutations: [
      { op: 'replace', path: '/evaluationManifest/contentRef/packVersion', value: '9.9.9' },
    ],
    errorIds: ['EVALUATOR-MISMATCH-001'],
  },
];
for (const { filename, mutations, errorIds } of invalidFixtures) writeJson(filename, {
  fixtureId: filename.replace(/\.json$/, ''), baseFixture: 'valid-complete-pack.json', mutations,
  expected: { pass: false, errorIds },
});

const withdrawal = clone(pack);
const withdrawnPuzzle = withdrawal.puzzleInstances[0];
const withdrawnStep = withdrawnPuzzle.steps[0];
const restrictedMessage = withdrawnStep.feedbackMessages[1];
const restrictedText = restrictedMessage.text;
const oldProjection = projectLearnerPack(pack);
const oldProjectedPuzzle = oldProjection.puzzles.find(({ id }) => id === withdrawnPuzzle.id);
const oldProjectedStep = oldProjectedPuzzle.steps.find(({ id }) => id === withdrawnStep.id);
const oldPackVersion = oldProjection.contentVersionRef;
const oldPuzzleVersion = oldProjectedPuzzle.contentVersionRef;
const oldRejectedVariant = withdrawnStep.answerVariants.find(({ decision }) => decision === 'reject');
const historicalAttemptBeforeWithdrawal = {
  packRef: { packId: pack.packId, packVersion: pack.packVersion, schemaVersion: pack.schemaVersion, contentVersionId: oldPackVersion.id, checksum: oldPackVersion.checksum },
  puzzleRef: { id: withdrawnPuzzle.id, contentVersionId: oldPuzzleVersion.id, checksum: oldPuzzleVersion.checksum },
  templateRef: withdrawnPuzzle.templateRef, stepId: withdrawnStep.id, response: oldRejectedVariant.response,
  feedbackRefId: oldRejectedVariant.feedbackRefId, feedbackText: restrictedMessage.text,
};
restrictedMessage.text = 'Synthetic replacement after rights withdrawal; not for historical replay.';
withdrawal.packVersion = '1.2.1';
withdrawal.contentVersions = withdrawal.contentVersions.map((version) => ({
  ...version,
  ...(version.entityType === 'pack' ? { id: 'pack-version-2', entityVersion: '1.2.1' } : {}),
  ...(version.entityType === 'puzzle' ? { id: `${version.entityId}-version-2`, entityVersion: '1.2.1' } : {}),
}));
recomputeVersionChecksums(withdrawal);
const newProjection = projectLearnerPack(withdrawal);
const newProjectedPuzzle = newProjection.puzzles.find(({ id }) => id === withdrawnPuzzle.id);
const redactedHistoricalAttempt = {
  ...historicalAttemptBeforeWithdrawal,
  historyStatus: 'rights-redacted',
  feedbackRefStatus: 'redacted',
  feedbackText: null,
  redactedMessageIds: [restrictedMessage.id],
};
mkdirSync(path.join(fixtureDir, 'examples'), { recursive: true });
writeFileSync(path.join(fixtureDir, 'examples/rights-withdrawal-redaction.v1.2.0.json'), `${JSON.stringify({
  exampleId: 'rights-withdrawal-redaction-v1.2.0', restrictedText,
  oldProjectionRef: oldPackVersion, newProjectionRef: newProjection.contentVersionRef,
  oldAttemptBeforeWithdrawal: historicalAttemptBeforeWithdrawal,
  oldAttemptAfterWithdrawal: redactedHistoricalAttempt,
  newProjectionExcerpt: {
    puzzleContentVersionRef: newProjectedPuzzle.contentVersionRef,
    step: newProjectedPuzzle.steps.find(({ id }) => id === withdrawnStep.id),
  },
  expected: {
    restrictedTextInNewProjection: false, historicalTextAfterWithdrawal: null,
    historicalPackRefPreserved: true, replacementTextAppliedToOldAttempt: false,
  },
}, null, 2)}\n`);

console.log('Generated immutable v1.2.0 schemas and synthetic fixtures.');
