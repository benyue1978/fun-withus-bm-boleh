"""Bounded source-notice probe. Run from repository root with Python 3 and curl."""
import concurrent.futures, hashlib, html, json, re, subprocess
from pathlib import Path

root = Path("artifacts/RELEASE-LICENSE-PROBE-01")
root.mkdir(parents=True, exist_ok=True)
register = json.loads(Path("artifacts/RELEASE-RIGHTS-EVIDENCE-01/source-register.json").read_text())
urls = sorted({x["url"] for x in register})
urls.append("https://raw.githubusercontent.com/matbahasa/TALPCo/eb4746249830e2c0a8b192a464a74616da3e0453/readme.md")

def probe(url):
    try:
        p = subprocess.run(["curl", "-L", "-sS", "--max-time", "15", "--max-filesize", "15000000", "-A", "LicenseResearch/1.0", "-w", "\n%{http_code}\n%{url_effective}", url], capture_output=True, timeout=18)
        body, status, final = p.stdout.rsplit(b"\n", 2)
        if body.startswith(b"%PDF"):
            extracted = subprocess.run(["pdftotext", "-layout", "-", "-"], input=body, capture_output=True, timeout=15)
            decoded = extracted.stdout.decode("utf-8", "replace")
        else:
            decoded = body.decode("utf-8", "replace")
        plain = html.unescape(re.sub(r"<[^>]+>", " ", decoded))
        plain = re.sub(r"\s+", " ", plain)
        matches = list(re.finditer(r"creative commons|creativecommons\.org/licenses|CC BY(?:[- ]SA)?(?:\s*4\.0)?|licen[cs]ed under", plain, re.I))
        return dict(url=url, final=final.decode(), http=status.decode(), sha256=hashlib.sha256(body).hexdigest(), bytes=len(body), curlExit=p.returncode, status="notice-candidates" if matches and status == b"200" else "unverified", excerpts=[plain[max(0,m.start()-100):m.end()+140] for m in matches[:8]])
    except Exception as e:
        return dict(url=url, status="unverified", error=str(e))

with concurrent.futures.ThreadPoolExecutor(max_workers=5) as pool:
    results = list(pool.map(probe, urls))
(root / "results.json").write_text(json.dumps(results, indent=2, ensure_ascii=False) + "\n")
