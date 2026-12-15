// The development bridge shares its verified projection across route changes.
// It remains in memory and is never written to learner progress.
let projection: unknown;

export function rememberDevProjection(value: unknown): void { projection = value; }
export function cachedDevProjection(): unknown { return projection; }
