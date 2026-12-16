import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import process from "node:process";

const dependencies = [
  ["FIX-01", "9ec15c4e028ef5eec8fce54450e85826619dd2d6"],
  ["FIX-02", "2b31e4868f26f852caa08d35bef59ccc7f570060"],
  ["QA-04", "836ff98e42c531f09261ec68aaecbc3204ec52b9"],
  ["PACK-01", "6a1e07626cd7caae6c2bac6f71c784acd63fa3ed"],
  ["LIB-01", "8fe9dd56c35694868604a5e6fbce54118cde9f95"],
  ["PORT-01", "d0274697e9703916cc21b8b72490d0b0fd5829b9"],
  ["HOST-01", "7e920bf39939fc46dd3d3adbaf4082c39659bd01"],
  ["OFF-03", "365694bd18be6272ecdc5afe78921d9aec89047a"],
];

const gitBlob = (revision, path) => execFileSync("git", ["show", `${revision}:${path}`]);
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const results = [];

for (const [id, revision] of dependencies) {
  const manifestPath = `artifacts/${id}/SHA256SUMS`;
  const manifest = gitBlob(revision, manifestPath).toString("utf8");
  const mismatches = [];
  const currentDrift = [];
  let entries = 0;
  for (const line of manifest.split(/\r?\n/)) {
    const match = line.match(/^([a-f0-9]{64})\s+\*?(.*)$/);
    if (!match) continue;
    const [, expected, path] = match;
    entries += 1;
    const acceptedHash = sha256(gitBlob(revision, path));
    if (acceptedHash !== expected) mismatches.push(path);
    const currentHash = sha256(gitBlob("HEAD", path));
    if (currentHash !== expected) currentDrift.push(path);
  }
  results.push({
    dependency: id,
    acceptedRevision: revision,
    manifestSha256: sha256(gitBlob(revision, manifestPath)),
    entries,
    acceptedRevisionResult: mismatches.length === 0 ? "pass" : "fail",
    mismatches,
    currentTreeDrift: currentDrift,
  });
}

process.stdout.write(`${JSON.stringify({
  format: "bm-boleh-rel01-dependency-manifests-v1",
  checkedAtHead: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  dependencies: results,
}, null, 2)}\n`);
if (results.some(result => result.mismatches.length > 0)) process.exitCode = 1;
