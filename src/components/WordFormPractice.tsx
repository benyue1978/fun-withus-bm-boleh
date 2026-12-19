import { lazy, Suspense } from "react";
import type { WordChallengeKind } from "../learner/word-challenge-binding";

const Practice = typeof __MORPHOLOGY_ENABLED__ !== "undefined" && __MORPHOLOGY_ENABLED__ === true
  ? lazy(() => import("./MorphologyPractice")) : null;

/** The build gate excludes supplemental content from unapproved public builds. */
export function WordFormPractice(props: { kind: WordChallengeKind; editionId: string; checksum: string; locale: string }) {
  return Practice ? <Suspense fallback={<p role="status">Loading practice…</p>}><Practice {...props} /></Suspense> : null;
}
