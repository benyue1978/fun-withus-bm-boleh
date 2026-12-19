import { sceneCandidateChecksum, sceneData } from "./puzzle-scene-data";

export function resolvePuzzleScene(checksum: string, puzzleId: string, prompt: string) {
  const scene = checksum === sceneCandidateChecksum && Object.hasOwn(sceneData, puzzleId) ? sceneData[puzzleId] : null;
  if (!scene || scene.text !== prompt) return { label: "Lesson context", locale: "" };
  return { label: scene.kind === "theme" ? "Lesson theme" : "Lesson focus", locale: scene.locale };
}
