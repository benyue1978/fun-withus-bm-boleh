/** Validate a portable, explicitly authored sidecar against the gated projection.
 * No challenge type or form is inferred from learner-facing text. */
export function bindWordChallenges(descriptors, projection) {
  if (!Array.isArray(descriptors)) throw new Error('Invalid authored word challenge registry');
  const editions = new Set();
  const invalid = () => { throw new Error('Invalid authored word challenge binding'); };
  for (const d of descriptors) {
    if (!d || !['root-affix', 'reduplication'].includes(d.kind) || editions.has(d.editionId)
      || d.pack?.schemaVersion !== projection.schemaVersion || d.pack?.packId !== projection.packId
      || d.pack?.packVersion !== projection.packVersion || d.pack?.checksum !== projection.contentVersionRef?.checksum
      || !Array.isArray(d.targets)) invalid();
    editions.add(d.editionId);
    const matchingEditions = projection.editions.filter(e => e.id === d.editionId && e.puzzleInstanceId === d.puzzleId);
    const puzzles = projection.puzzles.filter(p => p.id === d.puzzleId && p.editionId === d.editionId);
    if (matchingEditions.length !== 1 || puzzles.length !== 1 || puzzles[0].templateRef.id !== 'word-form-meaning.v1'
      || puzzles[0].templateRef.version !== 1 || puzzles[0].steps.length !== d.targets.length) invalid();
    for (const [i, step] of puzzles[0].steps.entries()) {
      const expected = d.targets[i];
      const targets = projection.targets.filter(t => t.id === step.targetId);
      const forms = step.interaction?.forms;
      if (!expected || step.id !== expected.stepId || step.targetId !== expected.targetId
        || step.interaction?.kind !== 'word-form-meaning' || !Array.isArray(forms) || forms.length !== 1
        || typeof expected.form !== 'string' || !expected.form || forms[0].text !== expected.form
        || targets.length !== 1 || !targets[0].forms.includes(expected.form)) invalid();
    }
  }
  // Only these learner routing fields may cross the build boundary. Sidecar
  // annotations and editorial evidence remain in the repository.
  return descriptors.map(({ kind, pack, editionId, puzzleId, targets }) => ({
    kind, pack: { schemaVersion: pack.schemaVersion, packId: pack.packId,
      packVersion: pack.packVersion, checksum: pack.checksum },
    editionId, puzzleId, targets: targets.map(({ stepId, targetId, form }) => ({ stepId, targetId, form })),
  }));
}
