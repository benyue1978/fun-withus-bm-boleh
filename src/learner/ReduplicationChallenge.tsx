import { useCallback, type ComponentProps } from "react";
import { JourneyEditionPlayer } from "../components/JourneyEditionPlayer";
import type { JourneyBundleLoader } from "./journey-overview";
import { matchesWordChallenge, type WordChallengeDescriptor } from "./word-challenge-binding";

type Props = ComponentProps<typeof JourneyEditionPlayer> & { descriptor: WordChallengeDescriptor };

/** Open a reduplication edition using the shared pinned journey and durable progress
 * controller. Its authored content uses the word-form-meaning template. */
export function ReduplicationChallenge({ loadBundle, editionId, descriptor, ...props }: Props) {
  const checkedLoader: JourneyBundleLoader = useCallback(async () => {
    const bundle = await loadBundle();
    if (!matchesWordChallenge("reduplication", editionId, descriptor, bundle))
      throw new Error("Challenge is unavailable");
    return bundle;
  }, [loadBundle, editionId, descriptor]);
  return <section aria-label="Reduplication practice"><JourneyEditionPlayer wordChallenge="reduplication" {...props} editionId={editionId} loadBundle={checkedLoader} /></section>;
}
