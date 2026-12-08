"""Vergleicht die sechs ersetzten IP-Sprites mit dem Stand vor der Neuzeichnung.

Vor dem Commit: python docs/art/vergleich_IP/diff.py HEAD
Nach dem Commit: python docs/art/vergleich_IP/diff.py <Basis-Commit>
Ohne Argument wird origin/main als Basis verwendet.
"""

import argparse
import struct
import subprocess
from io import BytesIO
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[3]
SPRITES = (
    "battle/enemy_bn_kalkbraut.png",
    "characters/bn_kalkbraut.png",
    "ui/bestiar/bn_kalkbraut.png",
    "portraits/heads/bn_kalkbraut.png",
    "battle/enemy_bn_kalkbraut__sg_schlackenbraut.png",
    "ui/bestiary/gr_bn_kalkbraut__sg_schlackenbraut.png",
)


def compare(revision, path):
    original = subprocess.check_output(["git", "show", f"{revision}:{path}"], cwd=ROOT)
    with Image.open(BytesIO(original)) as before, Image.open(ROOT / path) as after:
        if before.size != after.size:
            raise ValueError(f"{path}: Bildmaße weichen ab")
        changed = visible = 0
        old_pixels = struct.iter_unpack("4B", before.convert("RGBA").tobytes())
        new_pixels = struct.iter_unpack("4B", after.convert("RGBA").tobytes())
        for old, new in zip(old_pixels, new_pixels):
            if old[3] or new[3]:
                visible += 1
                changed += old != new
    return changed, visible


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("basis", nargs="?", default="origin/main")
    revision = subprocess.check_output(
        ["git", "rev-parse", "--verify", parser.parse_args().basis + "^{commit}"],
        cwd=ROOT, text=True,
    ).strip()
    lines = [
        f"Basis: {revision}",
        "Nenner: Pixel mit Deckung im alten oder neuen Bild (Vereinigung).",
        "Zähler: davon Pixel mit geändertem RGBA-Wert. Mindestanteil: 40 %.",
        "",
    ]
    passed = True
    for sprite in SPRITES:
        path = f"public/sprites/{sprite}"
        changed, visible = compare(revision, path)
        percent = 100 * changed / visible
        lines.append(f"{path}  {changed}/{visible}  {percent:.2f} %")
        passed &= percent >= 40
    result = "\n".join(lines) + "\n"
    Path(__file__).with_name("diff.txt").write_text(result, encoding="utf-8")
    print(result, end="")
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
