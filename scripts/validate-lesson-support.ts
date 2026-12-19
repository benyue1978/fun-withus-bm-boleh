const record = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown): value is string => typeof value === "string" && value.trim().length > 0;
const locale = (value: unknown): value is string => text(value) && /^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(value);
const english = (value: unknown) => locale(value) && /^en(?:-|$)/.test(value);

/** Validate authored support before it can enter a client bundle. */
export function validateLessonSupport(value: unknown): void {
  const invalid = (path: string): never => { throw new Error("Invalid lesson support: " + path); };
  if (!record(value) || value.schemaVersion !== 1 || !text(value.packId) || !text(value.packVersion)
    || !text(value.contentChecksum) || !/^[a-f0-9]{64}$/.test(value.contentChecksum)
    || !record(value.hints) || !record(value.feedback) || !record(value.scaffolds)) return invalid("root");
  for (const [source, hint] of Object.entries(value.hints)) {
    if (!text(source) || !record(hint) || !text(hint.instruction)) return invalid("hint");
    if (hint.example !== undefined && (!record(hint.example) || !text(hint.example.text)
      || !locale(hint.example.locale))) return invalid("hint example");
  }
  for (const [source, outcome] of Object.entries(value.feedback)) {
    if (!text(source) || (outcome !== "accepted" && outcome !== "rejected")) return invalid("feedback");
  }
  for (const [step, scaffold] of Object.entries(value.scaffolds)) {
    if (!text(step) || !record(scaffold) || !text(scaffold.clue) || !text(scaffold.form)
      || !locale(scaffold.formLocale) || !text(scaffold.meaning) || !english(scaffold.meaningLocale)
      || !Number.isSafeInteger(scaffold.words) || Number(scaffold.words) < 1) return invalid("scaffold");
  }
}
