import type { AttemptContext } from "../domain/runtime-puzzle-attempt";
import { resolvePuzzleScene } from "../learner/puzzle-scene";

export function PuzzleScene({ context, prompt, className }: {
  context: AttemptContext | null; prompt: string; className: string;
}) {
  const scene = resolvePuzzleScene(context?.ref.pack.checksum ?? "", context?.ref.puzzle.id ?? "", prompt);
  return <div className={className}>
    <h2>{scene.label}</h2>
    <p lang={scene.locale}>{prompt}</p>
  </div>;
}
