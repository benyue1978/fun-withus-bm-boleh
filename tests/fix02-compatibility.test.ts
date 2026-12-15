import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { validateProgressFile } from "../src/domain/progress-transfer";
import { compatibilityCases } from "./fixtures/fix02-compatibility";

const cases = compatibilityCases();
const serialize = (value: unknown) => JSON.stringify(value, null, 2) + "\n";
describe("FIX-02 synthetic compatibility inputs", () => {
  it("validates every historical and current input and preserves its pinned references", () => {
    expect(cases.map(c => c.file.formatVersion)).toEqual(["1.0.0", "1.0.0", "1.1.0", "1.2.0", "1.3.0"]);
    for (const { name, file } of cases) {
      expect(validateProgressFile(file)).toEqual(file);
      expect(() => validateProgressFile({ ...file, privateNotes: "synthetic forbidden field" })).toThrow();
      const path = `artifacts/FIX-02/fixtures/${name}.json`;
      if (process.env.FIX02_WRITE_INPUTS === "1") {
        mkdirSync("artifacts/FIX-02/fixtures", { recursive: true });
        writeFileSync(path, serialize(file));
      } else {
        const recorded = readFileSync(path, "utf8");
        expect(createHash("sha256").update(recorded).digest("hex")).toBe(
          createHash("sha256").update(serialize(file)).digest("hex"));
      }
    }
    expect(cases[2].file.reviewRecords).toHaveLength(1);
    expect(cases[3].file.puzzleSessions).toHaveLength(1);
    expect(cases[4].file.editionOpens?.[0].packChecksum).toMatch(/^[a-f0-9]{64}$/);
  });
});
