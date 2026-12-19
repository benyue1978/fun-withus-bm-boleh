import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

describe("LANG-FIX-02 local runtime", () => {
  it("reproduces the registry and checks the actual Node build boundary", () => {
    execFileSync(process.execPath, ["scripts/lang-fix-02-compatibility.mjs", "--check"]);
    // Run the build pipeline in Node so file URL resolution matches Vite's build.
    const output = execFileSync(process.execPath, ["--input-type=module", "-e", `
      import assert from 'node:assert/strict';
      import { createHash } from 'node:crypto';
      import { readFileSync } from 'node:fs';
      import { prepareLangFix02Local, prepareProductionPack } from './scripts/production-pack.mjs';
      const config = JSON.parse(readFileSync('content/local-assembled-candidate.json'));
      const bundle = await prepareProductionPack(process.cwd(), 'local-assembled');
      assert.equal(bundle.metadata.packVersion, '1.3.2');
      const [projection, evaluator] = bundle.assets.map(asset => {
        assert.equal(createHash('sha256').update(asset.bytes).digest('hex'), asset.sha256);
        return JSON.parse(asset.bytes);
      });
      assert.equal(projection.contentVersionRef.checksum, bundle.metadata.contentChecksum);
      assert.equal(evaluator.contentRef.checksum, bundle.metadata.contentChecksum);
      assert.equal(projection.puzzles.length, 60);
      assert.doesNotMatch(JSON.stringify(projection), /"responseRoutes"|"editorialReviews"|"rightsRecords"/);
      assert.equal(bundle.localPractice.morphology.packChecksum, bundle.metadata.contentChecksum);
      assert.equal(bundle.localPractice.dialogue.packChecksum, bundle.metadata.contentChecksum);
      assert.throws(() => prepareLangFix02Local(process.cwd(), { ...config.langFix02, sha256: '0'.repeat(64) }), /pin mismatch/);
      for (const key of ['VERCEL', 'VERCEL_ENV', 'VERCEL_TARGET_ENV']) {
        process.env[key] = '1';
        assert.throws(() => prepareLangFix02Local(process.cwd(), config.langFix02), /not authorized/);
        delete process.env[key];
      }
      console.log('verified');
    `], { encoding: "utf8" });
    expect(output.trim()).toBe("verified");
  });
});
