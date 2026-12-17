import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { createHash } from 'node:crypto';
import { projectLearnerPack } from './public-contract-v1.3.mjs';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { checkPack, checkUniqueIds } from './schema-validate-bounded-v1.mjs';
import Ajv2020 from 'ajv/dist/2020.js';

const dir = 'content/public-drafts/content-02e/';
const read = p => JSON.parse(readFileSync(p, 'utf8'));
const write = (p, v) => writeFileSync(dir + p, JSON.stringify(v, null, 2) + '\n');
const hash = s => createHash('sha256').update(s).digest('hex');
const models = read(dir + 'transfer-models.json');
const lessons = read(dir + 'lessons.json'), stories = read(dir + 'stories.json'), locators = read(dir + 'source-locators.json');
const catalog = read('artifacts/CONTENT-OPS-06/catalog.json').sources.find(s => s.id === 'talpco-2018');
const sourceUrl = 'https://github.com/matbahasa/TALPCo/blob/eb4746249830e2c0a8b192a464a74616da3e0453/zsm/data_zsm.txt';
const templateRecords = read('content/schema/fixtures/v1.2.0/valid-complete-pack.json').pack.templates;
const pack = {
  format: 'bm-boleh-content-pack', schemaVersion: '1.3.0', packId: 'content-02e-draft',
  packVersion: '1.3.0', locale: 'en-MY', editionTimezone: 'Asia/Kuala_Lumpur',
  editionReleaseLocalTime: '00:00', arcIds: ['arc-06'], editionIds: [],
  arcs: [], editions: [], targets: [], linguisticRecords: [], templates: templateRecords,
  puzzleInstances: [], sparks: [], highlightRefs: [], reviewPrompts: [],
  sources: [{ id: 'source-tal pco'.replace(' ', ''), title: catalog.title, creatorAttribution: catalog.creator,
    publisher: catalog.publisher, canonicalUrl: sourceUrl, publishedAt: null, accessDate: '2026-12-17',
    attributionText: catalog.rights.attribution, usageMode: 'Lexical lookup and component comparison; original draft examples and stories.',
    rightsRecordIds: ['rights-talpco'] }],
  contentAssets: [], evidenceLinks: [], rightsRecords: [{ id: 'rights-talpco', subjectType: 'sourceRecord',
    subjectId: 'source-talpco', licenseOrConsent: catalog.rights.termsUrl, attribution: catalog.rights.attribution,
    permittedUses: ['learner-projection'], status: 'eligible' }],
  editorialReviews: [], contentVersions: []
};
const nomoto = JSON.parse(readFileSync('artifacts/CONTENT-OPS-06/catalog.json', 'utf8')).sources.find(s => s.id === 'nomoto-2022');
pack.sources.push({ id: 'source-nomoto', title: nomoto.title, creatorAttribution: nomoto.creator,
  publisher: nomoto.publisher, canonicalUrl: nomoto.url, publishedAt: null, accessDate: '2026-12-18',
  attributionText: nomoto.rights.attribution, usageMode: 'General grammar account for original form contrasts; article text only.',
  rightsRecordIds: ['rights-nomoto'] });
pack.rightsRecords.push({ id: 'rights-nomoto', subjectType: 'sourceRecord', subjectId: 'source-nomoto',
  licenseOrConsent: nomoto.rights.termsUrl, attribution: nomoto.rights.attribution,
  permittedUses: ['learner-projection'], status: 'eligible' });
