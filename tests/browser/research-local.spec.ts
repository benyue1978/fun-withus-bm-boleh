import { expect, test } from "@playwright/test";

test("local research consent, quarantine, cross-tab withdrawal and offline separation", async ({ browser }) => {
  const context = await browser.newContext();
  const a = await context.newPage();
  const b = await context.newPage();
  const origin = process.env.RESEARCH_TEST_ORIGIN ?? "http://127.0.0.1:4174";
  await Promise.all([a.goto(origin + "/learn"), b.goto(origin + "/learn")]);
  const load = async (page: typeof a) => page.evaluate(async () => {
    const path = "/src/adapters/local-research.ts";
    const module = await import(/* @vite-ignore */ path);
    (window as unknown as { research: InstanceType<typeof module.LocalResearch> }).research = new module.LocalResearch();
  });
  await Promise.all([load(a), load(b)]);
  await Promise.all([a.waitForLoadState("networkidle"), b.waitForLoadState("networkidle")]);
  const outbound: string[] = [];
  context.on("request", request => outbound.push(request.url()));
  await context.setOffline(true);
  const run = async (page: typeof a, operation: string) => page.evaluate(async op => {
    const r = (window as unknown as { research: {
      grantConsent: (code: string, reauthorize?: boolean, first?: boolean) => Promise<void>;
      record: (fact: object) => Promise<void>; status: () => Promise<string>;
      exportResearch: () => Promise<unknown>; deleteResearch: () => Promise<void>;
    } }).research;
    if (op === "grant") return r.grantConsent("study-123456", false, true);
    if (op === "reauthorize") return r.grantConsent("study-123456", true);
    if (op === "record") return r.record({ type: "edition-start", editionId: "edition-1" });
    if (op === "delete") return r.deleteResearch();
    if (op === "export") return r.exportResearch();
    return r.status();
  }, operation);
  expect(await run(a, "status")).toBe("empty");
  await run(a, "grant");
  expect(await run(b, "status")).toBe("quarantined");
  await run(b, "reauthorize");
  await run(a, "record");
  const file = await run(a, "export") as { format: string; events: { type: string }[] };
  expect(file.format).toBe("bm-boleh-research-events");
  expect(file.events.map(e => e.type)).toEqual(["session-start", "edition-start"]);
  // Interrupt cleanup after the durable revocation marker has committed.
  await b.evaluate(async () => {
    const r = (window as unknown as { research: { deleteResearch: () => Promise<void> } }).research;
    const original = IDBDatabase.prototype.transaction;
    let calls = 0;
    IDBDatabase.prototype.transaction = function (...args: Parameters<IDBDatabase["transaction"]>) {
      if (++calls === 2) throw new Error("Synthetic cleanup failure");
      return original.apply(this, args);
    };
    try { await r.deleteResearch(); } catch { /* expected */ }
    finally { IDBDatabase.prototype.transaction = original; }
  });
  expect(await run(a, "status")).toBe("revoked");
  await expect(run(a, "export")).rejects.toThrow();
  await expect(run(a, "reauthorize")).rejects.toThrow();
  await run(b, "delete");
  await expect(run(a, "export")).rejects.toThrow();
  await run(a, "record");
  expect(await run(a, "status")).toBe("revoked");
  expect(outbound).toEqual([]);
  await context.close();
});
