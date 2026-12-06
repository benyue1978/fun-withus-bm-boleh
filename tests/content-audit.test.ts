import { describe, expect, it } from "vitest";
import { validateRuntimePack } from "../scripts/content-audit.mjs";

const validPack = {
  id: "smoke-pack",
  version: "smoke-pack-1",
  displayName: "Versioned smoke fixture",
};

describe("runtime pack audit", () => {
  it("accepts a versioned minimal runtime pack", () => {
    expect(validateRuntimePack(validPack)).toEqual([]);
  });

  it("rejects internal review metadata before content enters learner assets", () => {
    const errors = validateRuntimePack({
      ...validPack,
      editorialStatus: "agent-reviewed",
      reviewReport: { actorId: "author-2" },
    });

    expect(errors).toContain("internal-workflow-metadata");
  });

  it.each(["actorId", "authorId", "reviewerId", "reviewerActorId"])(
    "rejects standalone internal identity field %s",
    (field) => {
      expect(validateRuntimePack({ ...validPack, [field]: "agent-123" })).toContain("internal-workflow-metadata");
    },
  );

  it("rejects packs without a stable version", () => {
    const { version: _version, ...unversioned } = validPack;

    expect(validateRuntimePack(unversioned)).toContain("missing-pack-version");
  });
});
