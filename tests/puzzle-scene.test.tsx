import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PuzzleScene } from "../src/components/PuzzleScene";
import { resolvePuzzleScene } from "../src/learner/puzzle-scene";
import { sceneCandidateChecksum, sceneData } from "../src/learner/puzzle-scene-data";

const pack = JSON.parse(readFileSync("artifacts/LANG-FIX-04-BUILD/candidate/pack.json", "utf8")) as {
  puzzleInstances: { id: string; prompt: string; learningLocale: string; authoringLocale: string }[];
};

describe("bound puzzle scene presentation", () => {
  it("labels every pinned theme or English focus with its own language", () => {
    expect(Object.keys(sceneData)).toHaveLength(60);
    for (const puzzle of pack.puzzleInstances) {
      const focus = ["l57-puzzle", "l58-puzzle", "l59-puzzle", "l60-puzzle"].includes(puzzle.id);
      expect(resolvePuzzleScene(sceneCandidateChecksum, puzzle.id, puzzle.prompt)).toEqual({
        label: focus ? "Lesson focus" : "Lesson theme",
        locale: focus ? puzzle.authoringLocale : puzzle.learningLocale,
      });
    }
  });

  it("does not assign a language or theme to stale and unknown text", () => {
    const puzzle = pack.puzzleInstances[0];
    for (const result of [
      resolvePuzzleScene("stale", puzzle.id, puzzle.prompt),
      resolvePuzzleScene(sceneCandidateChecksum, "__proto__", puzzle.prompt),
      resolvePuzzleScene(sceneCandidateChecksum, puzzle.id, "Changed text"),
    ]) expect(result).toEqual({ label: "Lesson context", locale: "" });
  });

  it("keeps the English heading outside the language-marked text", () => {
    const html = renderToStaticMarkup(<PuzzleScene context={null} prompt="Unknown text" className="scene" />);
    expect(html).toContain("<h2>Lesson context</h2><p lang=\"\">Unknown text</p>");
  });
});
