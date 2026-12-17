import { canonicalChecksum } from '../../scripts/canonical-content.mjs';
import { curriculumTemplatePlan } from './curriculum-template-plan.mjs';

// Convert only two explicitly supported historical authoring patterns. All
// resulting prompts and answer routes require independent candidate review.
// These provisional labels satisfy the option schema. Source target registers
// remain unreviewed and the learner UI does not display the option labels.
function assessOptionRegister(target, stepId, optionId, context) {
  const text = target.forms[0];
  const conversational = /(?:^| )awak(?:$| )/u.test(text) || text === 'buat latihan';
  const proposedRegister = conversational ? 'casual' : 'neutral';
  return { stepId, optionId, targetId: target.id, text, sourceRegister: [...target.register],
    proposedRegister, context, glosses: globalThis.structuredClone(target.glosses),
    evidenceLinkIds: [...target.evidenceLinkIds], status: 'provisional-unreviewed',
    rationale: conversational
      ? 'The address form awak or conversational buat is provisionally treated as familiar speech in this exercise.'
      : 'The expression is provisionally treated as unmarked vocabulary in the proposed context. Social register remains unreviewed.' };
}

const orderingOverrides = {
  'l49-step-1': {
    target: 'daftar', source: 'Di mana saya boleh daftar sebagai sukarelawan?',
    sentence: 'Di mana saya boleh daftar sebagai sukarelawan?',
    context: 'Ask where you can register as a volunteer.',
    note: 'The authored sentence asks where. The adapted prompt explicitly asks where.',
  },
  'l35-step-6': {
    target: 'tidak lebih daripada', source: 'Adakah tawaran ini untuk tidak lebih daripada dua buku?',
    sentence: 'Adakah tawaran ini membolehkan kita membeli tidak lebih daripada dua buku?',
    context: 'Ask whether the offer allows you to buy no more than two books.',
    note: 'Original proposed wording makes the relation between the offer and the purchase explicit.',
  },
};
export function normalizeCurriculumTemplates(pack) {
  const adaptations = [];
  const targets = new Map(pack.targets.map(t => [t.id, t]));
  for (const puzzle of pack.puzzleInstances) {
    const plan = curriculumTemplatePlan.find(p => p.editionId === puzzle.editionId);
    if (!plan) throw new Error('Unknown curriculum edition');
    const from = puzzle.templateRef.id;
    if (from === plan.templateId) continue;
    const toSituation = from === 'word-form-meaning.v1' && plan.templateId === 'situation-register.v1';
    const toOrdering = from === 'situation-register.v1' && plan.templateId === 'sentence-ordering.v1';
    if (!toSituation && !toOrdering) throw new Error('Unsupported curriculum conversion: ' + puzzle.editionId);
    const before = canonicalChecksum(puzzle);
    const steps = [];
    const registerAssessments = [];
    const wordingChanges = [];
    for (const [index, step] of puzzle.steps.entries()) {
      const target = targets.get(step.targetId);
      const prompts = pack.reviewPrompts.filter(p => p.targetId === step.targetId);
      const answer = step.answerVariants;
      if (!target || !prompts.length || answer.length !== 2 || answer.filter(a => a.decision === 'accept').length !== 1)
        throw new Error('Incomplete conversion input: ' + step.id);
      if (toSituation) {
        if (step.interaction.kind !== 'word-form-meaning' || !target.forms[0] || !target.glosses[0]?.text)
          throw new Error('Invalid meaning choice: ' + step.id);
        const next = targets.get(puzzle.steps[(index + 1) % puzzle.steps.length].targetId);
        if (!next?.forms[0] || next.forms[0] === target.forms[0]) throw new Error('Ambiguous distractor: ' + step.id);
        const options = [target, next].map((t, i) => {
          const id = step.id + '-context-choice-' + (i + 1);
          const assessment = assessOptionRegister(t, step.id, id, prompts[0].transferContext);
          registerAssessments.push(assessment);
          return { id, label: t.forms[0], register: assessment.proposedRegister };
        });
        step.interaction = { kind: 'situation-register-choice', options: index % 2 ? [...options].reverse() : options };
        step.prompt = 'Choose the Malay expression for ' + target.glosses[0].text + '. ' + prompts[0].transferContext;
        for (const a of answer) a.response = { kind: 'situation-register-choice',
          optionId: options[a.decision === 'accept' ? 0 : 1].id };
      } else {
        if (step.interaction.kind !== 'situation-register-choice') throw new Error('Invalid ordering input: ' + step.id);
        const selected = prompts.find(p => typeof p.answerModel === 'string'
          && p.answerModel.toLocaleLowerCase('ms').includes(target.forms[0].toLocaleLowerCase('ms'))
          && p.answerModel.trim().split(/\s+/).length >= 3);
        if (!selected) throw new Error('No usable authored sentence: ' + step.id);
        const override = orderingOverrides[step.id];
        if (override && (target.forms[0] !== override.target || selected.answerModel !== override.source))
          throw new Error('Stale wording override: ' + step.id);
        const sentence = override?.sentence ?? selected.answerModel;
        if (override) wordingChanges.push({ stepId: step.id, originalSentence: selected.answerModel,
          originalContext: selected.transferContext, sentence, context: override.context, note: override.note,
          status: 'provisional-unreviewed' });
        const words = sentence.trim().split(/\s+/), cut = Math.max(1, Math.floor(words.length / 3));
        const parts = [words.slice(0, cut), words.slice(cut, cut * 2), words.slice(cut * 2)];
        const items = parts.map((p, i) => ({ id: step.id + '-order-' + (i + 1), text: p.join(' ') }));
        step.interaction = { kind: 'sentence-ordering', items: [items[1], items[2], items[0]] };
        step.prompt = 'Arrange the sentence for this situation. ' + (override?.context ?? selected.transferContext);
        for (const hint of step.hints) {
          if (hint.level === 1) hint.text = 'Ayat bermula dengan perkataan ' + words[0] + '.';
          if (hint.level === 2) hint.text = 'Susun ketiga-tiga bahagian untuk membentuk satu ayat.';
        }
        const ordered = items.map(i => i.id);
        for (const a of answer) a.response = { kind: 'sentence-ordering',
          orderedItemIds: a.decision === 'accept' ? ordered : [...ordered].reverse() };
      }
      steps.push({ stepId: step.id, targetId: step.targetId, prompt: step.prompt,
        interaction: globalThis.globalThis.structuredClone(step.interaction), responses: globalThis.globalThis.structuredClone(answer.map(a => a.response)) });
    }
    puzzle.templateRef = { id: plan.templateId, version: 1 };
    adaptations.push({ editionId: puzzle.editionId, puzzleId: puzzle.id, from, to: plan.templateId,
      before, after: canonicalChecksum(puzzle), steps, registerAssessments, wordingChanges,
      assumptions: toSituation ? ['Option register values are provisional mappings. Source registers remain unreviewed; semantic fit and distractors require review.']
        : ['Sentence segmentation and reversed distractor require semantic and grammatical review.'] });
  }
  return adaptations;
}
