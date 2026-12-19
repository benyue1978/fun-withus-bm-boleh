import titles from "../../content/learner-copy/story-title-locales.v1.json";

/** Title languages are authored per edition for this exact content revision.
 * Unknown revisions and editions remain unlabelled until their metadata is supplied. */
export function storyTitleLocale(checksum: unknown, editionId: unknown): string | undefined {
  if (checksum !== titles.contentChecksum || typeof editionId !== "string"
    || !Object.hasOwn(titles.titleLocales, editionId)) return undefined;
  const locale = (titles.titleLocales as Record<string, string>)[editionId];
  return /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(locale) ? locale : undefined;
}
