/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_JOURNEY_BUNDLE: import("./learner/production-bundle").JourneyBundleMetadata | null;
  readonly VITE_BUILD_ID: string;
  readonly VITE_CONTENT_PACK_VERSION: string;
}

declare const __MORPHOLOGY_ENABLED__: boolean;
declare const __MORPHOLOGY_DATA__: import("./domain/morphology-practice").MorphologyPracticeData | null;

declare const __DIALOGUE_DATA__: import("./domain/dialogue-practice").DialoguePracticeData | null;
