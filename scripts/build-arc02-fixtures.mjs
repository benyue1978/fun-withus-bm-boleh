import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { buildEvaluationManifest } from './evaluation-manifest.mjs';
import { projectLearnerPack } from './learner-projection.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaDir = path.join(root, 'content/schema');
const outputDir = path.join(schemaDir, 'fixtures/v1.1.0');
const clone = (value) => structuredClone(value);
const object = (required, properties) => ({ type: 'object', additionalProperties: false, required, properties });
const ref = (name) => ({ $ref: `#/$defs/${name}` });
const array = (items, minItems, maxItems) => ({ type: 'array', minItems, ...(maxItems ? { maxItems } : {}), items });
const interactionKinds = [
  'situation-register-choice',
  'word-form-meaning',
  'sentence-ordering',
  'context-expression-matching',
];

function buildContentSchema() {
  const schema = JSON.parse(readFileSync(path.join(schemaDir, 'content.schema.json'), 'utf8'));
  schema.$id = 'https://bm-boleh.example/schemas/content-v1.1.0.schema.json';
  schema.title = 'BM Boleh portable content pack v1.1.0';
  schema.properties.schemaVersion.const = '1.1.0';
  const defs = schema.$defs;
  const id = { $ref: '#/$defs/id' };
  const text = { type: 'string', minLength: 1 };
  const safeVersion = { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER };
  const item = object(['id', 'text'], { id, text });
  const option = object(['id', 'label', 'register'], {
    id, label: text, register: { enum: ['casual', 'neutral', 'formal'] },
  });
  const matchingPair = object(['leftItemId', 'rightItemId'], { leftItemId: id, rightItemId: id });

  defs.template = object(['id', 'version', 'interactionKind', 'normalizationPolicy', 'evaluationPolicy', 'a11yContract'], {
    id, version: safeVersion, interactionKind: { enum: interactionKinds },
    normalizationPolicy: text, evaluationPolicy: text, a11yContract: text,
  });
  defs.templateRef.properties.version = safeVersion;
  defs.spark.properties.highlightRefIds = { type: 'array', minItems: 1, uniqueItems: true, items: id };
  defs.highlightRef.properties.startOffset.maximum = Number.MAX_SAFE_INTEGER;
  defs.highlightRef.properties.endOffset.maximum = Number.MAX_SAFE_INTEGER;
  defs.situationRegisterChoice = object(['kind', 'options'], {
    kind: { const: 'situation-register-choice' }, options: array(ref('interactionOption'), 2, 6),
  });
  defs.wordFormMeaning = object(['kind', 'forms', 'meanings'], {
    kind: { const: 'word-form-meaning' }, forms: array(ref('interactionTextItem'), 1, 1),
    meanings: array(ref('interactionTextItem'), 2, 6),
  });
  defs.sentenceOrdering = object(['kind', 'items'], {
    kind: { const: 'sentence-ordering' }, items: array(ref('interactionTextItem'), 2, 10),
  });
  defs.contextExpressionMatching = object(['kind', 'leftItems', 'rightItems'], {
    kind: { const: 'context-expression-matching' }, leftItems: array(ref('interactionTextItem'), 2, 5),
    rightItems: array(ref('interactionTextItem'), 2, 5),
  });
  defs.interaction = { oneOf: interactionKinds.map((kind) => ref({
    'situation-register-choice': 'situationRegisterChoice',
    'word-form-meaning': 'wordFormMeaning',
    'sentence-ordering': 'sentenceOrdering',
    'context-expression-matching': 'contextExpressionMatching',
  }[kind])) };
  defs.answerResponse = { oneOf: [
    object(['kind', 'optionId'], { kind: { const: 'situation-register-choice' }, optionId: id }),
    object(['kind', 'formId', 'meaningId'], { kind: { const: 'word-form-meaning' }, formId: id, meaningId: id }),
    object(['kind', 'orderedItemIds'], { kind: { const: 'sentence-ordering' }, orderedItemIds: { ...array(id, 1, 10), uniqueItems: true } }),
    object(['kind', 'pairs'], { kind: { const: 'context-expression-matching' }, pairs: { ...array(ref('matchingPair'), 1, 5), uniqueItems: true } }),
  ] };
  defs.interactionOption = option;
  defs.interactionTextItem = item;
  defs.matchingPair = matchingPair;
  defs.answerVariant = object(['id', 'response', 'decision', 'rationale'], {
    id, response: ref('answerResponse'), decision: { enum: ['accept', 'reject'] }, rationale: text,
    editorialReviewIds: { $ref: '#/$defs/linkList' },
  });
  defs.step = object(['id', 'sequence', 'targetId', 'prompt', 'interaction', 'answerVariants'], {
    id, sequence: { type: 'integer', minimum: 1 }, targetId: id, prompt: text,
    interaction: ref('interaction'), answerVariants: array(ref('answerVariant'), 1),
  });
  defs.step.properties.sequence.maximum = Number.MAX_SAFE_INTEGER;
  return schema;
}

