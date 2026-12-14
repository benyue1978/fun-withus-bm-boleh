import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projectLearnerPack } from './learner-projection.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaDir = path.join(root, 'content/schema');
const outputDir = path.join(schemaDir, 'fixtures/v1.1.0');
const digest = (value) => createHash('sha256').update(value).digest('hex');
const clone = (value) => structuredClone(value);
const canonicalize = (value) => Array.isArray(value)
  ? value.map(canonicalize)
  : (!value || typeof value !== 'object'
    ? value
    : Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalize(value[key])])));
const canonicalChecksum = (value) => digest(JSON.stringify(canonicalize(value)));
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
  const item = object(['id', 'text'], { id, text });
  const option = object(['id', 'label', 'register'], {
    id, label: text, register: { enum: ['casual', 'neutral', 'formal'] },
  });
  const matchingPair = object(['leftItemId', 'rightItemId'], { leftItemId: id, rightItemId: id });

  defs.template = object(['id', 'version', 'interactionKind', 'normalizationPolicy', 'evaluationPolicy', 'a11yContract'], {
    id, version: { type: 'integer', minimum: 1 }, interactionKind: { enum: interactionKinds },
    normalizationPolicy: text, evaluationPolicy: text, a11yContract: text,
  });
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
  schema.$defs.step = object(['id', 'sequence', 'targetId', 'prompt', 'interaction', 'acceptedResponses'], {
    id: { $ref: `${contentSchema.$id}#/$defs/id` }, sequence: { type: 'integer', minimum: 1 },
    targetId: { $ref: `${contentSchema.$id}#/$defs/id` }, prompt: { type: 'string', minLength: 1 },
    interaction: { $ref: `${contentSchema.$id}#/$defs/interaction` },
    acceptedResponses: array({ $ref: `${contentSchema.$id}#/$defs/answerResponse` }, 1),
  });
  return schema;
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
  pack.contentVersions.push({
    id: `${pack.puzzleInstances[0].id}-version-1`, packId: pack.packId, entityType: 'puzzle',
    entityId: pack.puzzleInstances[0].id, entityVersion: '1.1.0',
    checksum: '', status: 'immutable',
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
    const subject = version.entityType === 'pack'
      ? Object.fromEntries(Object.entries(pack).filter(([key]) => key !== 'contentVersions'))
      : versionEntities.get(`${version.entityType}:${version.entityId}`);
    return { ...version, checksum: canonicalChecksum(subject) };
  });
  return pack;
}

const contentSchema = buildContentSchema();
const projectionSchema = buildProjectionSchema(contentSchema);
writeFileSync(path.join(schemaDir, 'content.schema.v1.1.0.json'), `${JSON.stringify(contentSchema, null, 2)}\n`);
writeFileSync(path.join(schemaDir, 'learner-projection.v1.1.0.schema.json'), `${JSON.stringify(projectionSchema, null, 2)}\n`);

const baseFixture = JSON.parse(readFileSync(path.join(schemaDir, 'fixtures/valid-complete-pack.json'), 'utf8'));
const pack = migrateFixturePack(baseFixture.pack);
mkdirSync(outputDir, { recursive: true });
const fixture = {
  fixtureId: 'valid-complete-pack-v1.1.0', pack,
  learnerProjection: projectLearnerPack(pack), expected: { pass: true, errorIds: [] },
};
writeFileSync(path.join(outputDir, 'valid-complete-pack.json'), `${JSON.stringify(fixture, null, 2)}\n`);

const invalids = [
  ['invalid-unsupported-version.json', [{ op: 'replace', path: '/pack/schemaVersion', value: '9.0.0' }], ['VERSION-UNSUPPORTED-001']],
  ['invalid-duplicate-interaction-id.json', [{ op: 'replace', path: '/pack/puzzleInstances/0/steps/0/interaction/options/1/id', value: 'edition-01-step-1-option-a' }], ['GRAPH-ID-001', 'VERSION-CHECKSUM-001']],
  ['invalid-dangling-answer-reference.json', [{ op: 'replace', path: '/pack/puzzleInstances/0/steps/0/answerVariants/0/response/optionId', value: 'missing-option' }], ['INTERACTION-ITEM-REF-001', 'VERSION-CHECKSUM-001']],
  ['invalid-template-interaction-kind.json', [{ op: 'replace', path: '/pack/templates/0/interactionKind', value: 'sentence-ordering' }], ['INTERACTION-TEMPLATE-001', 'VERSION-CHECKSUM-001']],
  ['invalid-order-cardinality.json', [{ op: 'remove-last', path: '/pack/puzzleInstances/2/steps/0/answerVariants/0/response/orderedItemIds' }], ['INTERACTION-ORDER-CARDINALITY-001', 'VERSION-CHECKSUM-001']],
  ['invalid-duplicate-match-pair.json', [{ op: 'replace', path: '/pack/puzzleInstances/3/steps/0/answerVariants/0/response/pairs/1/leftItemId', value: 'edition-04-step-1-context-1' }], ['INTERACTION-MATCH-COVERAGE-001', 'INTERACTION-MATCH-PAIR-001', 'VERSION-CHECKSUM-001']],
  ['invalid-highlight-checksum.json', [{ op: 'replace', path: '/pack/highlightRefs/0/bodyChecksum', value: '0'.repeat(64) }], ['GRAPH-HIGHLIGHT-001', 'VERSION-CHECKSUM-001']],
  ['invalid-template-version-reference.json', [{ op: 'replace', path: '/pack/puzzleInstances/0/templateRef/version', value: 2 }], ['GRAPH-TEMPLATE-001', 'VERSION-CHECKSUM-001']],
  ['invalid-response-kind.json', [{ op: 'replace', path: '/pack/puzzleInstances/1/steps/0/answerVariants/0/response/kind', value: 'sentence-ordering' }], ['SCHEMA-001']],
  ['invalid-workflow-projection.json', [{ op: 'add', path: '/learnerProjection/puzzles/0/steps/0/workflowStatus', value: 'agent-review-pending' }], ['PROJECTION-ALLOWLIST-001', 'PROJECTION-INTERNAL-001', 'PROJECTION-SCHEMA-001']],
];
for (const [name, mutations, errorIds] of invalids) {
  writeFileSync(path.join(outputDir, name), `${JSON.stringify({
    fixtureId: path.basename(name, '.json'), baseFixture: 'valid-complete-pack.json', mutations,
    expected: { pass: false, errorIds },
  }, null, 2)}\n`);
}
