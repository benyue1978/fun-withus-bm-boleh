import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeCurriculumTemplates } from '../tools/content-operations/normalize-curriculum-templates.mjs';

const pack = scope => JSON.parse(readFileSync('content/public-drafts/content-' + scope + '/pack.json'));
const step = (p, id) => p.puzzleInstances.flatMap(q => q.steps).find(s => s.id === id);
const acceptedSentence = s => {
  const response = s.answerVariants.find(a => a.decision === 'accept').response;
  return response.orderedItemIds.map(id => s.interaction.items.find(i => i.id === id).text).join(' ');
};

test('L49 asks where and L35 expresses the offer and upper limit', () => {
  const f = pack('02f'), d = pack('02d');
  const fa = normalizeCurriculumTemplates(f), da = normalizeCurriculumTemplates(d);
  const where = step(f, 'l49-step-1'), limit = step(d, 'l35-step-6');
  assert.match(where.prompt, /Ask where/);
  assert.equal(acceptedSentence(where), 'Di mana saya boleh daftar sebagai sukarelawan?');
  assert.match(limit.prompt, /offer allows you to buy no more than two books/);
  assert.equal(acceptedSentence(limit), 'Adakah tawaran ini membolehkan kita membeli tidak lebih daripada dua buku?');
  assert.equal(fa.find(a => a.editionId === 'l49').wordingChanges[0].stepId, where.id);
  assert.equal(da.find(a => a.editionId === 'l35').wordingChanges[0].stepId, limit.id);
  for (const s of [where, limit]) {
    assert.notDeepEqual(s.answerVariants[0].response, s.answerVariants[1].response);
    assert.equal(s.hints.length, 2);
  }
});

test('each converted choice has a provisional source-bound register assessment', () => {
  const p = pack('02a');
  const original = globalThis.structuredClone(p.targets);
  const adaptations = normalizeCurriculumTemplates(p);
  assert.deepEqual(p.targets, original);
  const choices = adaptations.filter(a => a.to === 'situation-register.v1');
  assert.ok(choices.length);
  for (const a of choices) {
    assert.equal(a.registerAssessments.length, a.steps.length * 2);
    for (const assessment of a.registerAssessments) {
      const s = step(p, assessment.stepId);
      const option = s.interaction.options.find(o => o.id === assessment.optionId);
      assert.equal(option.label, assessment.text);
      assert.equal(option.register, assessment.proposedRegister);
      assert.equal(assessment.status, 'provisional-unreviewed');
      assert.deepEqual(assessment.sourceRegister, ['unreviewed']);
      assert.ok(assessment.evidenceLinkIds.length);
      assert.ok(assessment.rationale && assessment.context);
    }
  }
});