function buildProjectionSchema(contentSchema) {
  const schema = JSON.parse(readFileSync(path.join(schemaDir, 'learner-projection.schema.json'), 'utf8'));
  schema.$id = 'https://bm-boleh.example/schemas/learner-projection-v1.1.0.schema.json';
  for (const key of ['$ref']) {
    const replaceRefs = (value) => {
      if (Array.isArray(value)) return value.map(replaceRefs);
      if (!value || typeof value !== 'object') return value;
      for (const [property, child] of Object.entries(value)) {
        if (property === key && typeof child === 'string') value[property] = child.replace('content-v1.schema.json', 'content-v1.1.0.schema.json');
        else value[property] = replaceRefs(child);
      }
      return value;
    };
    replaceRefs(schema);
  }
  schema.properties.schemaVersion.const = '1.1.0';
  const contentVersionRef = object(['id', 'checksum'], {
    id: { $ref: `${contentSchema.$id}#/$defs/id` }, checksum: { type: 'string', pattern: '^[a-f0-9]{64}$' },
  });
  schema.required.push('contentVersionRef');
  schema.properties.contentVersionRef = contentVersionRef;
  schema.$defs.puzzle.required.push('contentVersionRef');
  schema.$defs.puzzle.properties.contentVersionRef = contentVersionRef;
  schema.$defs.templateRef.properties.version.maximum = Number.MAX_SAFE_INTEGER;
  schema.$defs.highlightRef.properties.startOffset.maximum = Number.MAX_SAFE_INTEGER;
  schema.$defs.highlightRef.properties.endOffset.maximum = Number.MAX_SAFE_INTEGER;
  schema.$defs.step = object(['id', 'sequence', 'targetId', 'prompt', 'interaction'], {
    id: { $ref: `${contentSchema.$id}#/$defs/id` }, sequence: { type: 'integer', minimum: 1 },
    targetId: { $ref: `${contentSchema.$id}#/$defs/id` }, prompt: { type: 'string', minLength: 1 },
    interaction: { $ref: `${contentSchema.$id}#/$defs/interaction` },
  });
  schema.$defs.step.properties.sequence.maximum = Number.MAX_SAFE_INTEGER;
  return schema;
}

function buildEvaluationSchema(contentSchema) {
  const id = { $ref: `${contentSchema.$id}#/$defs/id` };
  const semver = { $ref: `${contentSchema.$id}#/$defs/semver` };
  const templateRef = { $ref: `${contentSchema.$id}#/$defs/templateRef` };
  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: 'https://bm-boleh.example/schemas/evaluation-manifest-v1.1.0.schema.json',
    title: 'BM Boleh v1.1.0 evaluator-only manifest',
    ...object(['format', 'manifestVersion', 'contentRef', 'puzzles'], {
      format: { const: 'bm-boleh-evaluation-manifest' }, manifestVersion: { const: '1.1.0' },
      contentRef: object(['schemaVersion', 'packId', 'packVersion', 'checksum'], {
        schemaVersion: { const: '1.1.0' }, packId: id, packVersion: semver,
        checksum: { type: 'string', pattern: '^[a-f0-9]{64}$' },
      }),
      puzzles: array(object(['id', 'templateRef', 'steps'], {
        id, templateRef, steps: array(object(['id', 'acceptedResponses'], {
          id,
          acceptedResponses: array({ $ref: `${contentSchema.$id}#/$defs/answerResponse` }, 1),
        }), 5, 5),
      }), 30, 30),
    }),
  };
}

