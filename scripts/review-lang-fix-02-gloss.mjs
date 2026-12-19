import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import process from 'node:process';
import { canonicalChecksum, packContentChecksum } from './canonical-content.mjs';
import { langFixDraft } from './export-lang-fix-01.mjs';
import { applyLangFix02Proposal } from './lang-fix-02-transition.mjs';
import { rebindLangFix02StorySpans } from './lang-fix-02-spans.mjs';
import { projectLearnerPack } from './public-contract-v1.3.mjs';
import { planReadingGlosses, validateReadingDecisions } from './reading-glosses.mjs';

const hash = text => createHash('sha256').update(text, 'utf8').digest('hex');
const sourceRevision = 'bcfa3ee273e20df02c0e9fb92662430d25dfc447';
const output = 'artifacts/LANG-FIX-02-GLOSS/decisions.json';
// Each entry records a fresh reading of the revised sentence. The snippet must
// occur at the planned span, so a changed context cannot silently reuse a vote.
const readings = {
  'l56-spark-gloss-192': ['Berdasarkan pengalaman saya', 'accept', 'Mei introduces her own experience as the basis for the travel advice.'],
  'l56-spark-gloss-347': ['Bagaimana pula dengan awak?', 'accept', 'Mei turns the conversation to the neighbour’s experience.'],
  'l56-spark-gloss-896': ['Boleh jelaskan bagaimana peserta akan pulang selepas pertemuan?', 'accept', 'Mei politely asks for an explanation of the return journey.'],
  'l57-spark-gloss-230': ['ruang yang boleh digunakan', 'accept', 'Boleh expresses that the listed spaces can be used.'],
  'l57-spark-gloss-339': ['sama ada dia boleh membawa rakannya', 'accept', 'Boleh asks whether the visitor may bring a friend.'],
  'l57-spark-gloss-367': ['pada minggu depan', 'accept', 'The visitor asks about bringing a friend next week.'],
  'l57-spark-gloss-428': ['di kedai kecil sebelah dewan', 'accept', 'Kedai identifies the small shop beside the hall as the registration location.'],
  'l57-spark-gloss-490': ['Dia bercakap perlahan-lahan', 'accept', 'The adverb describes Nadia speaking slowly while showing the map.'],
  'l57-spark-gloss-524': ['menunjukkan pintu masuk pada peta', 'accept', 'Pintu masuk names the entrance indicated on the map.'],
  'l57-spark-gloss-676': ['menyimpan beg-beg di situ', 'accept', 'The visitors are asked to store their bags on the shelf; the plural fits.'],
  'l57-spark-gloss-1175': ['jadual aktiviti minggu depan', 'accept', 'The noticeboard schedule covers activities next week.'],
  'l60-spark-gloss-105': ['Dia tiba lewat', 'accept', 'Lewat describes the friend arriving late after changing vehicles at the previous station.'],
  'l60-spark-gloss-199': ['kami bertemu lebih awal pada hari berikutnya', 'accept', 'Lebih awal describes the proposed earlier meeting on the following day.'],
  'l60-spark-gloss-280': ['Dulu kami selalu merancang perjalanan', 'accept', 'Dulu marks the former habitual planning method.'],
  'l60-spark-gloss-448': ['Akibatnya, dia menunggu di tingkat yang berbeza', 'accept', 'Misreading the room number causes the person to wait on a different floor.'],
  'l60-spark-gloss-563': ['Dengan kata lain, kita perlu menyemak nombor', 'accept', 'The second sentence restates the need to ensure the card’s room number is correct.'],
  'l60-spark-gloss-726': ['Saya kurang bersetuju dengan masa itu', 'accept', 'The speaker politely disagrees with the proposed time and gives a reason.'],
  'l60-spark-gloss-888': ['mengambil bagasi dahulu', 'accept', 'The group chooses a time that allows everyone to collect their luggage first.'],
  'l60-spark-gloss-1134': ['sukar untuk menentukan tempat berkumpul', 'accept', 'Sukar describes the difficulty of choosing a meeting place with similar station names.'],
};

