# FONT-102 — Font audit tooling refresh

Issue [#102](https://github.com/benyue1978/fun-withus-bm-boleh/issues/102) refreshes the build-time font audit dependency to [fontTools 4.69.1](https://pypi.org/project/fonttools/4.69.1/). The local font binaries, license notices, source metadata and rights manifest remain unchanged.

## Reproduction

Use Python 3.11 or later. The audit was run with Python 3.11.18 and fontTools 4.69.1.

```sh
python3 -m venv /tmp/bm-boleh-font-audit
/tmp/bm-boleh-font-audit/bin/python -m pip install -r scripts/font-requirements.txt
/tmp/bm-boleh-font-audit/bin/python scripts/font-glyph-audit.py
python3 artifacts/DES-11/check.py
shasum -a 256 -c artifacts/FONT-102/SHA256SUMS
```

The [current glyph report](glyph-report.json) covers 3 fonts and 60 non-whitespace code points from the pinned Day 08 fixture and UI copy. All three fonts passed. The audit also verified each font, license notice and upstream metadata checksum against [FONT-01's manifest](../FONT-01/manifest.json), and checked the recorded asset/rights links. The report differs from the [historical FONT-01 report](../FONT-01/glyph-report.json) only in the tool version. The historical report remains pinned by DES-11.

For an intentional audit-input change, review the manifest and run the audit with `--write` to regenerate the current report. The report does not establish coverage for future pack text or independently review license terms.

## Verification

The following local checks passed.

- `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm unit`, `pnpm content-audit` and `pnpm build`
- `python3 artifacts/DES-11/check.py` verified 41 pinned sources and 50 indexed captures
- `python scripts/font-glyph-audit.py --write` followed by `python scripts/font-glyph-audit.py` verified the current report and recorded license inputs
- `git diff --check`

The browser smoke suite is covered by the required PR CI check. The font audit runs locally and has no runtime dependency on fontTools.
