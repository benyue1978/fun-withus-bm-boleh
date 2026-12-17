// @vitest-environment node
import { expect, it } from 'vitest';
import { createPublicSchemaFixture } from '../scripts/build-public-schema-fixture.mjs';
import { bindWordChallenges } from '../scripts/word-challenge-descriptors.mjs';

it('binds explicitly authored v1.3 descriptors and rejects stale or ambiguous references', () => {
  const { learnerProjection: p } = createPublicSchemaFixture();
  const puzzle = p.puzzles.find(x => x.templateRef.id === 'word-form-meaning.v1');
  // The structural fixture uses placeholder forms. Bind this synthetic test projection explicitly.
  for (const step of puzzle.steps) p.targets.find(t => t.id === step.targetId).forms = [step.interaction.forms[0].text];
  const descriptor = { kind: 'root-affix', pack: { schemaVersion: p.schemaVersion, packId: p.packId,
    packVersion: p.packVersion, checksum: p.contentVersionRef.checksum }, editionId: puzzle.editionId,
    puzzleId: puzzle.id, targets: puzzle.steps.map(s => ({ stepId: s.id, targetId: s.targetId,
      form: s.interaction.forms[0].text })) };
  expect(bindWordChallenges([descriptor], p)).toEqual([descriptor]);
  expect(() => bindWordChallenges([descriptor, descriptor], p)).toThrow();
  expect(() => bindWordChallenges([{ ...descriptor, pack: { ...descriptor.pack, checksum: 'bad' } }], p)).toThrow();
  expect(() => bindWordChallenges([{ ...descriptor, targets: descriptor.targets.map((t, i) =>
    i ? t : { ...t, form: 'wrong' }) }], p)).toThrow();
});
