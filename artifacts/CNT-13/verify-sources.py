"""Verify inherited lexical pins and recheck their pinned public source bytes."""
import hashlib
import json
import os
import subprocess
from pathlib import Path

folder = Path("artifacts/CNT-13")
pins = json.loads((folder / "source-pins.json").read_text())["sources"]
graph = json.loads(Path("content/drafts/cnt-12-arc4.json").read_text())
upstream = json.loads(Path("artifacts/CNT-12/source-pins.json").read_text())["wikidata"]
assert len(pins) == len(upstream) == 15
for p, t, u in zip(pins, graph["targets"], upstream, strict=True):
    assert p["targetId"] == t["id"]
    e = next(e for e in graph["evidenceLinks"] if e["id"] == t["evidenceLinkIds"][0])
    s = next(s for s in graph["sources"] if s["id"] == e["sourceId"])
    r = next(r for r in graph["rightsRecords"] if r["subjectId"] == s["id"])
    assert (p["sourceId"], p["rightsId"], r["status"]) == (s["id"], r["id"], "eligible")
    assert p["url"] == s["canonicalUrl"] == u["url"]
    for k in ("lexeme", "revision", "sense", "entityJsonSha256"):
        assert p[k] == u[k]
    assert p["license"] == "CC0 1.0" and "CC0" in r["licenseOrConsent"]
subprocess.run(["python3", "artifacts/CNT-12/verify-sources.py"], check=True)
report = {"result": "pass", "verifiedSources": len(pins),
          "sourcePinsSha256": hashlib.sha256((folder / "source-pins.json").read_bytes()).hexdigest(),
          "scope": "Inherited lexical source bytes, revisions, language, lemma and sense; no narrative validation."}
if os.environ.get("CNT13_WRITE_SOURCE_REPORT") == "1":
    (folder / "source-verification.json").write_text(json.dumps(report, indent=2) + "\n")
print("Verified", len(pins), "inherited source and rights pins")
