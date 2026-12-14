"""Vergleicht die 15 Kampfblätter mit Git. Vor dem Commit: python diff.py
Nach dem Commit: python diff.py --base <Basis-Commit aus diff.txt>
Benötigt Python und Pillow. Ausgabe erfolgt auf stdout.
"""
import argparse
import io
import subprocess
from pathlib import Path

from PIL import Image

NAMES = """enemy_wxk_linsendieb
enemy_wxs_laternendieb
enemy_wxs_kanalschmuggler
enemy_wxk_moorhehler
enemy_wxk_moorhehler__rivale_jagd_6
enemy_wxk_gleispluenderer
enemy_wxs_nachtkraemer
enemy_wx_pfandleiherin
enemy_wxk_salzfaelscher
enemy_rost_schlaeger__rost_streife
enemy_falschgeldpraeger__falschgeldpraeger_elite
enemy_falschgeldpraeger__kopfgeld_falschgeldpraeger
enemy_k3k_staubschmuggler__k3k_staubschmuggler_elite
enemy_bn_schaffner_ohne_zug__sg_glutschaffner
enemy_felix""".splitlines()
ROOT = Path(__file__).resolve().parents[3]
BATTLE = Path("public/sprites/battle")


def original(revision, name):
    path = (BATTLE / (name + ".png")).as_posix()
    data = subprocess.check_output(["git", "show", f"{revision}:{path}"], cwd=ROOT)
    return Image.open(io.BytesIO(data)).convert("RGBA")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base", default="HEAD")
    args = parser.parse_args()
    base = subprocess.check_output(["git", "rev-parse", args.base], cwd=ROOT, text=True).strip()
    print(f"Basis für git show <Basis>:<Pfad> = {base}")
    print("Vereinigung = geänderte RGBA-Pixel / alle in ALT oder NEU deckenden Pixel.")
    print("Altfläche = geänderte Pixel / alte deckende Pixel, nur auf der alten Silhouette.")
    print("Überlappung = geänderte RGB-Pixel / in beiden Blättern deckende Pixel.")
    print("Datei | Vereinigung (geändert/gesamt) | Altfläche | Überlappung | Idle 0 ALT -> NEU")
    passed = True
    for name in NAMES:
        old = original(base, name)
        new = Image.open(ROOT / BATTLE / (name + ".png")).convert("RGBA")
        assert old.size == new.size
        changed = union = old_changed = old_area = overlap = recolored = 0
        for a, b in zip(old.getdata(), new.getdata()):
            if a[3] == 255 or b[3] == 255:
                union += 1
                changed += a != b
            if a[3] == 255:
                old_area += 1
                old_changed += a != b
                if b[3] == 255:
                    overlap += 1
                    recolored += a != b
        heights = []
        for image in (old, new):
            bounds = image.crop((0, 0, 48, 48)).getchannel("A").getbbox()
            heights.append(bounds[3] - bounds[1])
        print(f"{name}.png | {changed/union:.1%} ({changed}/{union}) | "
              f"{old_changed/old_area:.1%} | {recolored/overlap:.1%} | {heights[0]} -> {heights[1]} px")
        passed &= min(changed/union, old_changed/old_area, recolored/overlap) >= 0.4
    return 0 if passed else 1


if __name__ == "__main__":
    raise SystemExit(main())
