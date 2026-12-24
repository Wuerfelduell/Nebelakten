"""Entfernt den 1-px-Rahmen um die natürlichen Bodenzellen der Varrowmouth-Kachelblätter.

Die CV-Blätter (vm_<thema>_<ebbe|flut>.png) haben um jede Boden-, Schlick- und Uferzelle einen einfarbigen Rand.
Auf der Karte ergab das ein durchgehendes Gitter über Schlick und Leuchtbank (Seb 23.12.2026: „alle harten Kanten glätten“).
Gepflasterte/gezimmerte Böden (Zellen 0–7 außer Schlick und Leuchtbank) behalten ihre Fugen.

Jedes Randpixel in Rahmenfarbe bekommt ein Pixel aus der ersten oder zweiten Reihe dahinter (fest gestreut), so bleibt die
Körnung der Zelle erhalten und die Zellen laufen ineinander.
  python3 tools/kulisse/vm_rahmen_weg.py public/sprites/tilesets
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image

THEMEN = ['hafen', 'stege', 'schlick', 'oberstrasse', 'wrack', 'leuchtbank', 'innen']
NATUR_BODEN = {'schlick', 'leuchtbank'}


def streu(a, b, c):
    return ((a * 73856093) ^ (b * 19349663) ^ (c * 83492791)) & 0xffff


def rahmenfarben(ebbe, zellen):
    """Je Zelle die Rahmenfarbe aus dem Ebbe-Blatt: einfarbiger Rand der Zelle selbst, sonst (Uferzellen) die der Schlickzelle 8."""
    out = {}
    for i in zellen:
        y0, x0 = (i // 16) * 16, (i % 16) * 16
        z = ebbe[y0:y0 + 16, x0:x0 + 16, :3]
        rand = np.concatenate([z[0], z[-1], z[:, 0], z[:, -1]])
        out[i] = rand[0] if rand.std(0).sum() < 6 else ebbe[0, 8 * 16, :3]
    return out


def rahmen_weg(bild, zellen, farben):
    aus = bild.copy()
    for i in zellen:
        rahmen = farben[i]
        y0, x0 = (i // 16) * 16, (i % 16) * 16
        z = bild[y0:y0 + 16, x0:x0 + 16]
        neu = aus[y0:y0 + 16, x0:x0 + 16]
        for y in range(16):
            for x in range(16):
                if not (x in (0, 15) or y in (0, 15)):
                    continue
                if np.abs(z[y, x, :3] - rahmen).sum() > 6:
                    continue
                h = streu(i, x, y)
                tiefe = 1 + (h & 1)
                quer = ((h >> 1) % 3) - 1
                ny = y + tiefe if y == 0 else y - tiefe if y == 15 else min(14, max(1, y + quer))
                nx = x + tiefe if x == 0 else x - tiefe if x == 15 else min(14, max(1, x + quer))
                neu[y, x] = z[ny, nx]
    return aus


def main(ordner):
    for thema in THEMEN:
        # Rahmenfarben immer aus dem Ebbe-Blatt (bei Flut stehen Schlickzellen unter Wasser)
        zellen = list(range(8, 32)) + (list(range(8)) if thema in NATUR_BODEN else [])
        farben = rahmenfarben(np.array(Image.open(Path(ordner) / f'vm_{thema}_ebbe.png').convert('RGB')).astype(int), zellen)
        for gezeit in ('ebbe', 'flut'):
            pfad = Path(ordner) / f'vm_{thema}_{gezeit}.png'
            bild = np.array(Image.open(pfad).convert('RGBA')).astype(int)
            Image.fromarray(rahmen_weg(bild, zellen, farben).astype(np.uint8)).save(pfad)


if __name__ == '__main__':
    main(sys.argv[1])
