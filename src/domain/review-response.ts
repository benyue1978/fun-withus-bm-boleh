/** A literal model match is useful for the fixture. Other replies need learner self-check. */
export function matchesReviewModel(response: string, model: string): boolean {
  const normalize = (value: string) => value.normalize("NFKC").trim().toLocaleLowerCase("en")
    .replace(/\s+/g, " ").replace(/[.!?]+$/, "");
  return !!normalize(response) && normalize(response) === normalize(model);
}
