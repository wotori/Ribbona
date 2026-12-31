"""Smoke-test a build and bundle the app, CLI and notices. No publishing."""
import hashlib
import json
from pathlib import Path
import platform
import re
import shutil
import subprocess
import tarfile
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parents[1]
DESKTOP = ROOT / "apps" / "desktop"
NATIVE = DESKTOP / "src-tauri"
SYSTEM = platform.system()
ARCH = {"x86_64": "x64", "amd64": "x64", "arm64": "arm64", "aarch64": "arm64"}[
    platform.machine().lower()
]
LABEL = {"Darwin": "macOS", "Windows": "Windows", "Linux": "Linux"}[SYSTEM]
EXT = ".exe" if SYSTEM == "Windows" else ""
VERSION = json.loads((DESKTOP / "package.json").read_text())["version"]
BASENAME = f"Ribbona-{VERSION}-{LABEL}-{ARCH}"


def package(stage, output):
    desktop = NATIVE / "target" / "release"
    cli = stage / ("ribbona-cli.exe" if EXT else "ribbona")
    shutil.copy2(ROOT / "target" / "release" / ("ribbona" + EXT), cli)
    if subprocess.check_output([cli, "--version"], text=True).strip() != f"ribbona {VERSION}":
        raise RuntimeError("CLI version does not match package version")
    subprocess.run([cli, "demo", "06"], check=True, stdout=subprocess.DEVNULL)
    for name in ("LICENSE", "NOTICE", "THIRD_PARTY_NOTICES.md", "THIRD_PARTY_LICENSES.txt"):
        shutil.copy2(ROOT / name, stage)
    # The download includes an offline first session. Link to the matching
    # version of longer guides instead of paths absent from the archive.
    guide = (ROOT / "docs/quick-start.md").read_text(encoding="utf-8")
    base = f"https://github.com/wotori/Ribbona/blob/v{VERSION}/"

    def link(match):
        path = (ROOT / "docs" / match[1]).resolve().relative_to(ROOT)
        return f"]({base}{path.as_posix()})"

    guide = re.sub(r"\]\(([-./a-zA-Z0-9_]+\.md)\)", link, guide)
    (stage / "README.md").write_text(guide, encoding="utf-8")
    if SYSTEM == "Darwin":
        app = stage / "Ribbona.app"
        subprocess.run(["ditto", desktop / "bundle/macos/Ribbona.app", app], check=True)
        subprocess.run(["codesign", "--force", "--sign", "-", app], check=True)
        subprocess.run(["codesign", "--verify", "--deep", "--strict", app], check=True)
        subprocess.run(["ditto", "-c", "-k", "--sequesterRsrc", "--keepParent", stage, output], check=True)
    else:
        shutil.copy2(desktop / ("ribbona-desktop" + EXT), stage / ("Ribbona" + EXT if EXT else "ribbona-desktop"))
        if SYSTEM == "Windows":
            with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED) as z:
                for file in sorted(stage.iterdir()):
                    z.write(file, arcname=BASENAME + "/" + file.name)
        else:
            with tarfile.open(output, "w:gz") as tar:
                tar.add(stage, arcname=BASENAME)
    print(output.name, hashlib.sha256(output.read_bytes()).hexdigest())


if __name__ == "__main__":
    artifacts = ROOT / "artifacts"
    artifacts.mkdir(exist_ok=True)
    suffix = ".tar.gz" if SYSTEM == "Linux" else ".zip"
    with tempfile.TemporaryDirectory() as tmp:
        folder = Path(tmp) / BASENAME
        folder.mkdir()
        package(folder, artifacts / (BASENAME + suffix))
