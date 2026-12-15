"""Replay the staged tree in a fresh archive without Git history or network."""
import io
import os
import subprocess
import tarfile
import tempfile

tree = subprocess.check_output(["git", "write-tree"], text=True).strip()
archive = subprocess.check_output(["git", "archive", tree])
with tempfile.TemporaryDirectory(prefix="cnt23-archive-") as directory:
    with tarfile.open(fileobj=io.BytesIO(archive)) as files:
        files.extractall(directory, filter="data")
    env = {k: v for k, v in os.environ.items()
           if k not in ("GIT_DIR", "GIT_WORK_TREE", "GIT_COMMON_DIR", "GIT_INDEX_FILE")}
    assert subprocess.run(["git", "rev-parse", "--is-inside-work-tree"], cwd=directory, env=env,
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode != 0
    subprocess.run(["pnpm", "install", "--offline", "--frozen-lockfile"], cwd=directory, env=env, check=True)
    subprocess.run(["sh", "artifacts/CNT-23/replay.sh"], cwd=directory, env=env, check=True)
print("Clean archive replay passed without Git history")
