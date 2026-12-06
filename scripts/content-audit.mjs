import { readFile } from "node:fs/promises";

const DEFAULT_PACK_PATH = new URL("../content/packs/smoke-pack.v1.json", import.meta.url);
const INTERNAL_FIELDS = new Set([
  "editorialstatus",
  "reviewstatus",
  "releasestatus",
  "workflowstatus",
  "reviewreport",
  "reviewreports",
  "actorid",
  "actorids",
  "authorid",
  "authorids",
  "reviewerid",
  "reviewerids",
  "revieweractorid",
  "revieweractorids",
  "reviewactorid",
  "reviewactorids",
  "authoractorid",
  "authoractorids",
  "eligibilityreport",
  "releaseeligibility",
]);

export function validateRuntimePack(pack) {
  const errors = [];
  if (!pack || typeof pack !== "object" || Array.isArray(pack)) {
    return ["invalid-pack-object"];
  }

  if (typeof pack.id !== "string" || pack.id.trim() === "") {
    errors.push("missing-pack-id");
  }

  if (typeof pack.version !== "string" || pack.version.trim() === "") {
    errors.push("missing-pack-version");
  }

  if (typeof pack.displayName !== "string" || pack.displayName.trim() === "") {
    errors.push("missing-pack-display-name");
  }

  if (containsInternalMetadata(pack)) {
    errors.push("internal-workflow-metadata");
  }

  return errors;
}

function containsInternalMetadata(value) {
  if (Array.isArray(value)) {
    return value.some(containsInternalMetadata);
  }
  if (!value || typeof value !== "object") {
    return false;
  }

  return Object.entries(value).some(([key, child]) => {
    const normalizedKey = key.replaceAll(/[^a-z0-9]/gi, "").toLowerCase();
    const internalStatus = typeof child === "string" &&
      ["draft", "agent-review-pending", "agent-reviewed", "release-eligible", "released"].includes(child);
    return INTERNAL_FIELDS.has(normalizedKey) || internalStatus || containsInternalMetadata(child);
  });
}

async function main() {
  const packPath = process.argv[2] ? new URL(process.argv[2], `file://${process.cwd()}/`) : DEFAULT_PACK_PATH;
  let pack;

  try {
    pack = JSON.parse(await readFile(packPath, "utf8"));
  } catch (error) {
    console.error(`content-audit: could not read pack (${error.message})`);
    process.exitCode = 1;
    return;
  }

  const errors = validateRuntimePack(pack);
  if (errors.length > 0) {
    console.error(`content-audit: ${errors.join(", ")}`);
    process.exitCode = 1;
    return;
  }

  console.log(`content-audit: PASS ${pack.id}@${pack.version}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await main();
}
