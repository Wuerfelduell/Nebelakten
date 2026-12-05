"""Die 100 Animationsstreifen als 20 Kampfblätter im 6×5-Raster exportieren."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "sprites"
ACTIONS = ("idle", "attack", "special", "hurt", "defeated")

def build(destination):
    manifest = json.loads((SOURCE / "manifest-russ_und_salz.json").read_text(encoding="utf-8"))
    by_monster = {}
    for asset in manifest["assets"]:
        action = next(iter(asset["animations"]))
        by_monster.setdefault(asset["monster"], {})[action] = asset
    destination.mkdir(parents=True, exist_ok=True)
    (destination / "battle").mkdir(exist_ok=True)
    entries = []
    for monster, strips in by_monster.items():
        cell = manifest["frameWidth"]
        atlas = Image.new("RGBA", (cell * 6, cell * len(ACTIONS)))
        animations = {}
        for row, action in enumerate(ACTIONS):
            record = strips[action]
            with Image.open(SOURCE / record["file"]) as strip:
                atlas.paste(strip, (0, row * cell))
            timing = record["animations"][action]
            animations[action] = {**timing, "frames": [row * 6 + n for n in timing["frames"]]}
        file = Path("battle") / (monster + ".png")
        atlas.save(destination / file, optimize=True)
        checksum = hashlib.sha256((destination / file).read_bytes()).hexdigest()
        entries.append(dict(id=monster, name=strips["idle"]["name"], file=file.as_posix(),
                            width=atlas.width, height=atlas.height, frameWidth=cell, frameHeight=cell,
                            columns=6, rows=5, animations=animations, sha256=checksum))
    output = {"version": 1, "batch": "russ_und_salz_kampf", "assets": entries}
    (destination / "manifest-russ_und_salz_kampf.json").write_text(
        json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(entries)} Kampfblätter und Manifest erstellt: {destination}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ziel", type=Path, help="Ausgabeordner für Manifest und battle/")
    build(parser.parse_args().ziel)
