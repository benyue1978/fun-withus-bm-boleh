function projectLearnerPackV11(sourcePack) {
  const contentVersionRef = (entityType, entityId) => {
    const version = sourcePack.contentVersions.find((item) => item.entityType === entityType && item.entityId === entityId);
    return version ? { id: version.id, checksum: version.checksum } : undefined;
  };
  return {
    format: sourcePack.format, schemaVersion: sourcePack.schemaVersion, packId: sourcePack.packId,
    packVersion: sourcePack.packVersion, locale: sourcePack.locale,
    contentVersionRef: contentVersionRef('pack', sourcePack.packId),
    editionTimezone: sourcePack.editionTimezone, editionReleaseLocalTime: sourcePack.editionReleaseLocalTime,
    editions: sourcePack.editions.map(({ id, releaseLocalDate, editionType, arcId, puzzleInstanceId, sparkId }) =>
      ({ id, releaseLocalDate, editionType, arcId, puzzleInstanceId, sparkId })),
    targets: sourcePack.targets.map(({ id, kind, forms, glosses, register, region }) => ({ id, kind, forms, glosses, register, region })),
    puzzles: sourcePack.puzzleInstances.map(({ id, editionId, templateRef, authoringLocale, learningLocale, prompt, steps }) => ({
      id, editionId, templateRef, authoringLocale, learningLocale, prompt,
      contentVersionRef: contentVersionRef('puzzle', id),
      steps: steps.map(({ id: stepId, sequence, targetId, prompt: stepPrompt, interaction }) => ({
        id: stepId, sequence, targetId, prompt: stepPrompt, interaction,
      })),
    })),
    sparks: sourcePack.sparks.map(({ id, editionId, title, body, highlightRefIds }) => ({ id, editionId, title, body, highlightRefIds })),
    highlightRefs: sourcePack.highlightRefs.map(({ id, sparkId, targetId, locale, startOffset, endOffset, bodyChecksum }) =>
      ({ id, sparkId, targetId, locale, startOffset, endOffset, bodyChecksum })),
    reviewPrompts: sourcePack.reviewPrompts.map(({ id, targetId, transferContext, answerModel, introducedByEditionId }) =>
      ({ id, targetId, transferContext, answerModel, introducedByEditionId })),
  };
}

function projectLearnerPackV12(sourcePack) {
  const contentVersionRef = (entityType, entityId) => {
    const version = sourcePack.contentVersions.find((item) => item.entityType === entityType && item.entityId === entityId);
    return version ? { id: version.id, checksum: version.checksum } : undefined;
  };
  return {
    format: sourcePack.format, schemaVersion: sourcePack.schemaVersion, packId: sourcePack.packId,
    packVersion: sourcePack.packVersion, locale: sourcePack.locale,
    contentVersionRef: contentVersionRef('pack', sourcePack.packId),
    editionTimezone: sourcePack.editionTimezone, editionReleaseLocalTime: sourcePack.editionReleaseLocalTime,
    editions: sourcePack.editions.map(({ id, releaseLocalDate, editionType, arcId, puzzleInstanceId, sparkId }) =>
      ({ id, releaseLocalDate, editionType, arcId, puzzleInstanceId, sparkId })),
    targets: sourcePack.targets.map(({ id, kind, forms, glosses, register, region }) => ({ id, kind, forms, glosses, register, region })),
    puzzles: sourcePack.puzzleInstances.map(({ id, editionId, templateRef, authoringLocale, learningLocale, prompt, steps }) => ({
      id, editionId, templateRef, authoringLocale, learningLocale, prompt,
      contentVersionRef: contentVersionRef('puzzle', id),
      steps: steps.map(({ id: stepId, sequence, targetId, prompt: stepPrompt, interaction, hints, feedbackMessages }) => ({
        id: stepId, sequence, targetId, prompt: stepPrompt, interaction,
        hints: hints.map(({ id: hintId, level, locale, text }) => ({ id: hintId, level, locale, text })),
        feedbackMessages: feedbackMessages.map(({ id: messageId, locale, text }) => ({ id: messageId, locale, text })),
      })),
    })),
    sparks: sourcePack.sparks.map(({ id, editionId, title, body, highlightRefIds }) => ({ id, editionId, title, body, highlightRefIds })),
    highlightRefs: sourcePack.highlightRefs.map(({ id, sparkId, targetId, locale, startOffset, endOffset, bodyChecksum }) =>
      ({ id, sparkId, targetId, locale, startOffset, endOffset, bodyChecksum })),
    reviewPrompts: sourcePack.reviewPrompts.map(({ id, targetId, transferContext, answerModel, introducedByEditionId }) =>
      ({ id, targetId, transferContext, answerModel, introducedByEditionId })),
  };
}

export function projectLearnerPack(sourcePack) {
  if (!sourcePack || !['1.0.0', '1.1.0', '1.2.0', '1.3.0'].includes(sourcePack.schemaVersion)) {
    throw new Error(`No learner projection contract for ${sourcePack?.schemaVersion}.`);
  }
  if (['1.2.0', '1.3.0'].includes(sourcePack.schemaVersion)) return projectLearnerPackV12(sourcePack);
  if (sourcePack.schemaVersion === '1.1.0') return projectLearnerPackV11(sourcePack);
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
