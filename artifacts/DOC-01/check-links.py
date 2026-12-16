#!/usr/bin/env python3
"""Check local inline Markdown destinations and heading fragments in DOC-01 files."""
from __future__ import annotations

import html
import re
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FILES = [
    ROOT / "docs/README.md",
    ROOT / "docs/planning/05-review-protocol-and-log.md",
    ROOT / "artifacts/DOC-01/README.md",
]
LINK = re.compile(r"(?<!!)\[[^\]]*\]\(([^)]+)\)")
HEADING = re.compile(r"^#{1,6}\s+(.+?)\s*#*$")
ANCHOR = re.compile(r"<a\s+id=[\"']([^\"']+)", re.I)


def slug(text: str) -> str:
    text = re.sub(r"[`*_~]", "", text.strip().lower())
    text = re.sub(r"[^\w\- ]", "", text, flags=re.UNICODE)
    return re.sub(r"\s+", "-", text)


def markdown_anchors(path: Path) -> set[str]:
    anchors: set[str] = set()
    for line in path.read_text(encoding="utf-8").splitlines():
        heading = HEADING.match(line)
        if heading:
            anchors.add(slug(heading.group(1)))
        anchors.update(match.group(1) for match in ANCHOR.finditer(line))
    return anchors


def main() -> int:
    broken: list[str] = []
    checked = 0
    for source in FILES:
        text = source.read_text(encoding="utf-8")
        for match in LINK.finditer(text):
            raw = match.group(1).strip().split()[0].strip("<>")
            if not raw or re.match(r"^[A-Za-z][A-Za-z0-9+.-]*:", raw) or raw.startswith("//"):
                continue
            target = urllib.parse.unquote(html.unescape(raw))
            path, _, fragment = target.partition("#")
            destination = (source.parent / path).resolve() if path else source.resolve()
            checked += 1
            if not destination.exists():
                broken.append(f"{source.relative_to(ROOT)}: missing {raw}")
                continue
            if fragment:
                if destination.is_dir():
                    destination = destination / "README.md"
                if destination.suffix.lower() == ".md" and destination.exists():
                    if fragment not in markdown_anchors(destination):
                        broken.append(f"{source.relative_to(ROOT)}: missing fragment {raw}")
    print(f"Checked {checked} local Markdown links across {len(FILES)} files; {len(broken)} broken.")
    for item in broken:
        print(f"BROKEN {item}")
    return 1 if broken else 0


if __name__ == "__main__":
    raise SystemExit(main())
