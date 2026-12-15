import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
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

const buildId = currentBuildId();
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
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (new URL(req.url ?? "/", "http://localhost").pathname.endsWith("/" + packAssetPath)) {
          res.setHeader("Content-Type", "application/json");
          res.end(readFileSync(packPath));
        } else next();
      });
    },
    closeBundle() {
      const dist = resolve("dist");
      const destination = resolve(dist, "content");
      mkdirSync(destination, { recursive: true });
      copyFileSync(packPath, resolve(destination, "smoke-pack.v1.json"));
      mkdirSync(resolve(dist, "content", runtimePack.id), { recursive: true });
      copyFileSync(packPath, resolve(dist, packAssetPath));
      const files = offlineAssets(dist)
        .map(path => relative(dist, path).split(sep).join("/"))
        .filter(path => path !== "sw.js" && path !== "offline-manifest.json")
        .sort()
        .map(path => ({ path, sha256: sha256(readFileSync(resolve(dist, path))) }));
      const manifest = JSON.stringify({
        formatVersion: 1, buildId, packId: runtimePack.id, packVersion: runtimePack.version,
        packPath: packAssetPath, files,
      }) + "\n";
      writeFileSync(resolve(dist, "offline-manifest.json"), manifest);
      const workerPath = resolve(dist, "sw.js");
      const worker = readFileSync(workerPath, "utf8")
        .replace("__BUILD_ID__", JSON.stringify(buildId))
        .replace("__PACK_VERSION__", JSON.stringify(runtimePack.version))
        .replace("__MANIFEST_SHA256__", JSON.stringify(sha256(manifest)));
      writeFileSync(workerPath, worker);
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? "/",
  plugins: [react(), prepareOfflineBundle()],
  // Prebundle the calendar dependency before browser conformance imports it.
  optimizeDeps: { include: ["moment-timezone"] },
  define: {
    "import.meta.env.VITE_BUILD_ID": JSON.stringify(buildId),
    "import.meta.env.VITE_CONTENT_PACK_VERSION": JSON.stringify(runtimePack.version),
  },
});
