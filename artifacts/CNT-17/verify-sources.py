"""Verify inherited source pins and rights, then re-fetch their public bytes."""
import hashlib
import json
import subprocess
from pathlib import Path

def read(path):
    return json.loads(Path(path).read_text())

refs = read("artifacts/CNT-17/source-references.json")
upstream = read("artifacts/CNT-16/source-references.json")
assert len(refs) == 10
for ref in refs:
    original = next(x for x in upstream if x["targetId"] == ref["targetId"])
    for key, value in original.items():
        assert ref[key] == value, (ref["targetId"], key)
    graph = read(ref["graphPath"])
    target = next(x for x in graph["targets"] if x["id"] == ref["targetId"])
    source = next(x for x in graph["sources"] if x["id"] == ref["sourceId"])
    rights = next(x for x in graph["rightsRecords"] if x["id"] == ref["rightsId"])
    assert target["forms"][0] == ref["pin"]["lemma"]
    assert source["canonicalUrl"] == ref["pin"]["url"]
    assert rights["subjectId"] == source["id"] and rights["status"] == "eligible"
    assert "structured lexical facts" in rights["permittedUses"]
    assert "CC0" in rights["licenseOrConsent"]
subprocess.run(["python3", "artifacts/CNT-16/verify-sources.py"], check=True)
print("Verified 10 inherited source, revision and rights bindings")