function migrateFixturePack(source) {
  const pack = clone(source);
  pack.schemaVersion = '1.1.0';
  pack.packVersion = '1.1.0';
  const templateByOldId = new Map([
    ['choice.v1', ['situation-register.v1', 'situation-register-choice', 'option-id-exact', 'single-response', 'semantic-option-list']],
    ['recall.v1', ['word-form-meaning.v1', 'word-form-meaning', 'id-pair-exact', 'single-pair', 'semantic-form-and-meaning']],
    ['reorder.v1', ['sentence-ordering.v1', 'sentence-ordering', 'id-sequence-exact', 'full-order', 'keyboard-reorder']],
    ['dialogue.v1', ['context-expression-matching.v1', 'context-expression-matching', 'id-pairs-exact', 'one-to-one-matching', 'keyboard-pairing']],
  ]);
  const interactionKindById = new Map();
  pack.templates = pack.templates.map((template) => {
    const [id, interactionKind, normalizationPolicy, evaluationPolicy, a11yContract] = templateByOldId.get(template.id);
    interactionKindById.set(id, interactionKind);
    return { id, version: template.version, interactionKind, normalizationPolicy, evaluationPolicy, a11yContract };
  });
  for (const puzzle of pack.puzzleInstances) {
    const [templateId] = templateByOldId.get(puzzle.templateRef.id);
    const kind = interactionKindById.get(templateId);
    puzzle.templateRef.id = templateId;
    for (const step of puzzle.steps) {
      const oldOptions = step.options;
      const acceptedId = oldOptions.find((entry) => entry.correct).id;
      let interaction;
      let response;
      if (kind === 'situation-register-choice') {
        interaction = { kind, options: oldOptions.map((entry, index) => ({
          id: entry.id, label: entry.label, register: index === 0 ? 'casual' : 'formal',
        })) };
        response = { kind, optionId: acceptedId };
      } else if (kind === 'word-form-meaning') {
        const formId = `${step.id}-form`;
        const meanings = oldOptions.map((entry, index) => ({
          id: `${step.id}-meaning-${index + 1}`, text: entry.label,
        }));
        interaction = { kind, forms: [{ id: formId, text: 'Synthetic word form' }], meanings };
        response = { kind, formId, meaningId: meanings[0].id };
      } else if (kind === 'sentence-ordering') {
        const items = [1, 2, 3].map((index) => ({ id: `${step.id}-item-${index}`, text: `Synthetic segment ${index}` }));
        interaction = { kind, items };
        response = { kind, orderedItemIds: [items[1].id, items[0].id, items[2].id] };
      } else {
        const leftItems = [1, 2].map((index) => ({ id: `${step.id}-context-${index}`, text: `Synthetic context ${index}` }));
        const rightItems = [1, 2].map((index) => ({ id: `${step.id}-expression-${index}`, text: `Synthetic expression ${index}` }));
        interaction = { kind, leftItems, rightItems };
        response = { kind, pairs: leftItems.map((entry, index) => ({ leftItemId: entry.id, rightItemId: rightItems[index].id })) };
      }
      step.interaction = interaction;
      delete step.options;
      step.answerVariants = step.answerVariants.map((variant) => {
        delete variant.normalizedValue;
        return { ...variant, response };
      });
    }
  }
  pack.contentVersions = pack.contentVersions.map((version) => ({
    ...version,
    ...(version.entityType === 'pack' ? { entityVersion: pack.packVersion } : {}),
    status: 'immutable',
  }));
  for (const puzzle of pack.puzzleInstances) pack.contentVersions.push({
    id: `${puzzle.id}-version-1`, packId: pack.packId, entityType: 'puzzle',
    entityId: puzzle.id, entityVersion: '1.1.0', checksum: '', status: 'immutable',
  });
  const orderingPuzzle = pack.puzzleInstances.find(({ templateRef }) => templateRef.id === 'sentence-ordering.v1');
  const orderingStep = orderingPuzzle.steps[0];
  const orderingItems = orderingStep.interaction.items;
  orderingStep.answerVariants.push({
    id: `${orderingStep.id}-answer-reject-alt-order`,
    response: { kind: 'sentence-ordering', orderedItemIds: [orderingItems[0].id, orderingItems[1].id, orderingItems[2].id] },
    decision: 'reject', rationale: 'Synthetic rejected alternative order.',
  });
  const versionEntities = new Map([
    [`pack:${pack.packId}`, pack],
    ...pack.arcs.map((entity) => [`arc:${entity.id}`, entity]),
    ...pack.editions.map((entity) => [`edition:${entity.id}`, entity]),
    ...pack.targets.map((entity) => [`target:${entity.id}`, entity]),
    ...pack.puzzleInstances.map((entity) => [`puzzle:${entity.id}`, entity]),
    ...pack.sparks.map((entity) => [`spark:${entity.id}`, entity]),
    ...pack.reviewPrompts.map((entity) => [`reviewPrompt:${entity.id}`, entity]),
  ]);
  pack.contentVersions = pack.contentVersions.map((version) => {
    const subject = versionEntities.get(`${version.entityType}:${version.entityId}`);
    const checksum = version.entityType === 'pack' ? packContentChecksum(pack) : canonicalChecksum(subject);
    return { ...version, checksum };
  });
  return pack;
}

