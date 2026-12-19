# Independent consent visual recheck

Reviewer pilot_audit inspected the refreshed 390, 768 and 1440 px screenshots and the consent markup and CSS. Screenshots use synthetic study metadata.

## Findings

| ID | Severity | Evidence and disposition |
|---|---|---|
| VIS-01 | S3 | Open. `ResearchControls.css` hides an empty status live region with `display:none`. When a message appears, some screen readers may miss its first announcement. Keep the empty live region mounted and visible to the accessibility tree. Verify with a real screen reader. |

The 390 px screenshot wraps text and controls without visible horizontal overflow. At 768 and 1440 px the card remains readable, with a bounded line length. The opt-in is unchecked and its label provides a larger click target. The code input has a visible label and associated help, buttons have a 44 px minimum height, and focus-visible outlines are defined. The wide layout leaves unused space to the right within the application shell. This is a minor visual composition consideration.

## Verification

The compiled validation browser regression passed in Chromium with the consent, lesson, export and withdrawal path. Static markup review covered label association and status roles. Screenshots and this browser test do not establish screen-reader announcements, zoom behavior or real-device accessibility. Those remain for qualified human testing.

## Reviewed SHA-256

```
bde0fa26df89dd7bff29fe6ea8c10df10cd12ac3d07723ba6c77c879e5695be2  src/components/ResearchControls.css
1c09e672601fd4eeaa6932fd22723f5b08186e594a2f2914902ad2fbb07f3c09  src/components/ResearchControls.tsx
12ba3afcf38bf159470959327443db2cec1101e02d4f188b2dbca0fa685abba3  tests/browser/validation-environment.spec.ts
b240e7d51435cb2580a7e0686fa88491e8eb8428cd86cf07fd15930db13fac20  artifacts/PILOT-02/consent-390.png
7b927d0192b75d1d2484b176af3d1379c8cbc9ac9da48e55e3f48ee1d39f2957  artifacts/PILOT-02/consent-768.png
ff678ef528519a22f851365b3b21425e3027eee54e062ce54d0f7602b5062301  artifacts/PILOT-02/consent-1440.png
```