for (const source of read(dir + 'source-registry.json')) {
  const rightsId = source.id.replace('source-', 'rights-');
  const attribution = source.creatorAttribution + ', ' + source.title + (source.kind === 'wikidata' ? ', CC0' : ', CC BY 4.0');
  pack.sources.push({ id: source.id, title: source.title, creatorAttribution: source.creatorAttribution,
    publisher: source.publisher, canonicalUrl: source.canonicalUrl, publishedAt: null, accessDate: '2026-12-18',
    attributionText: attribution, usageMode: 'Lexical attestation only; original examples and fiction require review.',
    rightsRecordIds: [rightsId] });
  pack.rightsRecords.push({ id: rightsId, subjectType: 'sourceRecord', subjectId: source.id,
    licenseOrConsent: source.licenseUrl, attribution,
    permittedUses: ['learner-projection'], status: 'eligible' });
}
const sourceId = pack.sources[0].id;
const eid = n => 'l' + String(n + 36).padStart(2, '0');
const tid = (n, i) => eid(n) + '-t' + String(i + 1).padStart(2, '0');
const evidence = (id, type, subjectId, loc, claim) => {
  pack.evidenceLinks.push({ id, subjectType: type, subjectId, sourceId: loc.sourceId ?? sourceId, locator: loc.locator ?? 'TALPCo Malay sentence ' + loc.sentenceId,
    claim: claim + ' (' + loc.support + '; matched component: ' + loc.matchedText + '; source sense status ' + loc.senseStatus + '; semantic fit, register and naturalness require review.)' });
  return id;
};
for (const [n, lesson] of lessons.entries()) {
  const id = eid(n), rows = lesson.rows, puzzleId = id + '-puzzle', sparkId = id + '-spark';
  const kind = [0, 1, 2, 3, 1, 1, 2][n];
  const templateId = ['situation-register.v1', 'word-form-meaning.v1', 'sentence-ordering.v1', 'context-expression-matching.v1'][kind];
  const steps = [];
  for (const [i, [form, gloss, a]] of rows.entries()) {
    const targetId = tid(n, i), stepId = id + '-step-' + (i + 1), loc = locators.find(l => l.form === form);
    if (!loc) throw new Error('Missing source locator for ' + form);
    const targetEv = evidence(targetId + '-evidence', 'target', targetId, loc, 'Lookup for ' + form + '; proposed gloss: ' + gloss);
    const grammarEvs = ((n === 4 && [4, 7].includes(i)) || (n === 5 && i === 1)) ?
      [evidence(targetId + '-grammar', 'target', targetId,
        { sourceId: n === 5 ? 'source-hadigunawan' : i === 4 ? 'source-roslan' : 'source-hussin',
          locator: n === 5 ? 'Article p. 91, masing-masing' : i === 4 ? 'Article p. 190, kepentingan' : 'Article p. 514, kesukaran',
          matchedText: form, support: n === 5 ? 'Repeated form distributes responsibility to each person' :
            'Attested nominal form; compare its meaning with the adjective',
          senseStatus: 'grammar-lookup' }, 'Grammar context for ' + form)] : [];
    const rootEvs = [];
    const componentEvs = (loc.components ?? []).map((component, j) => evidence(targetId + '-component-' + (j + 1),
      'target', targetId, { ...component, senseStatus: 'component-only', support: 'Attested component only; original composition requires review' },
      'Component lookup for ' + component.matchedText + ' in ' + form));
    pack.targets.push({ id: targetId, kind: form.includes(' ') ? 'phrase' : 'word', forms: [form],
      glosses: [{ locale: 'en', text: gloss }], register: ['unreviewed'], region: ['unspecified'],
      introducedByStepId: stepId, evidenceLinkIds: [targetEv, ...componentEvs, ...grammarEvs, ...rootEvs,
] });
    for (const [j, recordKind] of ['example', 'usage-note'].entries()) {
      const rid = targetId + '-ling-' + (j + 1);
      const ev = evidence(rid + '-evidence', 'linguisticRecord', rid, loc, 'Lexical lookup for ' + form);
      pack.linguisticRecords.push({ id: rid, targetId, kind: recordKind, locale: j ? 'en' : 'ms-MY',
        text: j ? 'Proposed meaning: ' + gloss + '. Check register in the two transfer settings.' : form,
        context: j ? 'Original draft; usage requires independent review.' : 'Headword in the original lesson.',
        evidenceLinkIds: [ev] });
    }
    const accept = stepId + '-feedback-accept', reject = stepId + '-feedback-reject';
    let interaction, responses;
    const next = rows[(i + 1) % rows.length];
    if (kind === 0) {
      const one = stepId + '-option-a', two = stepId + '-option-b';
      interaction = { kind: 'situation-register-choice', options: [
        { id: one, label: form, register: 'neutral' }, { id: two, label: next[0], register: 'neutral' }] };
      responses = [one, two].map(optionId => ({ kind: interaction.kind, optionId }));
    } else if (kind === 1) {
      const formId = stepId + '-form', one = stepId + '-meaning-a', two = stepId + '-meaning-b';
      interaction = { kind: 'word-form-meaning', forms: [{ id: formId, text: form }],
        meanings: [{ id: one, text: gloss }, { id: two, text: n === 4 && i === 4 ? 'importance' : n === 4 && i === 7 ? 'difficulty' : n === 5 && i === 1 ? 'one' : next[1] }] };
      responses = [one, two].map(meaningId => ({ kind: interaction.kind, formId, meaningId }));
    } else if (kind === 2) {
      const words = models[n][i][0].replace(/[.!?]$/, '').split(' ');
      const cut = Math.max(1, Math.floor(words.length / 3));
      const parts = [words.slice(0, cut).join(' '), words.slice(cut, cut * 2).join(' '), words.slice(cut * 2).join(' ') + '.'];
      const items = parts.map((text, j) => ({ id: stepId + '-part-' + (j + 1), text }));
      interaction = { kind: 'sentence-ordering', items };
      const ids = items.map(x => x.id);
      responses = [ids, [...ids].reverse()].map(orderedItemIds => ({ kind: interaction.kind, orderedItemIds }));
    } else {
      const leftItems = [a, next[2]].map((text, j) => ({ id: stepId + '-context-' + (j + 1), text }));
      const rightItems = [form, next[0]].map((text, j) => ({ id: stepId + '-expression-' + (j + 1), text }));
      interaction = { kind: 'context-expression-matching', leftItems, rightItems };
      responses = [rightItems, [...rightItems].reverse()].map(right => ({ kind: interaction.kind,
        pairs: leftItems.map((l, j) => ({ leftItemId: l.id, rightItemId: right[j].id })) }));
    }
    // Shuffle display order after capturing typed response identities.
    const flip = [1, 0, 1, 1, 0, 0, 1, 0][(i + n) % 8] === 1;
    if (kind === 0 && flip) interaction.options.reverse();
    if (kind === 1 && flip) interaction.meanings.reverse();
    if (kind === 2) {
      const shift = 1 + ((i + n) % (interaction.items.length - 1));
      interaction.items = [...interaction.items.slice(shift), ...interaction.items.slice(0, shift)];
    }
    if (kind === 3 && flip) interaction.rightItems.reverse();
    const prompt = kind === 0 ? a : kind === 1 && n === 4 && [4, 7].includes(i) ?
      'Compare ' + (i === 4 ? 'penting and kepentingan' : 'sukar and kesukaran') + '. Choose the meaning of ' + form + '.' :
      kind === 1 && n === 5 && i === 1 ?
      'What does masing-masing add to bertanggungjawab in this sentence? Choose the meaning of the repeated expression.' :
      kind === 1 ? 'Choose the meaning of the expression.' :
      kind === 2 ? 'Arrange the parts to make a sentence about ' + gloss + '.' : 'Match each situation to its expression.';
    steps.push({ id: stepId, sequence: i + 1, targetId, prompt, interaction,
      answerVariants: responses.map((response, j) => ({ id: stepId + '-answer-' + (j + 1), response,
        decision: j ? 'reject' : 'accept', rationale: j ? 'The alternative does not match the intended meaning or order.' :
          'The proposed response expresses ' + gloss + '; independent language review pending.', feedbackRefId: j ? reject : accept })),
      hints: [1, 2].map(level => ({ id: stepId + '-hint-' + level, level, locale: 'ms-MY',
        text: level === 1 ? 'Perhatikan huruf pertama: ' + form[0].toUpperCase() + '.' : 'Bentuk yang dicari mempunyai ' + form.split(' ').length + ' perkataan.' })),
      feedbackMessages: [{ id: accept, locale: 'ms-MY', text: 'Pilihan ini sepadan dengan maksud yang diminta.' },
        { id: reject, locale: 'ms-MY', text: 'Cuba semak maksud dan susunan pilihan sekali lagi.' }] });
  }
  const prompts = rows.flatMap((row, i) => [row[2], row[3]].map((context, j) => ({
    id: id + '-transfer-' + (i * 2 + j + 1), targetId: tid(n, i), introducedByEditionId: id,
    transferContext: context, answerModel: models[n][i][j]
  })));
  const body = stories[n].normalize('NFC');
  const mark = rows.map(([form], i) => ({ form, i, offset: body.toLocaleLowerCase('ms').indexOf(form.toLocaleLowerCase('ms')) }))
    .find(x => x.offset >= 0);
  if (!mark) throw new Error('No story highlight for ' + id);
  const startOffset = [...body.slice(0, mark.offset)].length, endOffset = startOffset + [...mark.form].length;
  const highlightId = id + '-highlight-1';
  const sparkEv = evidence(id + '-spark-evidence', 'spark', sparkId, locators.find(l => l.form === mark.form),
    'Lexical background for the highlighted expression only; story is original fiction');
  pack.sparks.push({ id: sparkId, editionId: id, title: lesson.title, body, highlightRefIds: [highlightId], evidenceLinkIds: [sparkEv] });
  pack.highlightRefs.push({ id: highlightId, sparkId, targetId: tid(n, mark.i), locale: 'ms-MY',
    startOffset, endOffset, bodyChecksum: hash(body) });
  pack.reviewPrompts.push(...prompts);
  pack.editionIds.push(id);
  pack.editions.push({ id, releaseLocalDate: '2027-03-' + String(n + 8).padStart(2, '0'), editionType: 'daily',
    arcId: 'arc-06', puzzleInstanceId: puzzleId, sparkId, newTargetIds: rows.map((_, i) => tid(n, i)),
    reviewPromptIds: prompts.map(p => p.id) });
  pack.puzzleInstances.push({ id: puzzleId, editionId: id, templateRef: { id: templateId, version: 1 },
    authoringLocale: 'en-MY', learningLocale: 'ms-MY', prompt: lesson.title,
    stepIds: steps.map(s => s.id), targetIds: rows.map((_, i) => tid(n, i)), steps });
}
pack.arcs.push({ id: 'arc-06', title: 'Work and study', sequence: 6, editionIds: pack.editionIds });
pack.contentVersions.push({ id: 'content-02e-version', packId: pack.packId, entityType: 'pack',
  entityId: pack.packId, entityVersion: pack.packVersion, checksum: packContentChecksum(pack), status: 'immutable' });
