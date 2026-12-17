import { describe, expect, it } from "vitest";
import { createRootAffixData, rootAffixEvidence } from "./browser/fixtures/root-affix-data.mjs";
import { auditContentPack } from "../tools/content-audit/audit.mjs";
import { initialAttempt, openAttemptContext, resumeAttempt, transitionAttempt } from "../src/domain/puzzle-attempt";
import { wordFormView } from "../src/components/WordFormMeaning";

describe("GAME-01 root and affix challenge", () => {
  it("keeps original synthetic evidence pending and validates the bound pack", () => {
    const data = createRootAffixData();
    expect(rootAffixEvidence.map(e => e.review)).toEqual(Array(5).fill("pending"));
    const report = auditContentPack({ pack: data.pack, learnerProjection: data.projection, evaluationManifest: data.manifest });
    expect(report.structuralStatus).toBe("pass");
    expect(report.candidateStatus).toBe("blocked");
    const puzzle = data.pack.puzzleInstances.find(p => p.id === "edition-02-puzzle")!;
    for (const [index, evidence] of rootAffixEvidence.entries()) {
      const target = data.pack.targets.find(t => t.id === puzzle.steps[index].targetId)!;
      const link = data.pack.evidenceLinks.find(e => e.subjectId === target.id)!;
      expect(link.claim).toContain(evidence.root);
      expect(link.claim).toContain(evidence.form);
      expect(data.pack.sources.find(s => s.id === link.sourceId)?.usageMode).toBe("synthetic-test-only");
    }
  });
  for (const [index, evidence] of rootAffixEvidence.entries()) {
    it("evaluates and resumes " + evidence.form, () => {
      const data = createRootAffixData();
      const ctx = openAttemptContext(data.manifest, data.projection, "edition-02-puzzle", "edition-02-step-" + (index + 1))!;
      const view = wordFormView(ctx, data.projection)!;
      expect(view.question).toContain(evidence.root);
      expect(view.form.text).toBe(evidence.form);
      let state = transitionAttempt(ctx, initialAttempt(ctx), { kind: "hint" }).state;
      const draft = (meaningId: string) => ({ kind: "word-form-meaning", formId: view.form.id, meaningId });
      const submit = (id: string) => { const result = transitionAttempt(ctx, state, { kind: "submit", id, submittedAtUtc: "2027-02-01T00:00:00.000Z" }); state = result.state; };
      state = transitionAttempt(ctx, state, { kind: "edit", draft: draft(view.meanings[1].id) }).state;
      submit("wrong");
      expect(state.phase).toBe("rejected");
      expect(resumeAttempt(ctx, JSON.parse(JSON.stringify(state))).kind).toBe("resumed");
      state = transitionAttempt(ctx, state, { kind: "retry" }).state;
      state = transitionAttempt(ctx, state, { kind: "edit", draft: draft(view.meanings[0].id) }).state;
      submit("right");
      expect(state.phase).toBe("accepted");
      expect(state.hintLevel).toBe(1);
    });
  }
});
