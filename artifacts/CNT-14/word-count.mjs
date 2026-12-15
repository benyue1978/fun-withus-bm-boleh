/** unicode-word-token-v1, matching tools/content-audit/audit.mjs. */
export const countWords = value => [...value.matchAll(/[\p{L}\p{M}\p{N}]+(?:['’‐‑‒–—-][\p{L}\p{M}\p{N}]+)*/gu)].length;
