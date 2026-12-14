"""Pixelabnahme für die zehn Schwellenengel. Benötigt Pillow und Git.

Vor dem Commit: python docs/art/vergleich_IO/diff.py
Nach dem Commit: python docs/art/vergleich_IO/diff.py --base origin/main
"""
import argparse
from io import BytesIO
from pathlib import Path
import subprocess

from PIL import Image, ImageChops


ROOT = Path(__file__).resolve().parents[3]
PFADE = "laterne faden maske echo kessel eisen schluessel sq_waage sq_moor sq_uhr".split()


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)


def messen(alt, neu):
    if alt.size != neu.size:
        raise ValueError(f"Formatänderung {alt.size} -> {neu.size}")
    vorher, nachher = (bild.getchannel("A").point(lambda a: 255 if a else 0)
                       for bild in (alt, neu))
    maske = ImageChops.lighter(vorher, nachher)
    kanaele = ImageChops.difference(alt, neu).split()
    delta = kanaele[0]
    for kanal in kanaele[1:]:
        delta = ImageChops.lighter(delta, kanal)
    geaendert = ImageChops.darker(maske, delta).point(lambda v: 255 if v else 0)
    return geaendert.histogram()[255], maske.histogram()[255]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="HEAD")
    basis = git("rev-parse", parser.parse_args().base).decode().strip()
    zeilen = [f"Basis {basis}",
              "Bezugsfläche: alle Pixel, die vorher oder nachher sichtbar sind.",
              "Gezählt wird jede Änderung an RGBA innerhalb dieser Fläche.", "",
              "Datei | geändert | Bezugsfläche | Anteil"]
    bestanden = True
    for pfad in PFADE:
        for datei in (f"public/sprites/battle/hg_battle_{pfad}__s1.png",
                      f"public/sprites/ui/bestiary/gr_hg_battle_{pfad}__s1.png",
                      f"public/sprites/ui/FD_boss_s1b_{pfad}.png"):
            alt = Image.open(BytesIO(git("show", f"{basis}:{datei}"))).convert("RGBA")
            neu = Image.open(ROOT / datei).convert("RGBA")
            anzahl, flaeche = messen(alt, neu)
            zeilen.append(f"{datei} | {anzahl} | {flaeche} | {100*anzahl/flaeche:.2f} %")
            bestanden &= 5 * anzahl >= 2 * flaeche
    bericht = "\n".join(zeilen) + "\n"
    Path(__file__).with_name("diff.txt").write_text(bericht, encoding="utf-8")
    print(bericht)
    return 0 if bestanden else 1


if __name__ == "__main__":
    raise SystemExit(main())
