"""Verify the pinned lexical facts reused by synthesis. Network access required."""
import concurrent.futures
import hashlib
import json
import time
import sys
import urllib.request
from pathlib import Path

refs = json.loads(Path("artifacts/CNT-16/source-references.json").read_text())

def verify(ref):
    pin = ref["pin"]
    request = urllib.request.Request(pin["url"], headers={"User-Agent": "BMBolehResearch/1.0 (repository content research)"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                raw = response.read()
            break
        except Exception:
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))
    assert hashlib.sha256(raw).hexdigest() == pin["entityJsonSha256"]
    entity = json.loads(raw)["entities"][pin["lexeme"]]
    assert entity["lastrevid"] == pin["revision"] and entity["language"] == "Q9237"
    assert entity["lemmas"]["ms"]["value"].casefold() == pin["lemma"].casefold()
    sense = next(s for s in entity["senses"] if s["id"] == pin["sense"])
    assert sense["glosses"]["en"]["value"] == pin["sourceGloss"]
    return pin["sense"]

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    senses = list(pool.map(verify, refs))
print("Verified", len(senses), "pinned reused Malay Lexeme senses")

if "--write" in sys.argv:
    report = {"result": "pass", "verifiedSenses": senses,
              "scope": "Pinned lexical bytes, language, lemma and sense only. Original synthesis wording remains unreviewed."}
    Path("artifacts/CNT-16/source-verification.json").write_text(json.dumps(report, indent=2) + "\n")
