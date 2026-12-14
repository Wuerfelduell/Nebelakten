"""Prüft Silas' Kampfblatt gegen origin/main und schreibt diff.txt. Benötigt Pillow."""

import io
import subprocess
from itertools import product
from pathlib import Path

from PIL import Image


ROOT = Path(__file__).resolve().parents[3]
SHEET = "public/sprites/battle/enemy_falschgeldpraeger__kopfgeld_falschgeldpraeger.png"
BASE = "origin/main"
CELL = 48


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def frames(sheet, row):
    return [
        sheet.crop((col * CELL, row * CELL, (col + 1) * CELL, (row + 1) * CELL))
        for col in range(6)
    ]


def main():
    old = Image.open(io.BytesIO(git("show", f"{BASE}:{SHEET}"))).convert("RGBA")
    new = Image.open(ROOT / SHEET).convert("RGBA")
    if old.size != new.size or new.size != (288, 240):
        raise SystemExit("Fehler: Erwartet wird ein Blatt mit 288 × 240 Pixeln.")

    visible = changed = 0
    for xy in product(range(new.width), range(new.height)):
        before, after = old.getpixel(xy), new.getpixel(xy)
        if before[3] or after[3]:
            visible += 1
            changed += before != after

    colors = {rgba for _, rgba in new.getcolors(new.width * new.height)}
    palette = len({rgba[:3] for rgba in colors if rgba[3]})
    alpha = sorted({rgba[3] for rgba in colors})
    report = [
        f"Silas Penn · Vergleich gegen {BASE} ({git('rev-parse', BASE).decode().strip()})",
        f"Blatt: {new.width} × {new.height} px, Zellen: {CELL} × {CELL} px",
        f"Deckende Farben: {palette}, Alphawerte: {alpha}",
        f"Geänderte Pixel / in ALT oder NEU sichtbare Pixel: {changed} / {visible}"
        f" = {100 * changed / visible:.2f} %".replace(".", ","),
        "",
    ]
    ok = 16 <= palette <= 24 and alpha == [0, 255] and 100 * changed >= 40 * visible
    labels = ["Idle", "Prägehammerschlag", "Münzwurf", "Getroffen", "Besiegt"]
    for row, label in enumerate(labels):
        cells = frames(new, row)
        boxes = [cell.getbbox() for cell in cells]
        used = [bool(box) for box in boxes]
        ok &= used == [bool(cell.getbbox()) for cell in frames(old, row)]
        ok &= len({cell.tobytes() for cell in cells if cell.getbbox()}) == sum(used)
        heights = [box[3] - box[1] for box in boxes if box]
        soles = [box[3] - 1 for box in boxes if box]
        if row == 0:
            ok &= all(height in (42, 43) for height in heights)
        ok &= all(y == 46 for y in soles)
        report.append(f"{label}: {sum(used)} Frames, Höhen {heights} px, Unterkante {soles}")
    report.extend(["", "Ergebnis: " + ("OK" if ok else "NACHBESSERN")])
    Path(__file__).with_name("diff.txt").write_text("\n".join(report) + "\n", encoding="utf-8")
    if not ok:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
