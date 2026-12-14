"""Prüft die Vorrats-Icons gegen den abgelehnten Stand. Aufruf: python diff.py"""
from functools import cache
from io import BytesIO
from zipfile import ZipFile
from pathlib import Path
import subprocess

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
ITEMS = Path("public/sprites/items")
BASE = "a1528364960d5ef7e847c2e4f5eb8357691aadad"


@cache
def originals():
    paths = sorted(p.relative_to(ROOT).as_posix() for folder in (ITEMS, ITEMS / "32")
                   for p in (ROOT / folder).glob("vs_*.png"))
    archive = subprocess.check_output(["git", "archive", "--format=zip", BASE, "--", *paths], cwd=ROOT)
    with ZipFile(BytesIO(archive)) as files:
        return {path: files.read(path) for path in paths}


def original(path):
    return Image.open(BytesIO(originals()[path.as_posix()])).convert("RGBA")


def compare(path, size):
    old = original(path)
    new = Image.open(ROOT / path).convert("RGBA")
    if old.size != (size, size) or new.size != old.size:
        raise ValueError(f"{path}: falsches Raster")
    pixels = list(new.get_flattened_data() if hasattr(new, "get_flattened_data") else new.getdata())
    pairs = list(zip(old.get_flattened_data() if hasattr(old, "get_flattened_data") else old.getdata(), pixels))
    common = [(a, b) for a, b in pairs if a[3] == b[3] == 255]
    visible = [(a, b) for a, b in pairs if 255 in (a[3], b[3])]
    changed = sum(a != b for a, b in common)
    union_changed = sum(a != b for a, b in visible)
    if not common or changed * 100 < 40 * len(common):
        raise ValueError(f"{path}: weniger als 40 % Farbänderung auf gemeinsam deckender Fläche")
    colors = {p[:3] for p in pixels if p[3] == 255}
    if {p[3] for p in pixels} != {0, 255} or not 8 <= len(colors) <= 14:
        raise ValueError(f"{path}: Alpha oder Farbzahl ({len(colors)})")
    left, top, right, bottom = new.getbbox()
    w, h = right - left, bottom - top
    if size == 16 and not 12 <= max(w, h) <= 15:
        raise ValueError(f"{path}: Motivgröße {w}×{h}")
    if size == 32:
        small = Image.open(ROOT / ITEMS / path.name).convert("RGBA")
        if new.tobytes() == small.resize(new.size, Image.Resampling.NEAREST).tobytes():
            raise ValueError(f"{path}: identische 2×-Skalierung")
    return (f"{path.name:<29} {changed:>3}/{len(common):<3} {changed / len(common):>7.1%}"
            f"    {union_changed:>3}/{len(visible):<3} {union_changed / len(visible):>7.1%}"
            f"    {len(colors):>2}    {w:>2}×{h}")


def main():
    report = [f"Vergleich mit Git-Stand {BASE}", "",
              "Schnitt: Farbänderungen unter den in beiden Fassungen deckenden Pixeln.",
              "Union: Änderungen unter den in mindestens einer Fassung deckenden Pixeln.",
              "Farben ohne Transparenz. Motivgröße einschließlich Umriss."]
    for directory, size in [(ITEMS, 16), (ITEMS / "32", 32)]:
        names = subprocess.check_output(["git", "ls-tree", "--name-only", f"{BASE}:{directory.as_posix()}"],
                                        cwd=ROOT, text=True).splitlines()
        expected = sorted(n for n in names if n.startswith("vs_") and n.endswith(".png"))
        if len(expected) != 41 or expected != sorted(p.name for p in (ROOT / directory).glob("vs_*.png")):
            raise ValueError(f"{directory}: Dateiliste weicht von den 41 Originalen ab")
        report.extend(["", f"{size}×{size}", "Datei                          Schnitt      Anteil      Union      Anteil   Farben   Motiv"])
        report.extend(compare(directory / name, size) for name in expected)
    Path(__file__).with_name("diff.txt").write_bytes(("\n".join(report) + "\n").encode("utf-8"))


if __name__ == "__main__":
    main()
