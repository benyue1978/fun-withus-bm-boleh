import { IndexedDBProgressRepository } from "./indexeddb-progress";
import { localDateTimeAt, TIME_ZONE_RULES_VERSION } from "../domain/calendar";
import { validateResearchEvent, type ResearchEvent, type ResearchFact } from "../domain/research-events";

type State = {
  epoch: string; status: "active" | "revoked"; pseudonym?: string; version?: string; consentedAt?: string;
  revokedAt?: string; events: ResearchEvent[]; sessionId?: string; lastInteraction?: string;
  observedAt?: string; timezone?: string; firstOpen?: string; firstEdition?: string; completed?: boolean; activated?: boolean;
};
export const CONSENT_VERSION = "pilot-v1";
const uuid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const defaultZone = "Asia/Kuala_Lumpur";

/** Effective event time cannot precede either local or profile observations. */
export function researchClock(deviceNow: string, observedAt?: string, lastInteraction?: string,
  profile?: { reviewTimezone: string; lastObservedNowUtc: string }, previousZone?: string) {
  const at = [deviceNow, observedAt, lastInteraction, profile?.lastObservedNowUtc]
    .filter((v): v is string => !!v && Number.isFinite(Date.parse(v)))
    .map(v => Date.parse(v)).reduce((latest, value) => Math.max(latest, value), -Infinity);
  return { at: new Date(at).toISOString(), timezone: profile?.reviewTimezone ?? previousZone ?? defaultZone };
}

