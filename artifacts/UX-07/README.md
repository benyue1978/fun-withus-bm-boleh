# UX-07 · Language boundaries

Issue [#431](https://github.com/benyue1978/fun-withus-bm-boleh/issues/431).

## Contract

English is the interface and instruction language. Malay is learning material: words, utterances, stories, examples and answers. English glosses and scenario text retain their own language. A hint can contain a separately tagged Malay example supplied by content. The UI never invents a Malay example or uses a Malay sentence as an unexplained system message.

## Screen audit

| Surface | Framework | Learning content | Verification |
| --- | --- | --- | --- |
| Today, archive and journey | Navigation, progress, dates, actions and status | Edition titles with content-specific language | Journey and title-locale tests, browser archive tests |
| Situation, ordering, word form, expression | Task instruction, hint action, checking, feedback and continue | Prompts, choices and examples with their authored locales | Support coverage and browser language-boundary tests |
| First lesson | Clue and explanation labels | Malay form and English meaning supplied by the version-bound scaffold | Scaffold coverage and browser tests |
| Spark reading and discovery | Search, filters, read action, status | Story title, body, highlights and glosses; search snippets preserve their source locale | Reading and discovery tests |
| Practice, dialogue, morphology and word production | Controls, feedback and help | Linked forms, utterances, examples and meanings | Component and browser practice tests |
| Pocket, topic practice and review | Navigation, saved/review states | Saved titles, topics and source terms with their own locale | Pocket, topic and review tests |
| Offline and recovery | English status, retry and recovery actions | Cached learning material retains content metadata | Existing offline/browser tests |

Historical synthetic fixtures remain pinned for their original conformance evidence and are not learner screens.

## Version handling

The local candidate support file is bound to the exact pack ID, version and checksum. It covers 63 distinct hints, four generic feedback messages and eight first-lesson scaffolds. An unrecognized revision must not reuse this copy. The public build does not implicitly inherit local candidate support. New content needs its own reviewed support metadata and release checks.

## Scope of evidence

Automated checks establish structural coverage and browser behavior. They do not establish Malay fluency, legal rights, learner comprehension or public launch authorization. The candidate remains internal until the separate release gates are met.

## Visual evidence

The browser test `tests/browser/language-boundary.spec.ts` captures representative lessons at 320, 390, 768 and 1440 px when `UX07_CAPTURE=1`. Captures and their SHA-256 sums are in [captures/](captures/SHA256SUMS). The test also checks keyboard hint activation, absence of horizontal overflow and language tags on mixed-language choices. Learning-path navigation appears above the task. Practice sources are available in a collapsed disclosure.
