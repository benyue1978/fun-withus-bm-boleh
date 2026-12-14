export function projectLearnerPack(sourcePack) {
  return {
    format: sourcePack.format, schemaVersion: sourcePack.schemaVersion, packId: sourcePack.packId,
    packVersion: sourcePack.packVersion, locale: sourcePack.locale,
    editionTimezone: sourcePack.editionTimezone, editionReleaseLocalTime: sourcePack.editionReleaseLocalTime,
    editions: sourcePack.editions.map(({ id, releaseLocalDate, editionType, arcId, puzzleInstanceId, sparkId }) =>
      ({ id, releaseLocalDate, editionType, arcId, puzzleInstanceId, sparkId })),
    targets: sourcePack.targets.map(({ id, kind, forms, glosses, register, region }) => ({ id, kind, forms, glosses, register, region })),
    puzzles: sourcePack.puzzleInstances.map(({ id, editionId, templateRef, authoringLocale, learningLocale, prompt, steps }) => ({
      id, editionId, templateRef, authoringLocale, learningLocale, prompt,
      steps: steps.map(({ id, sequence, targetId, prompt: stepPrompt, options }) => ({ id, sequence, targetId, prompt: stepPrompt, options })),
    })),
    sparks: sourcePack.sparks.map(({ id, editionId, title, body, highlightRefIds }) => ({ id, editionId, title, body, highlightRefIds })),
    highlightRefs: sourcePack.highlightRefs.map(({ id, sparkId, targetId, locale, startOffset, endOffset, bodyChecksum }) =>
      ({ id, sparkId, targetId, locale, startOffset, endOffset, bodyChecksum })),
    reviewPrompts: sourcePack.reviewPrompts.map(({ id, targetId, transferContext, answerModel, introducedByEditionId }) =>
      ({ id, targetId, transferContext, answerModel, introducedByEditionId })),
  };
}
