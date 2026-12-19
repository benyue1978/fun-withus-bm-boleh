/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_JOURNEY_BUNDLE: import("./learner/production-bundle").JourneyBundleMetadata | null;
  readonly VITE_BUILD_ID: string;
  readonly VITE_CONTENT_PACK_VERSION: string;
}

declare const __MORPHOLOGY_ENABLED__: boolean;
declare const __MORPHOLOGY_DATA__: import("./domain/morphology-practice").MorphologyPracticeData | null;

declare const __DIALOGUE_DATA__: import("./domain/dialogue-practice").DialoguePracticeData | null;

declare const __SOURCE_CREDITS__: {
  packId: string; packVersion: string; contentChecksum: string;
  entries: { title: string; creator: string; publisher: string; attribution: string; license: string;
    sourceUrl: string | null; licenseUrl: string | null; linkNotice?: string; scopeNotice?: string;
    corroboration?: { url: string; title: string; licenseUrl: string; license: string } }[];
  formatChanges: { lesson: number; from: string; to: string }[];
} | null;
