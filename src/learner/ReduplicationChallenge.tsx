import { useCallback, type ComponentProps } from "react";
import { JourneyEditionPlayer } from "../components/JourneyEditionPlayer";
import type { JourneyBundleLoader } from "./journey-overview";
import { openAttemptContext } from "../domain/puzzle-attempt";
import { wordFormView } from "../components/WordFormMeaning";

type Props = ComponentProps<typeof JourneyEditionPlayer>;

/** Open a reduplication edition using the shared pinned journey and durable progress
 * controller. Its authored content uses the word-form-meaning template. */
export function ReduplicationChallenge({ loadBundle, editionId, ...props }: Props) {
  const checkedLoader: JourneyBundleLoader = useCallback(async () => {
    const bundle = await loadBundle();
    const projection = bundle.projection as {
      editions: { id: string; puzzleInstanceId: string }[];
      puzzles: { id: string; editionId: string; steps: { id: string }[] }[];
    };
    const edition = projection.editions.find(e => e.id === editionId);
    const puzzle = projection.puzzles.find(p => p.id === edition?.puzzleInstanceId && p.editionId === editionId);
    if (!puzzle || !puzzle.steps.length || !puzzle.steps.every(step =>
      !!wordFormView(openAttemptContext(bundle.manifest, bundle.projection, puzzle.id, step.id), bundle.projection)))
      throw new Error("Reduplication challenge is unavailable");
    return bundle;
  }, [loadBundle, editionId]);
  return <JourneyEditionPlayer {...props} editionId={editionId} loadBundle={checkedLoader} />;
}
