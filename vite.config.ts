import { selectDialoguePractice } from "./scripts/dialogue-practice.mjs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { prepareProductionPack } from "./scripts/production-pack.mjs";
import { publicBuildId, preparePublicPack } from "./scripts/public-release.mjs";
import { projectMorphologyPractice } from "./scripts/morphology-practice-bundle.mjs";
import { validateLessonSupport } from "./scripts/validate-lesson-support";
import { findLessonSupport } from "./scripts/select-lesson-support";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const packPath = resolve("content/packs/smoke-pack.v1.json");
const runtimePack = JSON.parse(readFileSync(packPath, "utf8")) as { id: string; version: string };

function currentBuildId() {
  const providedBuildId = process.env.BUILD_ID ?? process.env.GITHUB_SHA;
  if (providedBuildId) return providedBuildId.slice(0, 12);
  try {
    return execFileSync("git", ["rev-parse", "--short=12", "HEAD"], { encoding: "utf8" }).trim();
  } catch {
    return "unversioned";
  }
}

if (process.env.BM_PACK_MODE === "public-v1" && process.env.VITE_BASE_PATH !== undefined && process.env.VITE_BASE_PATH !== "/")
  throw new Error("Public build requires root base path");
const buildDir = process.env.BM_BUILD_DIR ?? "dist";
const candidate = process.env.BM_PACK_MODE === "public-v1"
  ? await preparePublicPack(process.cwd())
  : await prepareProductionPack(process.cwd(), process.env.BM_PACK_MODE ?? "local-assembled");
// This authored support copy is limited to the local candidate until separately approved.
const supportCopy = candidate ? (process.env.BM_PACK_MODE === "public-v1"
  ? ("lessonSupport" in candidate ? candidate.lessonSupport : null)
  : (findLessonSupport(candidate.metadata, path => {
    try { return { bytes: readFileSync(path) }; } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  })?.value ?? null)) as {
  packId: string; packVersion: string; contentChecksum: string;
} : null;
if (supportCopy) validateLessonSupport(supportCopy);
const lessonSupport = supportCopy && candidate
  && candidate.metadata.packId === supportCopy.packId && candidate.metadata.packVersion === supportCopy.packVersion
  && candidate.metadata.contentChecksum === supportCopy.contentChecksum ? supportCopy : null;
const localPractice = candidate && "localPractice" in candidate
  ? candidate.localPractice as { morphology: unknown; dialogue: unknown } : null;
const morphology = candidate?.metadata.wordChallenges?.length
  ? projectMorphologyPractice(localPractice?.morphology ?? JSON.parse(readFileSync("content/morphology-practice.v1.json", "utf8")), candidate.metadata.wordChallenges)
  : null;
const dialogue = candidate?.metadata.contentChecksum
  ? selectDialoguePractice(localPractice?.dialogue ?? JSON.parse(readFileSync("content/dialogue-practice.v1.json", "utf8")), candidate.metadata.contentChecksum, process.env.BM_PACK_MODE === "public-v1")
  : null;
const buildId = process.env.BM_PACK_MODE === "public-v1" && candidate
  ? publicBuildId(process.cwd(), candidate.metadata) : currentBuildId();
if (![runtimePack.id, runtimePack.version].every(value => /^[A-Za-z0-9._-]+$/.test(value)))
  throw new Error("Pack IDs and versions must be safe path segments");
const packAssetPath = `content/${runtimePack.id}/${runtimePack.version}.json`;
const sha256 = (bytes: Buffer | string) => createHash("sha256").update(bytes).digest("hex");

function offlineAssets(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? offlineAssets(path) : [path];
  });
}

function prepareOfflineBundle(): Plugin {
  return {
    name: "prepare-versioned-offline-bundle",
    configResolved(config) {
      if (process.env.BM_PACK_MODE === "public-v1" && !config.isProduction)
        throw new Error("Public build requires production runtime");
      if (process.env.BM_PACK_MODE === "public-v1" && config.base !== "/")
        throw new Error("Public build requires root base path");
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = new URL(req.url ?? "/", "http://localhost").pathname;
        const asset = candidate?.assets.find(item => pathname.endsWith("/" + item.path));
        if (asset) {
          res.setHeader("Content-Type", "application/json");
          res.end(asset.bytes);
        } else if (pathname.endsWith("/" + packAssetPath)) {
          res.setHeader("Content-Type", "application/json");
          res.end(readFileSync(packPath));
        } else next();
      });
    },
    closeBundle() {
      const dist = resolve(buildDir);
      const destination = resolve(dist, "content");
      mkdirSync(destination, { recursive: true });
      if (!candidate) {
        copyFileSync(packPath, resolve(destination, "smoke-pack.v1.json"));
        mkdirSync(resolve(dist, "content", runtimePack.id), { recursive: true });
        copyFileSync(packPath, resolve(dist, packAssetPath));
      }
      // The development conformance projection is never shipped with a learner candidate.
      if (candidate) rmSync(resolve(dist, "content/offline-example-v1.json"), { force: true });
      for (const asset of candidate?.assets ?? []) {
        const target = resolve(dist, asset.path);
        mkdirSync(resolve(target, ".."), { recursive: true });
        writeFileSync(target, asset.bytes);
      }
      const files = offlineAssets(dist)
        .map(path => relative(dist, path).split(sep).join("/"))
        .filter(path => path !== "sw.js" && path !== "offline-manifest.json")
        .sort()
        .map(path => ({ path, sha256: sha256(readFileSync(resolve(dist, path))) }));
      const manifest = JSON.stringify({
        formatVersion: 1, buildId, packId: candidate?.metadata.packId ?? runtimePack.id,
        packVersion: candidate?.metadata.packVersion ?? runtimePack.version,
        packFormat: candidate ? "learner-projection" : "smoke",
        packPath: candidate?.metadata.projection.path ?? packAssetPath, files,
      }) + "\n";
      writeFileSync(resolve(dist, "offline-manifest.json"), manifest);
      const workerPath = resolve(dist, "sw.js");
      const worker = readFileSync(workerPath, "utf8")
        .replace("__BUILD_ID__", JSON.stringify(buildId))
        .replace("__PACK_VERSION__", JSON.stringify(candidate?.metadata.packVersion ?? runtimePack.version))
        .replace("__MANIFEST_SHA256__", JSON.stringify(sha256(manifest)));
      writeFileSync(workerPath, worker);
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/",
  build: { outDir: buildDir },
  plugins: [react(), prepareOfflineBundle()],
  // Prebundle the calendar dependency before browser conformance imports it.
  optimizeDeps: { include: ["moment-timezone"] },
  define: {
    "import.meta.env.VITE_JOURNEY_BUNDLE": JSON.stringify(candidate?.metadata ?? null),
    "__DIALOGUE_DATA__": JSON.stringify(dialogue),
    "__SOURCE_CREDITS__": JSON.stringify(candidate && "sourceCredits" in candidate ? candidate.sourceCredits : null),
    "__MORPHOLOGY_ENABLED__": JSON.stringify(Boolean(morphology)),
    "__MORPHOLOGY_DATA__": JSON.stringify(morphology),
    "__LESSON_SUPPORT_DATA__": JSON.stringify(lessonSupport),
    "import.meta.env.VITE_BUILD_ID": JSON.stringify(buildId),
    "import.meta.env.VITE_CONTENT_PACK_VERSION": JSON.stringify(runtimePack.version),
  },
});
