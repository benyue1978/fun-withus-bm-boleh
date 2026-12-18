import { validateMorphologyPractice } from './validate-morphology-practice.mjs';

/** Only learner-facing fields cross the build boundary. */
export function projectMorphologyPractice(data, descriptors) {
  validateMorphologyPractice(data, descriptors);
  const references = new Map(data.sources.map(source => [source.id, {
    label: source.id.startsWith('dbp-') ? 'Dewan Bahasa dan Pustaka · PRPM lookup'
      : source.id === 'nomoto-soh-2019' ? 'Nomoto and Soh · Malay'
        : source.id === 'quah-1997' ? 'Quah · Malay affix classification' : 'Reference',
    url: source.url,
  }]));
  return {
    packChecksum: data.packChecksum,
    lessons: data.lessons.map(({ editionId, kind, theme, examples }) => ({
      editionId, kind, theme,
      examples: examples.map(({ form, base, affix, meaning, distractor, context, sourceIds }) => ({
        form, base, affix, meaning, distractor, context, references: sourceIds.map(id => references.get(id)),
      })),
    })),
  };
}