const contentSchema = buildContentSchema();
const projectionSchema = buildProjectionSchema(contentSchema);
const evaluationSchema = buildEvaluationSchema(contentSchema);
writeFileSync(path.join(schemaDir, 'content.schema.v1.1.0.json'), `${JSON.stringify(contentSchema, null, 2)}\n`);
writeFileSync(path.join(schemaDir, 'learner-projection.v1.1.0.schema.json'), `${JSON.stringify(projectionSchema, null, 2)}\n`);
writeFileSync(path.join(schemaDir, 'evaluation-manifest.v1.1.0.schema.json'), `${JSON.stringify(evaluationSchema, null, 2)}\n`);

const baseFixture = JSON.parse(readFileSync(path.join(schemaDir, 'fixtures/valid-complete-pack.json'), 'utf8'));
const pack = migrateFixturePack(baseFixture.pack);
mkdirSync(outputDir, { recursive: true });
const fixture = {
  fixtureId: 'valid-complete-pack-v1.1.0', pack,
  learnerProjection: projectLearnerPack(pack), evaluationManifestFile: 'evaluator-manifest.v1.1.0.json', expected: { pass: true, errorIds: [] },
};
writeFileSync(path.join(outputDir, 'valid-complete-pack.json'), `${JSON.stringify(fixture, null, 2)}\n`);
const duplicateMemberFixture = {
  fixtureId: 'invalid-duplicate-json-key-v1.1.0', pack: { schemaVersion: '1.1.0' }, learnerProjection: null,
  expected: { pass: false, errorIds: ['CONTENT-JSON-DUPLICATE-KEY-001'] },
};
const duplicateMemberSource = JSON.stringify(duplicateMemberFixture, null, 2).replace(
  '"schemaVersion": "1.1.0"',
  '"schemaVersion": "1.1.0",\n    "schemaVersion": "1.1.0"',
);
if (duplicateMemberSource === JSON.stringify(duplicateMemberFixture, null, 2)) throw new Error('Could not place duplicate JSON member in the v1.1.0 fixture.');
writeFileSync(path.join(outputDir, 'invalid-duplicate-json-key.json'), `${duplicateMemberSource}\n`);
const evaluationManifest = buildEvaluationManifest(pack);
writeFileSync(path.join(outputDir, 'evaluator-manifest.v1.1.0.json'), `${JSON.stringify(evaluationManifest, null, 2)}\n`);
const invalidSelectedManifest = clone(evaluationManifest);
invalidSelectedManifest.puzzles[0].templateRef.version = 2;
mkdirSync(path.join(outputDir, 'support'), { recursive: true });
writeFileSync(path.join(outputDir, 'support/evaluator-manifest-invalid-selection.json'), `${JSON.stringify(invalidSelectedManifest, null, 2)}\n`);

function writeMalformedUtf8Json(filename, value, marker) {
  const bytes = Buffer.from(`${JSON.stringify(value, null, 2)}\n`, 'utf8');
  const markerBytes = Buffer.from(marker, 'utf8');
  const markerIndex = bytes.indexOf(markerBytes);
  if (markerIndex < 0) throw new Error(`Could not find malformed-UTF-8 marker ${marker} in ${filename}.`);
  bytes[markerIndex + Math.floor(markerBytes.length / 2)] = 0xff;
  writeFileSync(path.join(outputDir, 'support', filename), bytes);
}

