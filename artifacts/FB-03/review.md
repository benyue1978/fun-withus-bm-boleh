# FB-03 independent review

Reviewed implementation revision `2381a2da63b1a30133a99301136ae3d3490b3439` for #339. Reviewer role was independent of the implementation author. Review covers content, timing, journey, and portability.

## Findings

- FB03-R1 · P2 · Open · Unicode contextual casing can yield a matching result without a highlight. For example, searching `ΟΣ` in title `ΟΣ` matches the whole-string normalized form `ος`, while the per-character snippet fold produces `οσ`. The result is returned without a snippet. Reproduced with a temporary Vitest counterexample against the reviewed revision. This is relevant to multilingual names, although the current Malay examples do not establish exposure. Suggested fix is to align offset mapping with whole-string casing and add a regression test. Independent recheck remains pending a fix.

## Review evidence

- Content: inspected the projection allowlist for body, linked forms and glosses. Existing reference checks reject mismatched links. React renders text nodes inside mark/span, with no HTML injection sink. Existing unit test covers script-like text. Additional counterexamples covered decomposed accents, compatibility ligatures, full-width characters, emoji, and HTML-like input.
- Timing: search state is component-local and computed synchronously. No persistence or logging was introduced. Very long queries and large corpora were not benchmarked.
- Journey: built a synthetic production preview and used an independent Chromium context at 320px. Completed a lesson, opened Explore, went offline, typed a query, observed a marked result and opened the story with Enter. No network requests were observed during typing. The committed browser test uses an isolated component fixture at 390px and 1280px, so it does not alone prove the full application journey.
- Portability: no new dependencies or network services. Reviewed the Unicode property escapes and normalization approach against the existing browser-targeted code. Grapheme clusters containing zero-width joiners can be split in highlights; no accessibility assessment of such text was performed.
- Verification: production Vite build passed. Temporary Vitest counterexample passed with the Greek mismatch explicitly asserted. Temporary test and dependency symlink were removed. No implementation files were changed. Screen-reader testing and a full browser suite were not performed.

## Independent recheck

FB03-R1 · P2 · Closed after fix `52df61680089138cd191f30e1b50a5849e23b501`. Reviewed both normalization paths and confirmed final sigma now folds to ordinary sigma in each. The new regression covers uppercase and lowercase queries against the original uppercase title. Independently ran `vitest run tests/story-discovery.test.tsx` (6 passed), `tsc -b --pretty false`, and `eslint src/components/StoryDiscovery.tsx` successfully. No further blocking findings in the fix.