export class LocalResearch {
  private db?: Promise<IDBDatabase>;
  private epoch?: string;
  private locked = false;
  private open() {
    if (!this.db) this.db = new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open("bm-boleh-research", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("state");
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Research storage blocked"));
    }).catch(error => { this.db = undefined; throw error; });
    return this.db;
  }
  private async transaction<T>(fn: (state: State | undefined, put: (s: State) => void) => T): Promise<T> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("state", "readwrite");
      const store = tx.objectStore("state");
      const req = store.get("current");
      let result: T;
      req.onsuccess = () => {
        try { result = fn(req.result as State | undefined, s => store.put(s, "current")); }
        catch { tx.abort(); }
      };
      tx.oncomplete = () => resolve(result);
      tx.onabort = () => reject(tx.error ?? new Error("Research transaction failed"));
      tx.onerror = () => reject(tx.error);
    });
  }
  status() {
    return this.transaction(s => !s ? "empty" : s.status === "revoked" ? "revoked" :
      !this.locked && this.epoch === s.epoch ? "active" : "quarantined");
  }
  async grantConsent(pseudonym: string, reauthorize = false, firstOpen = false) {
    if (!/^[a-zA-Z0-9_-]{8,64}$/.test(pseudonym)) throw new Error("Invalid study code");
    const profile = await this.profile();
    const epoch = await this.transaction((s, put) => {
      if (this.locked) throw new Error("Cleanup required");
      if (s?.status === "revoked") {
        if (s.events.length) throw new Error("Cleanup required");
        s = undefined;
      }
      if (s) {
        if (!reauthorize || s.version !== CONSENT_VERSION || s.pseudonym !== pseudonym) throw new Error("Explicit reauthorization required");
        return s.epoch;
      }
      const created: State = { epoch: uuid(), status: "active", pseudonym, version: CONSENT_VERSION, events: [] };
      created.consentedAt = this.effective(created, profile);
      if (firstOpen) {
        created.firstOpen = created.consentedAt;
        this.interact(created, created.consentedAt!);
      }
      put(created);
      return created.epoch;
    });
    this.epoch = epoch;
  }
  captureEpoch() { return this.locked ? undefined : this.epoch; }
  private active(s: State | undefined, epoch = this.epoch): s is State {
    return !!s && !this.locked && s.status === "active" && s.epoch === this.epoch && s.epoch === epoch;
  }
  private append(s: State, fact: ResearchFact, at: string) {
    const timezone = s.timezone ?? defaultZone;
    const event = { ...fact, eventId: uuid(), sessionId: s.sessionId!, occurredAt: at, timezone,
      localDate: localDateTimeAt(at, timezone, TIME_ZONE_RULES_VERSION).localDate } as ResearchEvent;
    if (!validateResearchEvent(event)) throw new Error("Invalid event");
    s.events.push(event);
  }
  private effective(s: State, profile?: { reviewTimezone: string; lastObservedNowUtc: string }) {
    const { at, timezone } = researchClock(now(), s.observedAt, s.lastInteraction, profile, s.timezone);
    s.observedAt = at;
    s.timezone = timezone;
    return at;
  }
  private async profile() {
    const repo = new IndexedDBProgressRepository();
    try { return await repo.readProfile("local-profile"); }
    finally { await repo.close(); }
  }
  private interact(s: State, at: string) {
    if (!s.sessionId || !s.lastInteraction || Date.parse(at) - Date.parse(s.lastInteraction) >= 1_800_000) {
      const initial = !s.sessionId;
      s.sessionId = uuid();
      this.append(s, { type: "session-start", startKind: initial ? "initial" : "subsequent" }, at);
    }
    if (!s.lastInteraction || Date.parse(at) >= Date.parse(s.lastInteraction)) s.lastInteraction = at;
  }
  async interaction() {
    const epoch = this.captureEpoch();
    if (!epoch) return;
    const profile = await this.profile();
    return this.transaction((s, put) => {
      if (!this.active(s, epoch)) return;
      this.interact(s, this.effective(s, profile)); put(s);
    });
  }
  async record(fact: Exclude<ResearchFact, { type: "session-start" | "activation" }>, epoch = this.captureEpoch()) {
    if (!epoch) return;
    const profile = await this.profile();
    return this.transaction((s, put) => {
      if (!this.active(s, epoch)) return;
      const at = this.effective(s, profile);
      this.interact(s, at);
      this.append(s, fact, at);
      if (fact.type === "edition-start" && !s.firstEdition) s.firstEdition = fact.editionId;
      if (fact.type === "edition-complete" && fact.editionId === s.firstEdition) s.completed = true;
      if (fact.type === "spark-open" && fact.editionId === s.firstEdition && s.completed && !s.activated
        && s.firstOpen && Date.parse(at) >= Date.parse(s.firstOpen) && Date.parse(at) - Date.parse(s.firstOpen) <= 86_400_000) {
        this.append(s, { type: "activation" }, at); s.activated = true;
      }
      put(s);
    });
  }
  async exportResearch() {
    return this.transaction(s => {
      if (!this.active(s)) throw new Error("Consent required");
      return { format: "bm-boleh-research-events", formatVersion: "1.0.0", studyPseudonym: s.pseudonym,
        consentVersion: s.version, consentedAt: s.consentedAt, exportedAt: now(), events: s.events };
    });
  }
  async deleteResearch() {
    this.locked = true;
    this.epoch = undefined;
    // Persist the withdrawal marker before cleanup. Other tabs check this
    // marker in every transaction, including after an interrupted cleanup.
    await this.transaction((s, put) => {
      put({ epoch: s?.epoch ?? uuid(), status: "revoked", revokedAt: now(), events: s?.events ?? [] });
    });
    await this.transaction((s, put) => {
      if (s?.status === "revoked") put({ epoch: s.epoch, status: "revoked", revokedAt: s.revokedAt, events: [] });
    });
    this.locked = false;
  }
  async resetRevoked() {
    if (this.locked) throw new Error("Retry deletion first");
    await this.transaction((s, put) => {
      if (s?.status !== "revoked") throw new Error("Cleanup required");
      // Empty revoked marker remains until a new explicit grant.
      put({ epoch: s.epoch, status: "revoked", revokedAt: s.revokedAt, events: [] });
    });
  }
}
export const localResearch = new LocalResearch();