writeMalformedUtf8Json('malformed-utf8-pack.json', pack, 'Synthetic arc 1');
writeMalformedUtf8Json('malformed-utf8-projection.json', fixture.learnerProjection, 'Synthetic Spark');
writeMalformedUtf8Json('malformed-utf8-evaluator.json', evaluationManifest, 'bm-boleh-evaluation-manifest');

writeFileSync(path.join(outputDir, 'support/learner-projection-v1.1.0.json'), `${JSON.stringify(fixture.learnerProjection, null, 2)}\n`);
const roundedExternalPackSource = JSON.stringify(pack, null, 2).replace(
  '"sequence": 1,', '"sequence": 1.0000000000000000000001,',
);
if (roundedExternalPackSource === JSON.stringify(pack, null, 2)) throw new Error('Could not place a rounded fractional integer token in the external v1.1.0 pack.');
writeFileSync(path.join(outputDir, 'support/external-pack-rounded-token-v1.1.0.json'), `${roundedExternalPackSource}\n`);

const externalPackFixture = {
  fixtureId: 'invalid-rounded-external-pack-v1.1.0',
  packFile: 'support/external-pack-rounded-token-v1.1.0.json',
  learnerProjectionFile: 'support/learner-projection-v1.1.0.json',
  evaluationManifestFile: 'evaluator-manifest.v1.1.0.json',
  expected: { pass: false, errorIds: ['CONTENT-NUMBER-001'] },
};
writeFileSync(path.join(outputDir, 'invalid-rounded-external-pack.json'), `${JSON.stringify(externalPackFixture, null, 2)}\n`);
writeFileSync(path.join(outputDir, 'invalid-rounded-external-pack-inherited-version.json'), `${JSON.stringify({
  ...externalPackFixture,
  fixtureId: 'invalid-rounded-external-pack-inherited-version-v1.1.0',
  baseFixture: '../valid-complete-pack.json',
}, null, 2)}\n`);

const roundedMutationToken = '1.0000000000000000000001';
for (const { filename, op, mutationPath, expectedIds } of [
  { filename: 'invalid-rounded-replace-mutation-token.json', op: 'replace', mutationPath: '/pack/puzzleInstances/0/steps/0/sequence', expectedIds: ['CONTENT-NUMBER-001'] },
  { filename: 'invalid-rounded-add-mutation-token.json', op: 'add', mutationPath: '/pack/puzzleInstances/0/steps/0/sequenceAlias', expectedIds: ['CONTENT-NUMBER-001', 'SCHEMA-001'] },
  { filename: 'invalid-rounded-append-mutation-token.json', op: 'append', mutationPath: '/pack/puzzleInstances/0/stepIds', expectedIds: ['CONTENT-NUMBER-001', 'SCHEMA-001'] },
]) {
  const mutationFixture = {
    fixtureId: filename.replace(/\.json$/, ''),
    baseFixture: 'valid-complete-pack.json',
    mutations: [{ op, path: mutationPath, value: 1 }],
    expected: { pass: false, errorIds: expectedIds },
  };
  const source = JSON.stringify(mutationFixture, null, 2).replace('"value": 1', `"value": ${roundedMutationToken}`);
  if (!source.includes(`"value": ${roundedMutationToken}`)) throw new Error(`Could not place rounded numeric token in ${filename}.`);
  writeFileSync(path.join(outputDir, filename), `${source}\n`);
}

const acceptedChoiceResponse = clone(pack.puzzleInstances[0].steps[0].answerVariants[0].response);
const acceptedMatchingResponse = clone(pack.puzzleInstances[3].steps[0].answerVariants[0].response);
acceptedMatchingResponse.pairs.reverse();

