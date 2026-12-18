/** Compare only a bounded word-form exercise against its authored model. */
export function normalizeWordForm(value: string): string {
  return value.normalize("NFKC").trim().toLocaleLowerCase("ms")
    .replace(/[‐‑‒–−]/g, "-");
}

export function matchesWordForm(reply: string, model: string): boolean {
  const normalized = normalizeWordForm(reply);
  return normalized.length > 0 && normalized === normalizeWordForm(model);
}
