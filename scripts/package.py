"""Create the portable project ZIP; no third-party Python packages required."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent.parent
version = json.loads((root / "package.json").read_text(encoding="utf-8"))["version"]
destination = root.parent / f"StitchCraft-Studio-{version}.zip"
excluded = {".git", ".freebuff", "node_modules", "test-artifacts"}
with ZipFile(destination, "w", ZIP_DEFLATED) as archive:
    for file in sorted(root.rglob("*")):
        relative = file.relative_to(root)
        if file.is_file() and not any(part in excluded for part in relative.parts) and not (relative.name.startswith("preview-") and relative.suffix == ".png"):
            archive.write(file, Path("stitchcraft") / relative)
with ZipFile(destination) as archive:
    assert archive.testzip() is None
    assert "stitchcraft/dist/StitchCraft.html" in archive.namelist()
print(destination)
