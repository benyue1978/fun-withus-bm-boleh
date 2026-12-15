/** The first verified opening of one version of an edition's linked story. */
export interface EditionOpen {
  id: string;
  profileId: string;
  editionId: string;
  sparkId: string;
  contentVersionId: string;
  packChecksum: string;
  openedAtUtc: string;
}

export class EditionOpenPending extends Error {
  constructor(readonly persistence: "journaled" | "memory-only") {
    super("Story progress is awaiting confirmation. Retry to save it.");
    this.name = "EditionOpenPending";
  }
}

const id = (value: unknown): value is string => typeof value === "string" && /^[a-z0-9][a-z0-9._-]*$/.test(value);

/** Length prefixes keep the identity unambiguous across opaque IDs. */
export function editionOpenId(profileId: string, contentVersionId: string, packChecksum: string, editionId: string, sparkId: string): string {
  return "eo-" + [profileId, contentVersionId, packChecksum, editionId, sparkId].map(x => x.length + "-" + x).join("-");
}

export function validateEditionOpen(value: unknown): EditionOpen {
  const fail = (): never => { throw new RangeError("invalid-edition-open"); };
  if (!value || typeof value !== "object" || Array.isArray(value)) return fail();
  const v = value as Record<string, unknown>;
  const keys = ["id", "profileId", "editionId", "sparkId", "contentVersionId", "packChecksum", "openedAtUtc"];
  if (Object.keys(v).length !== keys.length || keys.some(key => !Object.hasOwn(v, key))
    || !id(v.id) || !id(v.profileId) || !id(v.editionId) || !id(v.sparkId) || !id(v.contentVersionId)
    || typeof v.packChecksum !== "string" || !/^[a-f0-9]{64}$/.test(v.packChecksum)
    || typeof v.openedAtUtc !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(v.openedAtUtc)
    || !Number.isFinite(Date.parse(v.openedAtUtc))
    || new Date(v.openedAtUtc).toISOString().replace(".000Z", "Z") !== v.openedAtUtc.replace(".000Z", "Z")
    || v.id !== editionOpenId(v.profileId, v.contentVersionId, v.packChecksum, v.editionId, v.sparkId)) return fail();
  return { id: v.id, profileId: v.profileId, editionId: v.editionId, sparkId: v.sparkId,
    contentVersionId: v.contentVersionId, packChecksum: v.packChecksum, openedAtUtc: v.openedAtUtc };
}
