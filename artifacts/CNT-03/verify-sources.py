"""Verify pinned public source bytes and bounded claims. Requires network access."""
import concurrent.futures
import hashlib
import json
import os
import urllib.request

from pathlib import Path

root = Path(".")
pins = json.loads((root / "artifacts/CNT-03/source-pins.json").read_text())
copy = json.loads((root / "artifacts/CNT-03/copy.json").read_text())

def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "BMBolehResearch/1.0 (repository content research)"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read()

def digest(data):
    return hashlib.sha256(data).hexdigest()

def verify(entry):
    pin, form = entry
    data = fetch(pin["url"])
    assert digest(data) == pin["entityJsonSha256"], pin["lexeme"] + " byte mismatch"
    entity = json.loads(data)["entities"][pin["lexeme"]]
    assert entity["lastrevid"] == pin["revision"]
    assert any(v["value"].casefold() == form.casefold() for v in entity["lemmas"].values()), (pin["lexeme"], form)
    sense = next(s for s in entity["senses"] if s["id"] == pin["sense"])
    assert sense["glosses"]["en"]["value"] == pin["englishGloss"]
    return pin["sense"]

forms = [row["form"] for row in copy if row["form"] != "depan"]
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    verified = list(pool.map(verify, zip(pins["wikidata"], forms, strict=True)))
corpus = pins["corpus"]
for file in corpus["files"]:
    url = "https://raw.githubusercontent.com/matbahasa/TALPCo/" + corpus["revision"] + "/" + file["path"]
    data = fetch(url)
    assert digest(data) == file["sha256"], file["path"] + " byte mismatch"
    line = next(line for line in data.decode("utf-8").splitlines() if line.split("\t", 1)[0] == str(corpus["sentenceId"]))
    assert ("di depan" if file["path"].startswith("zsm/") else "in front") in line.casefold()
print("Verified", len(verified), "pinned lexical senses and both aligned corpus files")

if os.environ.get("CNT03_WRITE_SOURCE_REPORT") == "1":
    report = {"result": "pass", "accessDate": pins["accessDate"],
        "lexemeSensesVerified": verified, "corpusRevision": corpus["revision"],
        "corpusSentenceId": corpus["sentenceId"], "corpusFilesVerified": corpus["files"],
        "scope": "Byte, lemma and sense checks only. No claim of contextual naturalness or qualified review."}
    (root / "artifacts/CNT-03/source-verification.json").write_text(json.dumps(report, indent=2) + "\n")
