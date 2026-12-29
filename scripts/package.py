"""Build a reproducible, local-only Chrome extension archive."""
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]


def build():
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    target = ROOT / "dist" / f"talking-clock-plus-{manifest['version']}.zip"
    target.parent.mkdir(exist_ok=True)
    files = [ROOT / "manifest.json", ROOT / "LICENSE", ROOT / "PRIVACY.md"]
    for folder, patterns in (
        ("_locales", ["messages.json"]),
        ("assets/icons", ["icon[0-9]*.png"]),
        ("src", ["*.js", "*.html", "*.css"]),
    ):
        for pattern in patterns:
            files.extend((ROOT / folder).rglob(pattern))
    with ZipFile(target, "w") as archive:
        for path in sorted(files):
            entry = ZipInfo(path.relative_to(ROOT).as_posix())
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED)
    with ZipFile(target) as archive:
        if archive.testzip() is not None:
            raise ValueError("Corrupt ZIP")
    print(target)


if __name__ == "__main__":
    build()