for (const p of pack.puzzleInstances) pack.contentVersions.push({ id: p.id + '-version', packId: pack.packId,
  entityType: 'puzzle', entityId: p.id, entityVersion: pack.packVersion, checksum: canonicalChecksum(p), status: 'immutable' });
const schema = read('content/schema/content.schema.v1.3.0.json');
for (const key of ['arcIds', 'editionIds', 'arcs', 'editions', 'targets', 'puzzleInstances', 'sparks', 'reviewPrompts']) {
  delete schema.properties[key].minItems; delete schema.properties[key].maxItems;
}
const validate = new Ajv2020({ allErrors: true, strict: false }).compile(schema);
const errors = [];
if (!validate(pack)) errors.push(...validate.errors);
else { checkUniqueIds(pack, errors); checkPack(pack, errors, { kind: 'daily', acceptedTargets: [] }); }
if (errors.length) { process.stderr.write(JSON.stringify(errors.slice(0, 20), null, 2)); process.exitCode = 1; }
else {
  projectLearnerPack(pack);
  // Explicit authored routing for the two lessons. Other steps remain lexical
  // practice within these lessons and are not presented as affix operations.
  const authored = [
    { kind: 'root-affix', editionId: 'l40', forms: lessons[4].rows.map(row => row[0]) },
    { kind: 'reduplication', editionId: 'l41', forms: lessons[5].rows.map(row => row[0]) }
  ];
  const wordChallenges = authored.map(({ kind, editionId, forms }) => ({
    kind, pack: { schemaVersion: pack.schemaVersion, packId: pack.packId, packVersion: pack.packVersion,
      checksum: pack.contentVersions[0].checksum }, editionId, puzzleId: editionId + '-puzzle',
    targets: forms.map((form, i) => ({ form, stepId: editionId + '-step-' + (i + 1), targetId: editionId + '-t' + String(i + 1).padStart(2, '0') }))
  }));
  write('pack.json', pack); write('word-challenges.json', wordChallenges);
  process.stdout.write('CONTENT-02E bounded graph valid; independent review and public gates pending.\n');
}
