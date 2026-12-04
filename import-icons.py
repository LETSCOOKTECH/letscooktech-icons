import argparse
import re
import zipfile
from pathlib import Path

parser = argparse.ArgumentParser(description="Import the icon assets from the two supplied archives.")
parser.add_argument("motion", type=Path)
parser.add_argument("lottie", type=Path)
args = parser.parse_args()

for archive, namespace, folder, extension in (
    (args.motion, "icons-main", "vendor/motion", "tsx"),
    (args.lottie, "react-useanimations-main", "site/lottie", "json"),
):
    target = Path(folder)
    target.mkdir(parents=True, exist_ok=True)
    pattern = re.compile(rf"{namespace}/icons/([A-Za-z0-9_-]+)\.{extension}")
    with zipfile.ZipFile(archive) as source:
        files = [(match[1], info) for info in source.infolist() if (match := pattern.fullmatch(info.filename))]
        if not files or len({name.lower() for name, _ in files}) != len(files):
            raise ValueError(f"Missing or duplicate icon names in {archive}")
        for name, info in files:
            (target / f"{name}.{extension}").write_bytes(source.read(info))
        Path(f"site/assets/{extension}-LICENSE.txt").write_bytes(source.read(f"{namespace}/LICENSE"))
    print(f"Imported {len(files)} {extension} icons")
