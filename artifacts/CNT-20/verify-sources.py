"""Recheck public pinned lexical data and aligned corpus. Network required."""
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import time
import urllib.request

directory = Path("artifacts/CNT-20")
sidecar = json.loads((directory / "sidecar.json").read_text())
sources = sidecar["sources"]
targets = {r["sourceIds"][0]: r["observed"]["forms"][0]
           for r in sidecar["records"] if r["subjectType"] == "target"}


def fetch(url):
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, headers={"User-Agent": "BMBolehResearch/1.0 (repository content research)"})
            with urllib.request.urlopen(request, timeout=40) as response:
                return response.read()
        except Exception:
            if attempt == 3:
                raise
            time.sleep(3 * (attempt + 1))


def digest(data):
    return hashlib.sha256(data).hexdigest()


def verify(source):
    pin = source["pin"]
    if source["permission"] == "structured-lexical-facts":
        data = fetch(pin["url"])
        assert digest(data) == pin["entityJsonSha256"], source["id"]
        entity = json.loads(data)["entities"][pin["lexeme"]]
        assert entity["lastrevid"] == pin["revision"], source["id"]
        assert entity["language"] == "Q9237", source["id"]
        assert any(x["value"].casefold() == targets[source["id"]].casefold()
                   for x in entity["lemmas"].values()), source["id"]
        sense = next(s for s in entity["senses"] if s["id"] == pin["sense"])
        assert sense["glosses"]["en"]["value"] == pin.get("sourceGloss", pin.get("englishGloss")), source["id"]
        return {"id": source["id"], "permission": source["permission"], "sense": pin["sense"],
                "revision": pin["revision"], "sha256": digest(data), "lemma": targets[source["id"]]}
    assert source["permission"] == "attributed-spatial-reference"
    checks = []
    for file in pin["files"]:
        url = "https://raw.githubusercontent.com/matbahasa/TALPCo/" + pin["revision"] + "/" + file["path"]
        data = fetch(url)
        assert digest(data) == file["sha256"], file["path"]
        line = next(line for line in data.decode("utf-8").splitlines()
                    if line.split("\t", 1)[0] == str(pin["sentenceId"]))
        assert ("di depan" if file["path"].startswith("zsm/") else "in front") in line.casefold(), file["path"]
        checks.append({"path": file["path"], "sha256": digest(data)})
    return {"id": source["id"], "permission": source["permission"], "revision": pin["revision"],
            "sentenceId": pin["sentenceId"], "files": checks}


with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    results = list(pool.map(verify, sources))
report = {"format": "bm-boleh-source-check-v1", "result": "pass", "sources": results,
          "scope": "Pinned public bytes, Malay lemma and sense, or aligned spatial reference. License scope is recorded separately; this is not legal or language approval."}
if os.environ.get("CNT20_WRITE_SOURCE_REPORT") == "1":
    (directory / "source-verification.json").write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n")
print("Verified", len(results), "pinned sources")