export function buildScopedGlossReview(root = process.cwd()) {
  const read = file => JSON.parse(readFileSync(resolve(root, file), 'utf8'));
  const draft = langFixDraft(root);
  const proposal = read('content/overrides/lang-fix-02-a.json');
  const pack = rebindLangFix02StorySpans(draft.pack, applyLangFix02Proposal(draft.pack, proposal));
  const checksum = packContentChecksum(pack);
  const projection = projectLearnerPack(pack);
  const plan = planReadingGlosses(pack, projection, checksum);
  const scope = new Set(['l56', 'l57', 'l60']);
  const original = new Map(draft.decisions.map(d => [d.id, d]));
  const historical = [];
  const decisions = [];
  const stories = [];
  for (const story of plan.stories) {
    const spark = projection.sparks.find(s => s.id === story.sparkId);
    const body = [...spark.body];
    if (scope.has(story.editionId)) stories.push({ editionId: story.editionId, sparkId: story.sparkId,
      bodyChecksum: story.bodyChecksum, body: spark.body });
    for (const span of story.spans) {
      const spanSha256 = hash(JSON.stringify(span));
      if (!scope.has(story.editionId)) {
        const prior = original.get(span.id);
        if (!prior || prior.bodyChecksum !== story.bodyChecksum || prior.spanSha256 !== spanSha256)
          throw new Error('Changed occurrence outside review scope: ' + span.id);
        historical.push(prior);
        continue;
      }
      const reading = readings[span.id];
      if (!reading || !reading[0].includes(span.surface) &&
        !reading[0].toLocaleLowerCase('ms').includes(span.surface.toLocaleLowerCase('ms')))
        throw new Error('Missing reading: ' + span.id);
      const excerpt = reading[0];
      const positions = [];
      for (let i = 0; i + [...excerpt].length <= body.length; i++)
        if (body.slice(i, i + [...excerpt].length).join('') === excerpt) positions.push(i);
      if (positions.length !== 1 || positions[0] > span.startOffset
        || positions[0] + [...excerpt].length < span.endOffset) throw new Error('Stale context: ' + span.id);
      decisions.push({ id: span.id, bodyChecksum: story.bodyChecksum, spanSha256,
        decision: reading[1], rationale: reading[2], reviewerRole: 'agent-occurrence-review-l56-l60',
        sourceRevision, context: excerpt, targetId: span.targetId, surface: span.surface,
        gloss: span.gloss, evidenceLinkIds: span.evidenceLinkIds, sourceIds: span.sourceIds,
        rightsIds: span.rightsIds });
    }
  }
  if (decisions.length !== Object.keys(readings).length || decisions.length !== 19)
    throw new Error('Unexpected scoped occurrence count');
  const minimal = decisions.map(({ id, bodyChecksum, spanSha256, decision, rationale, reviewerRole, sourceRevision }) =>
    ({ id, bodyChecksum, spanSha256, decision, rationale, reviewerRole, sourceRevision }));
  validateReadingDecisions(plan, [...historical, ...minimal]);
  return { formatVersion: 1, issue: 388, sourceRevision, sourceCommit: '13be8b5cef9746e448b656c66e0a754375e96246',
    sourceChecksum: draft.metadata.contentChecksum, proposalChecksum: canonicalChecksum(proposal),
    proposedPackChecksum: checksum, planChecksum: canonicalChecksum(plan),
    scope: [...scope], purpose: 'internal-provisional-agent-review',
    constraints: 'Preserve historical FB-02 decisions. No qualified language approval, rights clearance or learner validation. Evidence and rights are inherited without promotion.',
    stories, decisions };
}

export function validateScopedGlossReview(review, expected = buildScopedGlossReview()) {
  if (JSON.stringify(review) !== JSON.stringify(expected)) throw new Error('Stale scoped gloss review');
  return true;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = JSON.stringify(buildScopedGlossReview(), null, 2) + '\n';
  if (process.argv.includes('--write')) writeFileSync(output, result);
  else if (process.argv.includes('--check')) {
    if (readFileSync(output, 'utf8') !== result) throw new Error('Stale scoped gloss review');
    validateScopedGlossReview(JSON.parse(result));
  } else process.stdout.write(result);
}
