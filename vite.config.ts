import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const packPath = resolve("content/packs/smoke-pack.v1.json");
const runtimePack = JSON.parse(readFileSync(packPath, "utf8")) as { version: string };

function currentBuildId() {
  const providedBuildId = process.env.BUILD_ID ?? process.env.GITHUB_SHA;
  if (providedBuildId) return providedBuildId.slice(0, 12);

  try {
    return execFileSync("git", ["rev-parse", "--short=12", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    return "unversioned";
  }
}

function copyRuntimePack(): Plugin {
  return {
    name: "copy-versioned-smoke-pack",
    apply: "build",
    closeBundle() {
      const destination = resolve("dist/content");
      mkdirSync(destination, { recursive: true });
      copyFileSync(packPath, resolve(destination, "smoke-pack.v1.json"));
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/",
  plugins: [react(), copyRuntimePack()],
  // Prebundle the calendar dependency before browser conformance imports it.
  optimizeDeps: { include: ["moment-timezone"] },
  define: {
    "import.meta.env.VITE_BUILD_ID": JSON.stringify(currentBuildId()),
    "import.meta.env.VITE_CONTENT_PACK_VERSION": JSON.stringify(runtimePack.version),
  },
});
