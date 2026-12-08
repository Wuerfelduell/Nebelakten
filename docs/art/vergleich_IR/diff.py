"""Pixelvergleich mit der Git-Fassung vor IR. Aufruf: python diff.py [Revision]."""

import argparse
from io import BytesIO
from pathlib import Path
import subprocess

from PIL import Image


ROOT = Path(__file__).resolve().parents[3]
ORIGINAL = "a1528364960d5ef7e847c2e4f5eb8357691aadad"
SHEETS = [("enemy_wx_brandt", 48, 64), ("starling_s3", 128, 128)]


def cells(image, size):
    assert image.width % size == image.height % size == 0
    for y in range(0, image.height, size):
        for x in range(0, image.width, size):
            yield image.crop((x, y, x + size, y + size))


def compare(name, before_size, after_size, revision):
    path = f"public/sprites/battle/{name}.png"
    blob = subprocess.check_output(["git", "show", f"{revision}:{path}"], cwd=ROOT)
    before = Image.open(BytesIO(blob)).convert("RGBA")
    after = Image.open(ROOT / path).convert("RGBA")
    assert (before.width // before_size, before.height // before_size) == (
        after.width // after_size, after.height // after_size
    )
    changed = total = old_changed = old_total = 0
    for old, new in zip(cells(before, before_size), cells(after, after_size), strict=True):
        # Brandts altes Blatt hat 48er-Zellen. Beide Motive ohne Skalierung
        # an der unteren Zellmitte ausrichten, damit der Rasterwechsel nicht zählt.
        aligned = Image.new("RGBA", new.size)
        aligned.paste(old, ((after_size - before_size) // 2, after_size - before_size))
        for a, b in zip(aligned.getdata(), new.getdata()):
            if a[3] == 255 or b[3] == 255:
                total += 1
                changed += a != b
            if a[3] == 255:
                old_total += 1
                old_changed += a != b
    return changed, total, old_changed, old_total


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("revision", nargs="?", default=ORIGINAL)
    args = parser.parse_args()
    revision = subprocess.check_output(
        ["git", "rev-parse", "--verify", args.revision + "^{commit}"], cwd=ROOT, text=True
    ).strip()
    lines = [f"ALT = {revision}", "NEU = PNGs im Arbeitsbaum",
             "Je Frame unten mittig ausgerichtet. RGBA-Vergleich ohne Skalierung.",
             "Deckend = Alpha 255. Transparenter Hintergrund zählt nicht.", ""]
    passed = True
    for name, old_size, new_size in SHEETS:
        changed, total, old_changed, old_total = compare(name, old_size, new_size, revision)
        lines += [name + ".png",
                  f"  Alt oder neu deckend: {changed}/{total} geändert ({100 * changed / total:.2f} %)",
                  f"  Zuvor deckend: {old_changed}/{old_total} geändert ({100 * old_changed / old_total:.2f} %)"]
        passed &= changed / total >= 0.4 and old_changed / old_total >= 0.4
    report = "\n".join(lines) + "\n"
    Path(__file__).with_suffix(".txt").write_text(report, encoding="utf-8")
    print(report, end="")
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
