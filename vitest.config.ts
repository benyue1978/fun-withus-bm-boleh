import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import { projectMorphologyPractice } from "./scripts/morphology-practice-bundle.mjs";

const morphology = projectMorphologyPractice(
  JSON.parse(readFileSync("content/morphology-practice.v1.json", "utf8")),
  JSON.parse(readFileSync("artifacts/PACK-04/candidate/wordChallenges.json", "utf8")),
);

export default defineConfig({
  plugins: [react()],
  define: {
    "__LANG_FIX_02_COMPATIBILITY__": JSON.stringify(JSON.parse(readFileSync("src/domain/lang-fix-02-compatibility.json", "utf8"))),
    "__LANG_FIX_COMPATIBILITY__": JSON.stringify(JSON.parse(readFileSync("src/domain/lang-fix-compatibility.json", "utf8"))),
    "__MORPHOLOGY_ENABLED__": "true",
    "__MORPHOLOGY_DATA__": JSON.stringify(morphology),
  },
  test: {
    include: ["tests/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    clearMocks: true,
  },
});
