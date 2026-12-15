"""Audit pinned FONT-01 assets and current UI/Malay fixture glyphs."""
import argparse
import hashlib
import json
from pathlib import Path

import fontTools
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "artifacts/FONT-01/manifest.json"
REPORT = ROOT / "artifacts/FONT-102/glyph-report.json"
FIXTURE = "artifacts/DES-02/day-08-fixture.v1.0.0.json"
COPY_KEYS = {"text", "label", "scenario", "form", "surfaceText"}


def digest(path):
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


def copy_strings(value):
    if isinstance(value, dict):
        for key, item in value.items():
            if key in COPY_KEYS and isinstance(item, str):
                yield item
            else:
                yield from copy_strings(item)
    elif isinstance(value, list):
        for item in value:
            yield from copy_strings(item)


def audit():
    manifest = json.loads(MANIFEST.read_text())
    for path, expected in manifest["auditInputs"].items():
        if digest(path) != expected:
            raise ValueError(f"Input checksum mismatch: {path}")
    strings = list(copy_strings(json.loads((ROOT / FIXTURE).read_text())))
    strings += (ROOT / "artifacts/FONT-01/ui-copy.txt").read_text().splitlines()
    points = sorted({ord(c) for text in strings for c in text if not c.isspace()})
    rows = []
    for item in manifest["assets"]:
        path = item["path"]
        for file, expected in [
            (path, item["asset"]["checksum"]),
            (item["licensePath"], item["licenseSha256"]),
            (item["upstreamMetadataPath"], item["upstreamMetadataSha256"]),
            (item["upstreamInfoPath"], item["upstreamInfoSha256"]),
        ]:
            if digest(file) != expected:
                raise ValueError(f"Checksum mismatch: {file}")
        if item["rights"]["subjectId"] != item["asset"]["id"] or item["rights"]["id"] not in item["asset"]["rightsRecordIds"]:
            raise ValueError(f"Broken rights link: {path}")
        with TTFont(ROOT / path) as font:
            cmap = font.getBestCmap()
            missing = [f"U+{point:04X} {chr(point)}" for point in points if point not in cmap or cmap[point] == ".notdef"]
        rows.append({"path": path, "missing": missing, "pass": not missing})
    return {
        "fontToolsVersion": fontTools.__version__,
        "scope": "Non-whitespace code points in fixture text, label, scenario, form and surfaceText fields plus ui-copy.txt. Future pack text needs its own audit.",
        "codePoints": [f"U+{p:04X}" for p in points],
        "fonts": rows,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    result = audit()
    output = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    if args.write:
        REPORT.write_text(output)
    elif REPORT.read_text() != output:
        raise SystemExit("Glyph report differs; review inputs and regenerate with --write")
    if not all(row["pass"] for row in result["fonts"]):
        raise SystemExit("Missing glyphs; see glyph-report.json")
    print(f"PASS: {len(result['fonts'])} fonts, {len(result['codePoints'])} code points")
