import { createContext } from "react";
import type { WordChallengeKind } from "./word-challenge-binding";

/** Supplied only by a checked morphology route. Ordinary word lessons have no supplement. */
export const WordChallengeContext = createContext<{ kind: WordChallengeKind; editionId: string } | null>(null);
