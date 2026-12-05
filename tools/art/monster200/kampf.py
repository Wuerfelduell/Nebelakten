"""Kampfblätter aus dem Codex-Monsterpack 200 (docs/art/codex-eingang/monsterpack-200).

Das Paket liefert je Monster ein einzelnes Standbild (64x64 normal, 96x96 Elite). Dieses Skript baut daraus ein
Kampfblatt im üblichen Raster (6 Spalten; Reihen idle, attack, special, hurt, defeated), nur mit ganzen Pixeln:
- idle: Oberkörper hebt sich um 1 px (Atmen), Füße bleiben stehen
- attack: holt aus und stößt nach links (zum Spieler)
- special: Saum in Pfadfarbe pulsiert, Körper hellt auf
- hurt: weicht nach rechts, zwei weiße Blitzbilder
- defeated: sinkt ein und zerfällt im Bayer-Raster

Aufruf aus dem Repo-Wurzelordner:  python3 tools/art/monster200/kampf.py
Schreibt public/sprites/battle/enemy_m200_<name>.png und public/sprites/manifest-monster200.json.
Die Zuordnung Begegnung -> Blatt steht in src/data/monster200.js (HERD_MONSTER); dieses Skript liest sie dort aus.
"""
import json
import os
import re

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
PACK = os.path.join(ROOT, 'docs', 'art', 'codex-eingang', 'monsterpack-200', 'public', 'sprites', 'monsters', 'monster200')
OUT = os.path.join(ROOT, 'public', 'sprites', 'battle')
COLS = 6
PFAD_FARBE = {'laterne': (232, 165, 74), 'faden': (156, 110, 170), 'maske': (214, 100, 84), 'echo': (111, 224, 208), 'kessel': (140, 180, 70),
              'eisen': (150, 162, 180), 'schluessel': (213, 173, 104), 'sq_waage': (230, 210, 120), 'sq_moor': (120, 150, 90), 'sq_uhr': (170, 190, 210)}
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16.0


def zuordnung():
    """Liest HERD_MONSTER aus src/data/monster200.js: [(begegnung, datei, pfad)]."""
    src = open(os.path.join(ROOT, 'src', 'data', 'monster200.js'), encoding='utf8').read()
    return re.findall(r"(o3_(\w+?)_herd\d): '(m200_\w+)'", src)


def finde(name):
    for d in sorted(os.listdir(PACK)):
        p = os.path.join(PACK, d, f'{name}.png')
        if os.path.isfile(p):
            return p
    raise FileNotFoundError(name)


def zuschnitt(path):
    a = np.array(Image.open(path).convert('RGBA'))
    global LEINWAND
    LEINWAND = a.shape[1], a.shape[0]
    a[:, :, 3] = np.where(a[:, :, 3] >= 128, 255, 0)  # binäres Alpha wie im Spiel
    ys, xs = np.nonzero(a[:, :, 3])
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def setze(cell, spr, dx=0, dy=0):
    fh, fw = cell.shape[:2]
    h, w = spr.shape[:2]
    x0 = (fw - w) // 2 + dx
    y0 = fh - 2 - h + dy
    for y in range(h):
        ty = y0 + y
        if not 0 <= ty < fh:
            continue
        for x in range(w):
            tx = x0 + x
            if 0 <= tx < fw and spr[y, x, 3]:
                cell[ty, tx] = spr[y, x]
    return cell


def atmen(spr, hub):
    """Oberer Teil (über 60 % der Höhe) rückt um `hub` px nach oben; die Fugenzeile wird gedoppelt."""
    if not hub:
        return spr
    h = spr.shape[0]
    cut = int(h * 0.6)
    out = np.zeros((h + hub, spr.shape[1], 4), np.uint8)
    out[:cut] = spr[:cut]
    for k in range(hub):
        out[cut + k] = spr[cut]
    out[cut + hub:] = spr[cut:]
    return out


def mische(spr, farbe, t):
    o = spr.copy()
    m = o[:, :, 3] > 0
    o[m, :3] = (o[m, :3] * (1 - t) + np.array(farbe) * t).astype(np.uint8)
    return o


