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
    (window as unknown as { research: InstanceType<typeof module.LocalResearch> }).research = new module.LocalResearch(() => ({ approvalReference: "synthetic", candidateManifestSha256: "a".repeat(64), protocolVersion: "test", consentVersion: "pilot-v1", purpose: "test", recipient: "test", retentionDeadline: "2099-01-01T00:00:00.000Z", supportContact: "test", withdrawalContact: "test" }));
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

test("late consent and reauthorized opens start sessions at the boundary", async ({ page }) => {
  await page.clock.install({ time: new Date("2027-02-08T06:00:00Z") });
  await page.goto(process.env.RESEARCH_TEST_ORIGIN ?? "http://127.0.0.1:4174/learn");
  const load = async () => page.evaluate(async () => {
    const path = "/src/adapters/local-research.ts";
    const { LocalResearch } = await import(/* @vite-ignore */ path);
    (window as unknown as { r: InstanceType<typeof LocalResearch> }).r = new LocalResearch(() => ({ approvalReference: "synthetic", candidateManifestSha256: "a".repeat(64), protocolVersion: "test", consentVersion: "pilot-v1", purpose: "test", recipient: "test", retentionDeadline: "2099-01-01T00:00:00.000Z", supportContact: "test", withdrawalContact: "test" }));
  });
  await load();
  const operate = async (op: string) => page.evaluate(async action => {
    const w = window as unknown as { r: { grantConsent: (code: string, reauthorize?: boolean) => Promise<void>;
      interaction: () => Promise<void>; exportResearch: () => Promise<{ events: { type: string; startKind?: string; occurredAt: string }[] }> } };
    if (action === "grant") return w.r.grantConsent("study-123456");
    if (action === "reauthorize") return w.r.grantConsent("study-123456", true);
    if (action === "open") return w.r.interaction();
    return w.r.exportResearch();
  }, op);
  await operate("grant");
  await operate("open");
  await page.clock.fastForward(1_740_000);
  await operate("open");
  let file = await operate("export") as { events: { type: string; startKind?: string }[] };
  expect(file.events.map(e => e.startKind)).toEqual(["initial"]);
  // A new context is quarantined until the participant reauthorizes it.
  await load();
  await page.clock.fastForward(1_800_000);
  await operate("reauthorize");
  await operate("open");
  file = await operate("export") as typeof file;
  expect(file.events.map(e => e.startKind)).toEqual(["initial", "subsequent"]);
});

test("research storage retries after an initial open failure", async ({ page }) => {
  const origin = process.env.RESEARCH_TEST_ORIGIN ?? "http://127.0.0.1:4174";
  // Load a same-origin Vite module as the document. The learner application
  // must not mount while this test intercepts IndexedDB opens.
  await page.goto(origin + "/src/adapters/local-research.ts");
  await expect(page.locator("#root")).toHaveCount(0);
  const result = await page.evaluate(async () => {
    const path = "/src/adapters/local-research.ts";
    const { LocalResearch } = await import(/* @vite-ignore */ path);
    const research = new LocalResearch(() => ({ approvalReference: "synthetic", candidateManifestSha256: "a".repeat(64), protocolVersion: "test", consentVersion: "pilot-v1", purpose: "test", recipient: "test", retentionDeadline: "2099-01-01T00:00:00.000Z", supportContact: "test", withdrawalContact: "test" }));
    const original = indexedDB.open.bind(indexedDB);
    let calls = 0;
    indexedDB.open = (...args: Parameters<IDBFactory["open"]>) => {
      if (++calls === 1) throw new Error("Synthetic storage failure");
      return original(...args);
    };
    try {
      const failed = await research.status().then(() => false, () => true);
      const status = await research.status();
      return { failed, status, calls };
    } finally { indexedDB.open = original; }
  });
  expect(result).toEqual({ failed: true, status: "empty", calls: 2 });
});

test("separate extension consent controls collection at local midnight", async ({ browser }) => {
  for (const extended of [false, true]) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.clock.install({ time: new Date("2027-02-08T17:00:00.000Z") });
    await page.goto((process.env.RESEARCH_TEST_ORIGIN ?? "http://127.0.0.1:4174") + "/learn");
    await page.evaluate(async grantExtended => {
      const path = "/src/adapters/local-research.ts";
      const { LocalResearch } = await import(/* @vite-ignore */ path);
      const r = new LocalResearch(() => ({ approvalReference: "synthetic", candidateManifestSha256: "a".repeat(64), protocolVersion: "test", consentVersion: "pilot-v1", purpose: "test", recipient: "test", retentionDeadline: "2099-01-01T00:00:00.000Z", supportContact: "test", withdrawalContact: "test" }));
      (window as unknown as { r: typeof r }).r = r;
      await r.grantConsent("study-123456", false, false, grantExtended);
    }, extended);
    const record = () => page.evaluate(async () => {
      const r = (window as unknown as { r: { record: (f: object) => Promise<void> } }).r;
      await r.record({ type: "edition-start", editionId: "edition-1" });
    });
    const exported = () => page.evaluate(async () => {
      const r = (window as unknown as { r: { exportResearch: () => Promise<{ events: unknown[]; extendedConsent?: unknown }> } }).r;
      return r.exportResearch();
    });
    const end = extended ? "2027-03-10T16:00:00.000Z" : "2027-02-22T16:00:00.000Z";
    await page.clock.setFixedTime(new Date(Date.parse(end) - 1));
    await record();
    const before = await exported();
    expect(!!before.extendedConsent).toBe(extended);
    await page.clock.setFixedTime(new Date(end));
    await record();
    expect((await exported()).events).toHaveLength(before.events.length);
    await context.close();
  }
});

test("expired or changed plans prevent export while allowing deletion", async ({ page }) => {
  await page.clock.install({ time: new Date("2027-02-08T06:00:00Z") });
  await page.goto(process.env.RESEARCH_TEST_ORIGIN ?? "http://127.0.0.1:4174/learn");
  const result = await page.evaluate(async () => {
    const path = "/src/adapters/local-research.ts";
    const { LocalResearch } = await import(/* @vite-ignore */ path);
    const plan = { approvalReference: "synthetic", candidateManifestSha256: "a".repeat(64),
      protocolVersion: "test", consentVersion: "pilot-v1" as const, purpose: "test", recipient: "test",
      retentionDeadline: "2027-02-09T06:00:00.000Z", supportContact: "test", withdrawalContact: "test" };
    const research = new LocalResearch(() => plan);
    await research.grantConsent("study-123456");
    const active = await research.status();
    plan.protocolVersion = "changed";
    const changed = await research.status();
    const changedExport = await research.exportResearch().then(() => true, () => false);
    plan.protocolVersion = "test";
    (window as unknown as { testResearch: typeof research }).testResearch = research;
    return { active, changed, changedExport };
  });
  expect(result).toEqual({ active: "active", changed: "changed", changedExport: false });
  await page.clock.setFixedTime(new Date("2027-02-09T06:00:00.000Z"));
  const expired = await page.evaluate(async () => {
    const r = (window as unknown as { testResearch: { status: () => Promise<string>;
      exportResearch: () => Promise<unknown>; deleteResearch: () => Promise<void> } }).testResearch;
    const status = await r.status();
    const exported = await r.exportResearch().then(() => true, () => false);
    await r.deleteResearch();
    return { status, exported, deleted: await r.status() };
  });
  expect(expired).toEqual({ status: "expired", exported: false, deleted: "revoked" });
});
