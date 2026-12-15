"""Verify the pinned DES-11 source and capture inventory."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent


def digest(path):
    return sha256(path.read_bytes()).hexdigest()


def check():
    manifest = json.loads((HERE / "source-manifest.json").read_text())
    for entry in manifest["files"]:
        path = ROOT / entry["path"]
        assert digest(path) == entry["sha256"], entry["path"]
        blob = subprocess.check_output(["git", "hash-object", entry["path"]], cwd=ROOT, text=True).strip()
        assert blob == entry["gitBlob"], entry["path"]

    indexes = [
        ("artifacts/DES-08/browser-2026-12-15/index.json", "capture", "captureSha256", 7),
        ("artifacts/DES-09/browser-2026-12-15/index.json", "capture", "sha256", 36),
        ("artifacts/DES-10/browser-2026-12-15/index.json", "name", "sha256", 7),
    ]
    for index_path, file_key, hash_key, count in indexes:
        index = json.loads((ROOT / index_path).read_text())
        entries = index["entries"]
        assert len(entries) == count, index_path
        for entry in entries:
            packet = index_path.split("/")[1]
            relative = entry[file_key] if file_key == "capture" else "browser-2026-12-15/" + entry[file_key] + ".png"
            if file_key == "capture" and "/" not in relative:
                relative = "browser-2026-12-15/" + relative
            path = ROOT / "artifacts" / packet / relative
            assert digest(path) == entry[hash_key], str(path)
    print(f"PASS {len(manifest['files'])} pinned sources and {sum(x[3] for x in indexes)} indexed captures")


if __name__ == "__main__":
    check()