def saum(spr, farbe):
    """1-px-Außenrand in `farbe` (Bild wird dafür um 1 px je Seite größer)."""
    h, w = spr.shape[:2]
    big = np.zeros((h + 2, w + 2, 4), np.uint8)
    big[1:-1, 1:-1] = spr
    m = big[:, :, 3] > 0
    rand = np.zeros_like(m)
    rand[1:] |= m[:-1]; rand[:-1] |= m[1:]; rand[:, 1:] |= m[:, :-1]; rand[:, :-1] |= m[:, 1:]
    rand &= ~m
    big[rand] = (*farbe, 255)
    return big


def zerfall(spr, rest, dunkel):
    o = mische(spr, (40, 30, 60), dunkel)
    h, w = o.shape[:2]
    schwelle = np.tile(BAYER, (h // 4 + 1, w // 4 + 1))[:h, :w]
    o[schwelle >= rest, 3] = 0
    return o


def blatt(spr, farbe):
    fw, fh = LEINWAND[0] + 24, LEINWAND[1] + 8  # Zelle nach der Paketgröße (64 oder 96), Kampfszene kennt sie aus data/monster200.js
    reihen = []
    leer = lambda: np.zeros((fh, fw, 4), np.uint8)
    # idle
    reihen.append([setze(leer(), atmen(spr, k)) for k in (0, 0, 1, 1, 1, 0)])
    # attack: ausholen, zustoßen (nach links), zurück
    hell = mische(spr, (255, 240, 220), 0.18)
    reihen.append([setze(leer(), s, dx) for s, dx in ((spr, 0), (spr, 3), (spr, 2), (hell, -6), (spr, -4), (spr, -1))])
    # special: Saum in Pfadfarbe
    s1 = saum(mische(spr, farbe, 0.12), farbe)
    s2 = saum(mische(spr, farbe, 0.25), tuple(min(255, c + 40) for c in farbe))
    reihen.append([setze(leer(), s) for s in (spr, s1, s2, s2, s1, spr)])
    # hurt
    weiss = mische(spr, (255, 255, 255), 0.7)
    reihen.append([setze(leer(), s, dx) for s, dx in ((weiss, 2), (weiss, 4), (spr, 4), (spr, 3), (spr, 1), (spr, 0))])
    # defeated
    reihen.append([setze(leer(), zerfall(spr, r, d), 0, dy) for r, d, dy in ((1, 0, 0), (0.85, .15, 1), (0.65, .3, 2), (0.45, .45, 3), (0.22, .6, 4), (0, .7, 5))])
    out = np.zeros((fh * len(reihen), fw * COLS, 4), np.uint8)
    for r, reihe in enumerate(reihen):
        for c, cell in enumerate(reihe):
            out[r * fh:(r + 1) * fh, c * fw:(c + 1) * fw] = cell
    return Image.fromarray(out), fw, fh


def main():
    assets, fertig = [], set()
    for enc, pfad, name in zuordnung():
        key = f'enemy_{name}'
        if key in fertig:
            continue
        fertig.add(key)
        img, fw, fh = blatt(zuschnitt(finde(name)), PFAD_FARBE[pfad])
        img.save(os.path.join(OUT, f'{key}.png'), optimize=True)
        anim = lambda r, rate, rep=0: {'frames': list(range(r * COLS, r * COLS + COLS)), 'frameRate': rate, 'repeat': rep}
        assets.append({'id': key, 'file': f'battle/{key}.png', 'frame_width': fw, 'frame_height': fh, 'frameHeight': fh, 'baseline': fh - 3,
                       'source': os.path.relpath(finde(name), ROOT),
                       'animations': {'idle': anim(0, 4, -1), 'attack': anim(1, 10), 'special': anim(2, 8), 'hurt': anim(3, 10), 'defeated': anim(4, 8)}})
    with open(os.path.join(ROOT, 'public', 'sprites', 'manifest-monster200.json'), 'w', encoding='utf8') as f:
        json.dump({'pack': 'monster200', 'note': 'tools/art/monster200/kampf.py', 'assets': assets}, f, ensure_ascii=False, indent=1)
    print(len(assets), 'Blätter')


if __name__ == '__main__':
    main()
