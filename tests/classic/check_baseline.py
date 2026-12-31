"""Verify local prototypes and the pinned baseline in an explicit Classic checkout."""

import argparse
import hashlib
import json
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
NEXT = HERE.parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--classic", type=Path, required=True, help="Classic Git checkout")
    classic = parser.parse_args().classic.resolve()
    if not classic.is_dir():
        parser.error("Choose the directory of a Classic Git checkout")

    def git(*args):
        return subprocess.check_output(["git", *args], cwd=classic, text=True).strip()

    baseline = json.loads((HERE / "baseline.json").read_text(encoding="utf-8"))
    revision = baseline["commit"]
    try:
        tag = git("rev-parse", "--verify", "--quiet", "refs/tags/" + baseline["tag"] + "^{}")
    except subprocess.CalledProcessError:
        parser.error("Classic checkout must contain the pinned tag " + baseline["tag"])
    if tag != revision:
        raise SystemExit("Classic tag differs from the pinned revision")
    for path in baseline["inputs"]:
        git("cat-file", "-e", revision + ":" + path)
    if git("diff", "--name-only", revision, baseline["branch_point"], "--", "Viewer"):
        raise SystemExit("Unexpected Viewer changes between baseline and branch point")
    for name, digest in baseline["sketch_sha256"].items():
        data = (NEXT / "docs" / "prototypes" / name).read_bytes()
        if hashlib.sha256(data).hexdigest() != digest:
            raise SystemExit(f"Sketch changed: {name}")
    print("Classic baseline and sketch hashes verified")


if __name__ == "__main__":
    main()