const invalids = [
  ['invalid-unsupported-version.json', [{ op: 'replace', path: '/pack/schemaVersion', value: '9.0.0' }], ['VERSION-UNSUPPORTED-001']],
  ['invalid-non-string-version.json', [{ op: 'replace', path: '/pack/schemaVersion', value: { toString: 0 } }], ['VERSION-UNSUPPORTED-001']],
  ['invalid-unsafe-template-version.json', [
    { op: 'replace', path: '/pack/templates/0/version', value: Number.MAX_SAFE_INTEGER + 1 },
    { op: 'replace', path: '/learnerProjection/puzzles/0/templateRef/version', value: Number.MAX_SAFE_INTEGER + 1 },
  ], ['CONTENT-NUMBER-001', 'PROJECTION-NUMBER-001', 'PROJECTION-SCHEMA-001', 'SCHEMA-001']],
  ['invalid-unsafe-schema-integers.json', [
    { op: 'replace', path: '/pack/highlightRefs/0/startOffset', value: Number.MAX_SAFE_INTEGER + 1 },
    { op: 'replace', path: '/learnerProjection/highlightRefs/0/startOffset', value: Number.MAX_SAFE_INTEGER + 1 },
  ], ['CONTENT-NUMBER-001', 'PROJECTION-NUMBER-001', 'PROJECTION-SCHEMA-001', 'SCHEMA-001']],
  ['invalid-unsafe-step-sequence.json', [
    { op: 'replace', path: '/pack/puzzleInstances/0/steps/0/sequence', value: Number.MAX_SAFE_INTEGER + 1 },
    { op: 'replace', path: '/learnerProjection/puzzles/0/steps/0/sequence', value: Number.MAX_SAFE_INTEGER + 1 },
  ], ['CONTENT-NUMBER-001', 'PROJECTION-NUMBER-001', 'PROJECTION-SCHEMA-001', 'SCHEMA-001']],
  ['invalid-empty-spark-highlights.json', [{ op: 'replace', path: '/pack/sparks/0/highlightRefIds', value: [] }], ['SCHEMA-001']],
  ['invalid-missing-puzzle-version.json', [{ op: 'remove-index', path: '/pack/contentVersions/2' }], ['VERSION-PUZZLE-CARDINALITY-001']],
  ['invalid-duplicate-interaction-id.json', [{ op: 'replace', path: '/pack/puzzleInstances/0/steps/0/interaction/options/1/id', value: 'edition-01-step-1-option-a' }], ['GRAPH-ID-001', 'VERSION-CHECKSUM-001']],
  ['invalid-dangling-answer-reference.json', [{ op: 'replace', path: '/pack/puzzleInstances/0/steps/0/answerVariants/0/response/optionId', value: 'missing-option' }], ['INTERACTION-ITEM-REF-001', 'VERSION-CHECKSUM-001']],
  ['invalid-template-interaction-kind.json', [{ op: 'replace', path: '/pack/templates/0/interactionKind', value: 'sentence-ordering' }], ['INTERACTION-TEMPLATE-001', 'VERSION-CHECKSUM-001']],
  ['invalid-order-cardinality.json', [{ op: 'remove-last', path: '/pack/puzzleInstances/2/steps/0/answerVariants/0/response/orderedItemIds' }], ['INTERACTION-ORDER-CARDINALITY-001', 'VERSION-CHECKSUM-001']],
  ['invalid-duplicate-match-pair.json', [{ op: 'replace', path: '/pack/puzzleInstances/3/steps/0/answerVariants/0/response/pairs/1/leftItemId', value: 'edition-04-step-1-context-1' }], ['INTERACTION-MATCH-COVERAGE-001', 'INTERACTION-MATCH-PAIR-001', 'VERSION-CHECKSUM-001']],
  ['invalid-highlight-checksum.json', [{ op: 'replace', path: '/pack/highlightRefs/0/bodyChecksum', value: '0'.repeat(64) }], ['GRAPH-HIGHLIGHT-001', 'VERSION-CHECKSUM-001']],
  ['invalid-template-version-reference.json', [{ op: 'replace', path: '/pack/puzzleInstances/0/templateRef/version', value: 2 }], ['GRAPH-TEMPLATE-001', 'VERSION-CHECKSUM-001']],
  ['invalid-evaluator-manifest-mismatch.json', [{ op: 'replace', path: '/evaluationManifest/puzzles/0/steps/0/acceptedResponses/0/optionId', value: 'missing-option' }], ['EVALUATOR-MISMATCH-001']],
  ['invalid-evaluator-manifest-missing.json', [{ op: 'remove', path: '/evaluationManifest' }], ['EVALUATOR-SCHEMA-001']],
  ['invalid-evaluator-manifest-workflow.json', [{ op: 'add', path: '/evaluationManifest/puzzles/0/workflowStatus', value: 'agent-reviewed' }], ['EVALUATOR-SCHEMA-001']],
  ['invalid-response-kind.json', [{ op: 'replace', path: '/pack/puzzleInstances/1/steps/0/answerVariants/0/response', value: { kind: 'sentence-ordering', orderedItemIds: ['foreign-item'] } }], ['INTERACTION-ANSWER-KIND-001', 'VERSION-CHECKSUM-001']],
  ['invalid-conflicting-choice-decisions.json', [{ op: 'append', path: '/pack/puzzleInstances/0/steps/0/answerVariants', value: {
    id: 'edition-01-step-1-answer-conflict', response: acceptedChoiceResponse,
    decision: 'reject', rationale: 'Synthetic conflicting decision.',
  } }], ['INTERACTION-ANSWER-CONFLICT-001', 'VERSION-CHECKSUM-001']],
  ['invalid-conflicting-matching-decisions.json', [{ op: 'append', path: '/pack/puzzleInstances/3/steps/0/answerVariants', value: {
    id: 'edition-04-step-1-answer-conflict', response: acceptedMatchingResponse,
    decision: 'reject', rationale: 'Synthetic conflicting pair order.',
  } }], ['INTERACTION-ANSWER-CONFLICT-001', 'VERSION-CHECKSUM-001']],
  ['invalid-pack-unicode.json', [{ op: 'replace', path: '/pack/puzzleInstances/0/steps/0/prompt', value: String.fromCharCode(0xd800) }], ['CONTENT-UNICODE-001']],
  ['invalid-projection-unicode.json', [{ op: 'replace', path: '/learnerProjection/puzzles/0/steps/0/prompt', value: String.fromCharCode(0xd800) }], ['PROJECTION-UNICODE-001']],
  ['invalid-selected-evaluator-manifest.json', [], ['EVALUATOR-MISMATCH-001']],
  ['invalid-workflow-projection.json', [{ op: 'add', path: '/learnerProjection/puzzles/0/steps/0/workflowStatus', value: 'agent-review-pending' }], ['PROJECTION-ALLOWLIST-001', 'PROJECTION-INTERNAL-001', 'PROJECTION-SCHEMA-001']],
];
for (const [name, mutations, errorIds] of invalids) {
  writeFileSync(path.join(outputDir, name), `${JSON.stringify({
    fixtureId: path.basename(name, '.json'), baseFixture: 'valid-complete-pack.json', mutations,
    ...(name === 'invalid-selected-evaluator-manifest.json' ? { evaluationManifestFile: 'support/evaluator-manifest-invalid-selection.json' } : {}),
    expected: { pass: false, errorIds },
  }, null, 2)}\n`);
}

