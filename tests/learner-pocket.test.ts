import { createHash, webcrypto } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { resolvePocketEntry } from "../src/components/LearnerPocket";
import type { SavedTarget } from "../src/domain/progress";

const body = "Ini buku saya. Buku itu di meja.";
const checksum = createHash("sha256").update(body).digest("hex");
const projection = {
  contentVersionRef: { id: "version-1", checksum: "a".repeat(64) },
  targets: [{ id: "target-1", forms: ["buku"], glosses: [{ text: "book" }] }],
  highlightRefs: [{ id: "highlight-1", targetId: "target-1", sparkId: "spark-1",
    startOffset: 4, endOffset: 8, bodyChecksum: checksum }],
  sparks: [{ id: "spark-1", editionId: "edition-1", title: "Di meja", body, highlightRefIds: ["highlight-1"] }],
  editions: [{ id: "edition-1", sparkId: "spark-1", puzzleInstanceId: "puzzle-1" }],
  puzzles: [{ id: "puzzle-1", editionId: "edition-1", steps: [{ targetId: "target-1" }] }],
};
const saved: SavedTarget = { id: "save-1", profileId: "local-profile", targetId: "target-1",
  contextRef: "highlight-1", contentVersionId: "version-1", packChecksum: "a".repeat(64), createdAt: "2026-12-01T00:00:00.000Z" };

afterEach(() => vi.unstubAllGlobals());

describe("Pocket pinned context", () => {
  it("resolves the exact version, linked highlight and story", async () => {
    vi.stubGlobal("crypto", webcrypto);
    expect(await resolvePocketEntry(saved, projection)).toMatchObject({
      form: "buku", gloss: "book", title: "Di meja", context: "Ini buku saya.", editionId: "edition-1",
    });
  });
  it("revisits declared earlier-edition highlights without requiring current puzzle membership", async () => {
    vi.stubGlobal("crypto", webcrypto);
    const later = { ...projection, puzzles: [{ ...projection.puzzles[0], steps: [{ targetId: "later-target" }] }] };
    expect(await resolvePocketEntry(saved, later)).toMatchObject({ editionId: "edition-1", form: "buku" });
    const forged = { ...later, sparks: [{ ...later.sparks[0], highlightRefIds: [] }] };
    expect(await resolvePocketEntry(saved, forged)).toEqual({ saved });
  });
  it("retains the record when version, highlight, checksum or graph differs", async () => {
    vi.stubGlobal("crypto", webcrypto);
    const stale = { ...saved, contentVersionId: "version-0" };
    const missing = { ...saved, contextRef: "missing" };
    const differentChecksum = { ...saved, packChecksum: "b".repeat(64) };
    const legacy = { ...saved }; delete legacy.packChecksum;
    expect(await resolvePocketEntry(stale, projection)).toEqual({ saved: stale });
    expect(await resolvePocketEntry(missing, projection)).toEqual({ saved: missing });
    expect(await resolvePocketEntry(differentChecksum, projection)).toEqual({ saved: differentChecksum });
    expect(await resolvePocketEntry(legacy, projection)).toEqual({ saved: legacy });
    const badHash = { ...projection, highlightRefs: [{ ...projection.highlightRefs[0], bodyChecksum: "wrong" }] };
    expect(await resolvePocketEntry(saved, badHash)).toEqual({ saved });
    const badGraph = { ...projection, puzzles: [{ ...projection.puzzles[0], editionId: "other" }] };
    expect(await resolvePocketEntry(saved, badGraph)).toEqual({ saved });
  });
});
