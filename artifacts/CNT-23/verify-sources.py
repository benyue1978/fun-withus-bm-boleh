"""Verify each pinned Wikidata Malay Lexeme sense. Network access required."""
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import time
import urllib.request

directory = Path("artifacts/CNT-23")
report = json.loads((directory / "sidecar.json").read_text())


def verify(source):
    pin = source["pin"]
    request = urllib.request.Request(pin["url"], headers={"User-Agent": "BMBolehResearch/1.0 (repository content research)"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=40) as response:
                data = response.read()
            break
        except Exception:
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))
    sha = hashlib.sha256(data).hexdigest()
    assert sha == pin["entityJsonSha256"], source["sourceId"]
    entity = json.loads(data)["entities"][pin["lexeme"]]
    assert entity["lastrevid"] == pin["revision"]
    assert entity["language"] == pin["language"] == "Q9237"
    assert entity["lemmas"]["ms"]["value"].casefold() == pin["lemma"].casefold()
    sense = next(s for s in entity["senses"] if s["id"] == pin["sense"])
    assert sense["glosses"]["en"]["value"] == pin["sourceGloss"]
    return {"sourceId": source["sourceId"], "lemma": pin["lemma"], "sense": pin["sense"],
            "revision": pin["revision"], "sha256": sha}


with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    sources = list(pool.map(verify, report["sources"]))
result = {"format": "bm-boleh-source-check-v1", "result": "pass", "sources": sources,
          "scope": "Pinned public bytes, Malay lemma and sense only. Context and legal clearance remain unverified."}
if os.environ.get("CNT23_WRITE_SOURCE_REPORT") == "1":
    (directory / "source-verification.json").write_text(json.dumps(result, indent=2) + "\n")
print("Verified", len(sources), "pinned sources")
