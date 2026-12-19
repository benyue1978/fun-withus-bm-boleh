# Consent UI · independent recheck

Reviewer pilot_audit reviewed the updated consent markup, CSS, application focus behavior and compiled browser test. Refreshed screenshots at 390, 768 and 1440 px show readable text, wrapping and usable controls.

| Finding | Disposition | Evidence |
|---|---|---|
| UI-01 | Fixed | The code help specifies the prefix, length and permitted characters. Invalid input after blur exposes aria-invalid and an associated explanation. |
| UI-02 | Open S3 | The heading receives focus via requestAnimationFrame and the return action restores the Manage button. One independent browser run failed heading focus after opening Manage; the next run and five repetitions passed. Investigate competing screen focus effects before closing. |
| UI-03 / VIS-01 | Fixed in markup | The status region stays mounted and CSS no longer uses display:none when empty. Actual screen-reader announcement remains unverified. |
| UI-04 | Partially verified | The compiled browser test checks 320 px overflow, forced colors, keyboard Tab, invalid-code help, focus and consent/export/withdrawal. Actual 200% browser zoom and real-device assistive technology remain unverified. |

## Test evidence

`playwright test --config /tmp/bm-consent-review-playwright.mjs` initially failed the Manage heading focus assertion. A subsequent run passed, and `--repeat-each=5` passed five times. The temporary configuration runs the compiled validation test in headless Chromium without unrelated servers. These results do not establish manual screen-reader behavior.

## Reviewed SHA-256

```
d57d63ba1140a4b5f0b3239df29132efb93f7ce8b7e5e9bb1a83af0fd652e6f1  src/components/ResearchControls.css
1d79a67909fcf67c150edf80abcf611cbc3c15c0920773d86d930bd8cee4e989  src/components/ResearchControls.tsx
637696a9e6d2a4498841f9a1c7b6579eefd375d535670dbee8ab17565b13b709  src/App.tsx
64bec0897c10f3cbd0d99a7a15d03a10f2d2464aa957c4c2ceeb8a50e62ec2b9  tests/browser/validation-environment.spec.ts
eb4b1f5cd36535c41260efe3f6c9530ad994806bf29ef346736f2c28b6db7ebc  artifacts/PILOT-02/consent-390.png
385dd49c87fd8dcf3b10c2f02d7f775290a0376ac52cc8e9fdd858fe31a63be9  artifacts/PILOT-02/consent-768.png
832e92b6b4eed59e19c2c40d817fb8898444bb04a8157c9a9114e170d020b741  artifacts/PILOT-02/consent-1440.png
```
