"""Verify fixed public source revisions and bounded lexical claims. Network required."""
import hashlib
import json
import os
import time
import subprocess
import tempfile
import urllib.error
import urllib.request
from pathlib import Path

directory = Path("artifacts/CNT-06")
pins = json.loads((directory / "source-pins.json").read_text())
copy = json.loads((directory / "copy.json").read_text())

def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "BMBolehResearch/1.0 (repository content research)"})
    for attempt in range(6):
        try:
            with urllib.request.urlopen(request, timeout=40) as response:
                return response.read()
        except (urllib.error.URLError, TimeoutError):
            if attempt == 5:
                raise
            time.sleep(10 * (attempt + 1))

verified = []
for pin, row in zip(pins["entries"], copy, strict=True):
    assert pin["lemma"] == row["form"]
    if pin["type"] == "wikidata":
        data = fetch(pin["url"])
        assert hashlib.sha256(data).hexdigest() == pin["entityJsonSha256"], pin["lexeme"]
        entity = json.loads(data)["entities"][pin["lexeme"]]
        assert entity["lastrevid"] == pin["revision"] and entity["language"] == pin["language"] == "Q9237"
        assert entity["lemmas"]["ms"]["value"].casefold() == pin["lemma"].casefold()
        sense = next(s for s in entity["senses"] if s["id"] == pin["sense"])
        assert sense["glosses"]["en"]["value"] == pin["sourceGloss"]
        verified.append({"type": "wikidata", "sense": pin["sense"], "revision": pin["revision"]})
    else:
        data = fetch(pin["verificationUrl"])
        assert hashlib.sha256(data).hexdigest() == pin["pdfSha256"], pin["lemma"]
        with tempfile.NamedTemporaryFile(suffix=".pdf") as scan:
            scan.write(data)
            scan.flush()
            page = subprocess.check_output(["pdftotext", "-f", str(pin["pdfPage"]), "-l", str(pin["pdfPage"]),
                                            "-layout", scan.name, "-"], text=True)
        assert "parcel, bundle" in page.lower() and "to wrap up" in page.lower()
        verified.append({"type": "historical-scan", "editionYear": pin["editionYear"],
                         "printedPage": pin["printedPage"], "pdfPage": pin["pdfPage"], "sha256": pin["pdfSha256"]})
    time.sleep(1)
print("Verified", len(verified), "pinned Malay lexical source records")
if os.environ.get("CNT06_WRITE_SOURCE_REPORT") == "1":
    report = {"result": "pass", "accessDate": pins["accessDate"], "verified": verified,
              "scope": "Pinned bytes, Malay language/section, lexical senses only. Contextual naturalness and rights for other assets remain unverified."}
    (directory / "source-verification.json").write_text(json.dumps(report, indent=2) + "\n")
