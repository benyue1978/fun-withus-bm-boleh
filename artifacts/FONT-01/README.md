# FONT-01 · Local font assets

[Issue #12](https://github.com/benyue1978/fun-withus-bm-boleh/issues/12) pins the DES-03 and STACK-01 font handoff. The PWA and design proofs can use [local CSS](../../public/fonts/fonts.css) with no external font service. The neutral application shell does not load these fonts yet.

## Source and rights

[Manifest](manifest.json) records the exact Google Fonts commit, individual binary URLs and SHA-256 checksums, local license and metadata checksums, and linked ContentAsset/RightsRecord fields. The unmodified files are:

| Font | Version | Local files |
| --- | --- | --- |
| Barlow Condensed SemiBold and Bold | 1.408 | [Barlow folder](../../public/fonts/barlowcondensed/) |
| Karla variable, weight 200–800 | 2.004 | [Karla folder](../../public/fonts/karla/) |

The accompanying OFL 1.1 notices identify the copyright holders and permit redistribution and embedding subject to their terms. Keep the notices with distributions. The pinned upstream metadata identifies Barlow's source commit `b4726ddf91525818e85e5fce111c285b9273d764` and Karla's `69b25f663101efb4113dd7ed416c120dd2dce56a`. The manifest's eligibility applies to these unmodified assets under the recorded terms.

## Glyph coverage

[Historical glyph report](glyph-report.json) lists the tested Unicode code points and missing glyphs per font. The [current toolchain report](../FONT-102/glyph-report.json) repeats the audit with the refreshed pin. The audit extracts the Day 08 fixture's text, labels, scenario, target form and highlight text, and includes [current UI copy](ui-copy.txt). All three fonts cover the 60 distinct non-whitespace code points in this scope. Future pack text needs a new audit, including any new Malay variants and punctuation.

From the repository root, install the pinned audit dependency in a Python environment and run

```sh
python3 -m pip install -r scripts/font-requirements.txt
python3 scripts/font-glyph-audit.py
```

The command verifies the input and asset checksums, rights links and report. For an intentional copy change, review and update the manifest input hashes, then run the script with `--write` and inspect the new report.

## Local render

[Proof HTML](font-proof.html), [screenshot](font-proof.png) and [browser report](render-report.json) show the local font selection and explicit system fallback samples. Chromium reported Barlow Condensed Bold and SemiBold and Karla as custom fonts, Arial Narrow and Arial as system fonts, and zero HTTP requests. The screenshot SHA-256 is `20d4d4677ced3744cc8c625f10aeea7e6854a3cebd5016f56e767aadd35b23f4`.

With the repository's Playwright dependency and Chromium installed, run

```sh
node artifacts/FONT-01/render-proof.cjs
```

Set `FONT_PROOF_CHROME` to a Chrome executable path to use an installed Chrome. The recorded run used Chrome 159.0.8154.59 on macOS. System fallback selection and screenshot pixels can vary by platform. CSS uses `font-display: swap` and local fallback stacks during loading or if a file fails to load.