for (const [name, artifact, errorId] of [
  ['invalid-utf8-pack.json', ['packFile', 'support/malformed-utf8-pack.json'], 'CONTENT-UTF8-001'],
  ['invalid-utf8-projection.json', ['learnerProjectionFile', 'support/malformed-utf8-projection.json'], 'PROJECTION-UTF8-001'],
  ['invalid-utf8-evaluator.json', ['evaluationManifestFile', 'support/malformed-utf8-evaluator.json'], 'EVALUATOR-UTF8-001'],
]) {
  writeFileSync(path.join(outputDir, name), `${JSON.stringify({
    fixtureId: path.basename(name, '.json'), baseFixture: 'valid-complete-pack.json', mutations: [],
    [artifact[0]]: artifact[1], expected: { pass: false, errorIds: [errorId] },
  }, null, 2)}\n`);
}

const roundedIntegerFixture = {
  ...fixture, fixtureId: 'invalid-rounded-integer-token-v1.1.0',
  expected: { pass: false, errorIds: ['CONTENT-NUMBER-001'] },
};
const roundedIntegerSource = JSON.stringify(roundedIntegerFixture, null, 2).replace(
  '"sequence": 1,', '"sequence": 1.0000000000000000000001,',
);
if (roundedIntegerSource === JSON.stringify(roundedIntegerFixture, null, 2)) throw new Error('Could not place a rounded fractional integer token in the v1.1.0 fixture.');
writeFileSync(path.join(outputDir, 'invalid-rounded-integer-token.json'), `${roundedIntegerSource}\n`);

writeFileSync(path.join(outputDir, 'valid-sequence-order-is-significant.json'), `${JSON.stringify({
  fixtureId: 'valid-sequence-order-is-significant-v1.1.0', baseFixture: 'valid-complete-pack.json', mutations: [],
  expected: { pass: true, errorIds: [] },
}, null, 2)}\n`);
