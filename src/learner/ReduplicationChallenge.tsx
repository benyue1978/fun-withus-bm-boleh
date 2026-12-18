import { useCallback, type ComponentProps } from "react";
import { WordChallengeContext } from "./word-challenge-context";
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
  return <WordChallengeContext.Provider value={{ kind: "reduplication", editionId }}><section aria-label="Reduplication practice"><JourneyEditionPlayer {...props} editionId={editionId} loadBundle={checkedLoader} /></section></WordChallengeContext.Provider>;
}
