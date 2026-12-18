# UX-04 independent review

Issue #UX-04. Reviewed revision 7960d7117f7a6a97ed1de34218a7f5135d131476 independently of the author.

## Evidence

- Search indexes story body, title, topic and explicitly linked target forms and glosses. Completed stops and unique edition, spark, puzzle and highlight links are checked against the supplied projection. Version and checksum accompany the selected story.
- The candidate test verifies all 60 stories, linked labels and exclusion of an incomplete stop. Synthetic tests cover normalization, combined terms, topic filtering, private editorial fields, broken links and offline messaging.
- `pnpm exec vitest run tests/story-discovery.test.tsx tests/story-search-candidate.test.ts` passed 5 tests in 2 files after frozen lockfile installation.
- Search input remains component state. No query persistence is introduced by this change. Native labelled search and select controls and status announcements are present.

## Finding

UX-04-R1, S3, accessibility. Story list buttons all have the accessible name “Read story” (StoryDiscovery.tsx), making screen-reader button navigation ambiguous. Recommend including the story title in the accessible name. Fixed in 0a8ddf7 and independently rechecked below.

## Limitations

Browser and screen-reader interaction were inspected in source only in this review. Unit tests simulate offline state and do not prove cached network recovery. Candidate completion is synthetic. No linguistic or rights validation was performed.

## Fix recheck

Revision 0a8ddf76ed7cea5e5fb7da9c140666dab5c1d7bb adds the story title to each button's accessible name. Inspection confirms the label includes the visible button text and distinguishes the candidate stories. UX-04-R1 is closed.

Revision 03711a9ccc08f2af9c988a26758144ea5565cf8e adds keyboard and offline search tests at 390 and 1280 pixels. The tests exercise search, named button activation, filtering and horizontal overflow. The author reported 2/2 browser tests passing. This reviewer inspected the tests and did not independently rerun the browser suite. The fixture covers in-memory search after loading, with offline mode enabled at the browser context level.

## Merge recheck

At merge head ace999ad277d59d6774422d56cef088858ac3dea, comparison against 03711a9 confirms the UX-04 component and search tests are unchanged. The merge adds GAME-06 and LONG-02 changes. The targeted search test command above passed again, 5/5 tests. The browser suite was not rerun for this merge recheck.
