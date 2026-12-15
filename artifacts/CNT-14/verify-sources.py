"""Verify pinned public Lexeme bytes, language, lemma and sense. Requires network."""
import concurrent.futures
import hashlib
import json
import os
import time
import urllib.request
from pathlib import Path

directory = Path("artifacts/CNT-14")
pins = json.loads((directory / "source-pins.json").read_text())
copy = json.loads((directory / "copy.json").read_text())

def verify(pair):
    pin, row = pair
    request = urllib.request.Request(pin["url"], headers={"User-Agent": "BMBolehResearch/1.0 (repository content research)"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                data = response.read()
            break
        except Exception:
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))
    assert hashlib.sha256(data).hexdigest() == pin["entityJsonSha256"], pin["lexeme"] + " byte mismatch"
    entity = json.loads(data)["entities"][pin["lexeme"]]
    assert entity["lastrevid"] == pin["revision"]
    assert entity["language"] == pin["language"] == "Q9237"
    assert entity["lemmas"]["ms"]["value"].casefold() == pin["lemma"].casefold() == row["form"].casefold()
    sense = next(s for s in entity["senses"] if s["id"] == pin["sense"])
    assert sense["glosses"]["en"]["value"] == pin["sourceGloss"]
    return pin["sense"]

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    verified = list(pool.map(verify, zip(pins["wikidata"], copy, strict=True)))
print("Verified", len(verified), "pinned Malay Lexeme senses")
if os.environ.get("CNT14_WRITE_SOURCE_REPORT") == "1":
    report = {"result": "pass", "accessDate": pins["accessDate"], "lexemeSensesVerified": verified,
              "scope": "Byte, language, lemma and sense checks only. Context and naturalness remain unverified."}
    (directory / "source-verification.json").write_text(json.dumps(report, indent=2) + "\n")
