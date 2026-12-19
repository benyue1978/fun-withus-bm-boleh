# Consent UI review

Reviewer study_consent inspected markup, scoped CSS, surrounding route integration and browser tests. The reviewer authored the consent implementation and test, so this is a self-review of those files. An independent accessibility review and real assistive-technology testing remain necessary.

| ID | Severity | Evidence | Disposition |
|---|---|---|---|
| UI-01 | S3 | Study code help says to use the operator's random code but omits the accepted `study-` prefix and lowercase character/length rules. Invalid input only disables the agreement button. | Open. Include the format and an understandable invalid-code message when appropriate. Preserve the operator-provided code workflow. |
| UI-02 | S3 | Opening Manage optional research replaces its focused button without explicitly moving focus to the new heading. Continue learning also removes the controls. | Open. Check keyboard focus after both transitions and restore focus to a meaningful heading or control. |
| UI-03 | S3 | The empty status region is `display:none`. Some screen readers may miss the first update when it becomes visible. | Open for AT recheck. Keep the live region present and verify deletion and error announcements with a screen reader. |
| UI-04 | S3 | Compiled browser coverage exercises the full consent/export/withdrawal flow using role and label selectors. It does not check 320px overflow, 200% zoom, forced colors, keyboard-only traversal or live announcements. | Coverage gap. Add focused responsive and keyboard checks and retain real-device AT review as a separate gate. |

The study code has an associated label and description. The optional extension has a native checkbox and an explicit label. Buttons have a 44px minimum height, visible focus styling and distinct disabled states. The v2 consent explains the fixed timezone, activation condition, retention cap and latest possible cutoff. The alert and status semantics are present. CSS allows text wrapping through the surrounding learner main. No S1/S2 defect was established by this static review.

## Verification

`./node_modules/.bin/playwright test tests/browser/validation-environment.spec.ts --reporter=line` passed one compiled synthetic integration test. It does not establish screen-reader compatibility or visual behavior at all widths.

## Reviewed SHA-256

```
1c09e672601fd4eeaa6932fd22723f5b08186e594a2f2914902ad2fbb07f3c09  src/components/ResearchControls.tsx
bde0fa26df89dd7bff29fe6ea8c10df10cd12ac3d07723ba6c77c879e5695be2  src/components/ResearchControls.css
9b60a7462fdf73b41ae8e901489c5b18b3562a81c1efe6e8047a3466a9c5186a  src/App.tsx
6f4e393afebb300bcf4f6f277f720f52d3a2f641bebe15c1fa711f38dac6d91e  src/learner/ProductionEntry.tsx
7bb77789f41758ed9c3739593ec9fb3f2216c34abcb00e1bf13f5bd4ba63e82f  src/adapters/local-research.ts
12ba3afcf38bf159470959327443db2cec1101e02d4f188b2dbca0fa685abba3  tests/browser/validation-environment.spec.ts
ccf95a53595a37856c65f46d1f1292713c3bf939b867787a6d078adda1f46307  tests/browser/research-local.spec.ts
```
