"""IW-Abnahme. Im Checkout ausführen: python docs/art/vergleich_IW/diff.py [Basis]"""
import io
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
BASE = sys.argv[1] if len(sys.argv) > 1 else "origin/main"
SHEETS = {
    "miriam": (4, 6, 6, 6, 6, 4, 3, 6),
    "miss_wren": (4, 6, 6, 6, 6, 3, 6),
    "starling": (4, 6, 6, 6, 6, 3, 6),
}


def compare(name, counts):
    path = f"public/sprites/battle/enemy_{name}.png"
    data = subprocess.check_output(["git", "show", f"{BASE}:{path}"], cwd=ROOT)
    old = Image.open(io.BytesIO(data)).convert("RGBA")
    new = Image.open(ROOT / path).convert("RGBA")
    assert old.size == new.size == (576, 96 * len(counts)), path
    changed = visible = 0
    colors = set()
    for before, after in zip(old.getdata(), new.getdata()):
        assert after[3] in (0, 255), path
        if after[3]:
            colors.add(after[:3])
        if before[3] or after[3]:
            visible += 1
            changed += before != after
    assert 16 <= len(colors) <= 40 and changed / visible >= 0.4, path
    idle = []
    for row, count in enumerate(counts):
        for col in range(6):
            area = (96 * col, 96 * row, 96 * (col + 1), 96 * (row + 1))
            alpha = new.crop(area).getchannel("A")
            box = alpha.getbbox()
            assert bool(box) == bool(old.crop(area).getbbox()) == (col < count), (path, row, col)
            if box:
                assert min(box[:2]) > 0 and max(box[2:]) < 96, (path, row, col, box)
            if col < count and (row == 0 or (row == 5 and name == "miriam")):
                # The crown and footwear occupy the central island. The floating eye is to its right.
                crown_and_boots = alpha.crop((38, 0, 53, 96)).getbbox()
                top, bottom = crown_and_boots[1], crown_and_boots[3]
                assert bottom - 1 == 94 and 56 <= bottom - top <= 60, (path, row, col)
                idle.append(bottom - top)
    return (f"{path} | {new.width} × {new.height} | {sum(counts)} Frames | "
            f"{len(colors)} Farben | Idle {idle} px | Fußlinie 94 | "
            f"{changed}/{visible} = {100 * changed / visible:.2f} %")


if __name__ == "__main__":
    print(f"Basis: {BASE}")
    print("Pixeldiff: geänderte RGBA-Werte / in ALT oder NEU sichtbare Pixel.")
    print("Idle: alle vier Frames, bei Miriam anschließend auch alle vier aus phase2_idle.")
    for sheet, rows in SHEETS.items():
        print(compare(sheet, rows))
