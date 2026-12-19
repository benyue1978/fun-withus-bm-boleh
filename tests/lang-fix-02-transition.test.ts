// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { langFixDraft } from '../scripts/export-lang-fix-01.mjs';
import { applyLangFix02Proposal, SOURCE_COMMIT, SOURCE_CHECKSUM } from '../scripts/lang-fix-02-transition.mjs';

// Use the actual pinned draft for the checksum boundary. All proposed text is
// synthetic and the result is never projected or activated.
const source = langFixDraft(process.cwd()).pack;
const steps = source.puzzleInstances.flatMap((p: { steps: unknown[] }) => p.steps);
const findStep = (kind: string) => steps.find((s: { interaction: { kind: string } }) => s.interaction.kind === kind);
const groups: Record<string, unknown[]> = {
  step: steps, reviewPrompt: source.reviewPrompts, spark: source.sparks, target: source.targets,
};
type Change = { entityType: string; id: string; path: (string | number)[]; before: string; after: string; findings: string[]; reason: string };
type Entity = { id: string; [key: string]: unknown };
function readPath(entity: unknown, path: (string | number)[]): unknown {
  return path.reduce<unknown>((value, key) => (value as Record<string | number, unknown>)[key], entity);
}
function change(entityType: string, entity: Entity, path: (string | number)[]): Change {
  const before = readPath(entity, path);
  if (typeof before !== 'string') throw new Error('Expected text fixture');
  return { entityType, id: entity.id, path, before, after: before + ' [test]', findings: ['TEST-01'], reason: 'Synthetic test' };
}
function manifest(changes: Change[]) {
  return { formatVersion: 1, sourceCommit: SOURCE_COMMIT, sourceChecksum: SOURCE_CHECKSUM, changes, deferred: [] };
}
const choice = findStep('situation-register-choice');
const ordering = findStep('sentence-ordering');
const matching = findStep('context-expression-matching');
const meaning = findStep('word-form-meaning');
const cases: [string, Entity, (string | number)[]][] = [
  ['step', choice, ['prompt']],
  ['step', choice, ['hints', 0, 'text']],
  ['step', choice, ['feedbackMessages', 0, 'text']],
  ['step', choice, ['answerVariants', 0, 'rationale']],
  ['step', choice, ['interaction', 'options', 0, 'label']],
  ['step', ordering, ['interaction', 'items', 0, 'text']],
  ['step', matching, ['interaction', 'leftItems', 0, 'text']],
  ['step', matching, ['interaction', 'rightItems', 0, 'text']],
  ['step', meaning, ['interaction', 'forms', 0, 'text']],
  ['step', meaning, ['interaction', 'meanings', 0, 'text']],
  ['reviewPrompt', source.reviewPrompts[0], ['transferContext']],
  ['reviewPrompt', source.reviewPrompts[0], ['answerModel']],
  ['spark', source.sparks[0], ['body']],
  ['target', source.targets[0], ['glosses', 0, 'text']],
];

describe('isolated LANG-FIX-02 transition', () => {
  it('accepts every supported text path and clones all source records', () => {
    const changes = cases.map(([type, entity, path]) => change(type, entity, path));
    const original = structuredClone(source);
    const result = applyLangFix02Proposal(source, manifest(changes));
    expect(source).toEqual(original);
    expect(result).not.toBe(source);
    const resultGroups: Record<string, Entity[]> = {
      step: result.puzzleInstances.flatMap((p: { steps: Entity[] }) => p.steps),
      reviewPrompt: result.reviewPrompts, spark: result.sparks, target: result.targets,
    };
    for (const c of changes) {
      const entity = resultGroups[c.entityType].find(e => e.id === c.id);
      expect(readPath(entity, c.path)).toBe(c.after);
    }
    expect(result.sources).toEqual(source.sources);
    expect(result.rightsRecords).toEqual(source.rightsRecords);
    expect(result.contentVersions).toEqual(source.contentVersions);
    expect(result.highlightRefs).toEqual(source.highlightRefs);
    expect(Object.keys(groups)).toHaveLength(4);
  });

  it('rejects stale source, commit, checksum and preimages', () => {
    const c = change('step', choice, ['prompt']);
    const m = manifest([c]);
    const altered = structuredClone(source);
    altered.puzzleInstances[0].steps[0].prompt += '!';
    expect(() => applyLangFix02Proposal(altered, m)).toThrow(/source/);
    expect(() => applyLangFix02Proposal(source, { ...m, sourceCommit: 'wrong' })).toThrow(/source/);
    expect(() => applyLangFix02Proposal(source, { ...m, sourceChecksum: 'wrong' })).toThrow(/source/);
    expect(() => applyLangFix02Proposal(source, manifest([{ ...c, before: 'wrong' }]))).toThrow(/preimage/);
  });

  it('binds version metadata excluded by the content checksum', () => {
    const c = change('step', choice, ['prompt']);
    const altered = structuredClone(source);
    altered.contentVersions[0].checksum = '0'.repeat(64);
    expect(() => applyLangFix02Proposal(altered, manifest([c]))).toThrow(/source/);
  });

  it('rejects NUL and lone surrogates while accepting paired Unicode', () => {
    const c = change('step', choice, ['prompt']);
    for (const after of ['a\u0000b', '\ud800', '\udfff', 'a\ud800b']) {
      expect(() => applyLangFix02Proposal(source, manifest([{ ...c, after }]))).toThrow(/text change/);
    }
    const after = 'Synthetic Malay café \ud83d\ude00';
    const result = applyLangFix02Proposal(source, manifest([{ ...c, after }]));
    expect(result.puzzleInstances[0].steps.find((s: Entity) => s.id === c.id).prompt).toBe(after);
  });

  it('rejects duplicate, unsafe, unsupported and missing paths', () => {
    const c = change('step', choice, ['prompt']);
    expect(() => applyLangFix02Proposal(source, manifest([c, c]))).toThrow(/Duplicate/);
    for (const path of [
      ['id'], ['targetId'], ['__proto__'], ['constructor', 'prototype'],
      ['hints', -1, 'text'], ['hints', '0', 'text'], ['hints', 9999, 'text'],
      ['interaction', 'options', 0, 'id'], ['answerVariants', 0, 'decision'],
      ['hints', 0, '__proto__'], ['prompt', 'extra'], [],
    ]) {
      expect(() => applyLangFix02Proposal(source, manifest([{ ...c, path }]))).toThrow();
    }
    expect(() => applyLangFix02Proposal(source, manifest([{ ...c, id: 'absent' }]))).toThrow();
    expect(() => applyLangFix02Proposal(source, manifest([{ ...c, entityType: '__proto__' }]))).toThrow();
  });

  it('rejects empty, malformed, conflicting and unaccounted changes', () => {
    const c = change('step', choice, ['prompt']);
    for (const patch of [{ after: '' }, { after: '  ' }, { before: '' }, { after: c.before },
      { findings: [] }, { findings: [''] }, { findings: ['X', 'X'] }, { reason: '' }]) {
      expect(() => applyLangFix02Proposal(source, manifest([{ ...c, ...patch }]))).toThrow();
    }
    const m = manifest([c]);
    expect(() => applyLangFix02Proposal(source, { ...m, deferred: [{ id: 'TEST-01', reason: 'Deferred' }] })).toThrow();
    expect(() => applyLangFix02Proposal(source, { ...m, deferred: [{ id: 'X', reason: '' }] })).toThrow();
    expect(() => applyLangFix02Proposal(source, { ...m, formatVersion: 2 })).toThrow();
    expect(() => applyLangFix02Proposal(source, { ...m, extra: true })).toThrow();
  });
});
