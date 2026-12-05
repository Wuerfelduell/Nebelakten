"""Varrowmouth-Kampfblätter, im Code gezeichnet (Palette und Raster der Codex-DA-Blätter).

1. Zweite Phase der vier Bosse: enemy_<boss>__p2.png. Gleiches Raster wie das Grundblatt (6 Spalten; Reihen idle, attack1,
   attack2, special, hurt, defeated) plus eine siebte Reihe `phase2` mit dem Übergang (Grundgestalt -> zweite Phase).
   - Wrackmutter: hat die Seite losgelassen und schwebt über dem Schlick, ertrunkene Farben, Namen glimmen im Rumpf,
     Netze greifen nach links (zum Spieler).
   - Leuchtfeuerwächter: Linse gesprungen, Licht wütend rot, im Glas sitzt der Mensch im Laufrad, Funken.
   - Pegelherrin: sinkt ein (Unterleib gestaucht, Wasser bis zu den Knien), Namen auf der Haut leuchten und steigen auf.
   - Lebendes Register: grelleres Türkis, Namenszeilen strömen nach links (es trägt dich ein).

Aufruf: python3 tools/art/vm_kampf/kampf.py [ausgabeordner]   (Standard: public/sprites/battle)
Schreibt außerdem public/sprites/manifest-vm-kampf.json (Animationen der __p2-Blätter).
"""
import json
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
SRC = os.path.join(ROOT, 'public', 'sprites', 'battle')
COLS = 6


def hx(h):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


OUT = hx('1a1c2c')
TEAL = [hx('29545a'), hx('418f91'), hx('6fe0d0')]


def hsh(x, y, k=0):
    v = (x * 73856093) ^ (y * 19349663) ^ (k * 83492791)
    return ((v * 2654435761) & 0xffffffff) / 0xffffffff


class F:
    """Ein Frame als eigenes RGBA-Array (binäres Alpha)."""

    def __init__(self, a):
        self.a = a.copy()
        self.h, self.w = a.shape[:2]

    @property
    def mask(self):
        return self.a[:, :, 3] > 0

    def bbox(self):
        ys, xs = np.nonzero(self.mask)
        if not len(xs):
            return None
        return xs.min(), ys.min(), xs.max(), ys.max()

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h and self.a[y, x, 3]:
            return tuple(int(v) for v in self.a[y, x, :3])
        return None

    def set(self, x, y, c, only_empty=False, only_body=False):
        if not (0 <= x < self.w and 0 <= y < self.h):
            return
        filled = self.a[y, x, 3] > 0
        if only_empty and filled:
            return
        if only_body and (not filled or self.get(x, y) == OUT):
            return
        self.a[y, x] = (*c, 255)

    def remap(self, m):
        if not m:
            return
        src = self.a[:, :, :3].copy()
        for k, v in m.items():
            sel = (src[:, :, 0] == k[0]) & (src[:, :, 1] == k[1]) & (src[:, :, 2] == k[2]) & self.mask
            self.a[sel, :3] = v

    def shift(self, dx, dy):
        b = np.zeros_like(self.a)
        h, w = self.h, self.w
        ys0, ys1 = max(0, dy), min(h, h + dy)
        xs0, xs1 = max(0, dx), min(w, w + dx)
        b[ys0:ys1, xs0:xs1] = self.a[ys0 - dy:ys1 - dy, xs0 - dx:xs1 - dx]
        self.a = b

    def outline_new(self, before):
        """Umriss um Pixel, die neu dazugekommen sind (auf vorher leeren Stellen)."""
        new = self.mask & ~before
        add = []
        for y, x in zip(*np.nonzero(new)):
            for ax, ay in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + ax, y + ay
                if 0 <= nx < self.w and 0 <= ny < self.h and not self.a[ny, nx, 3]:
                    add.append((nx, ny))
        for x, y in add:
            self.a[y, x] = (*OUT, 255)


def load(name):
    return np.array(Image.open(os.path.join(SRC, name + '.png')).convert('RGBA'))


def split(arr, fw, fh):
    rows = arr.shape[0] // fh
    return [[F(arr[r * fh:(r + 1) * fh, c * fw:(c + 1) * fw]) for c in range(COLS)] for r in range(rows)]


def join(grid, fw, fh):
    out = np.zeros((len(grid) * fh, COLS * fw, 4), dtype=np.uint8)
    for r, row in enumerate(grid):
        for c, f in enumerate(row):
            out[r * fh:(r + 1) * fh, c * fw:(c + 1) * fw] = f.a
    return out


def line(f, x0, y0, x1, y1, col, **kw):
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    for i in range(n + 1):
        f.set(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), col, **kw)


# ----------------------------------------------------------------------------------------------------------------------
# Zweite Phase der Bosse

def p2_wrackmutter(f, r, c):
    """Ertrunken und schwebend: Farben ins Grüngraue, hebt sich (in der Todesreihe sinkt sie zurück), Namen glimmen, Netze greifen."""
    f.remap({hx('938365'): hx('7d927e'), hx('b4a079'): hx('abb3ae'), hx('c1ac84'): hx('d4d0bc'), hx('635744'): hx('526953'), hx('443d34'): hx('35424a')})
    bb0 = f.bbox()
    lift = [4, 5, 6, 5, 4, 3][c]
    if r == 5:
        lift = [5, 4, 3, 2, 1, 0][c]
    f.shift(0, -lift)
    bb = f.bbox()
    if not bb:
        return
    x0, y0, x1, y1 = bb
    # Namen im Rumpf: kurze Striche, die abwechselnd aufglimmen
    for gy in range(y0 + 6, y1 - 2, 5):
        for gx in range(x0 + 4, x1 - 4, 7):
            if hsh(gx, gy, 7) < 0.3 and f.get(gx, gy) not in (None, OUT) and f.get(gx + 2, gy) not in (None, OUT):
                glow = TEAL[2] if (gx + gy + c) % 3 else TEAL[1]
                for k in range(3):
                    f.set(gx + k, gy, glow if k < 2 else TEAL[0], only_body=True)
    # Schatten auf dem Schlick, wo sie vorher stand (nur in den Reihen, in denen sie schwebt)
    if bb0 and lift >= 2:
        sx0, sx1, sy = bb0[0] + (bb0[2] - bb0[0]) // 5, bb0[2] - (bb0[2] - bb0[0]) // 5, bb0[3]
        for x in range(sx0, sx1):
            for dy in (0, 1):
                if (x + dy) % 2 == 0:
                    f.set(x, sy - dy, hx('252d38'), only_empty=True)
    # Netze greifen nach links
    if r != 5:
        before = f.mask
        reach = [10, 13, 16, 13, 10, 8][c] + (8 if r in (1, 3) and 2 <= c <= 3 else 0)
        for k, fy in enumerate((0.45, 0.62, 0.78)):
            sy = int(y0 + (y1 - y0) * fy)
            sx = next((x for x in range(x0, x1) if f.get(x, sy) not in (None, OUT)), None)
            if sx is None:
                continue
            ex = max(1, sx - reach - k * 3)
            for x in range(ex, sx):
                t = (sx - x) / max(1, sx - ex)
                y = sy + round(4 * t * (1 - t) * 4) + (1 if (x + c) % 4 == 0 else 0)
                f.set(x, y, hx('938365') if (x % 4) else hx('c1ac84'), only_empty=True)
            f.set(ex - 1, sy + 1, hx('abb3ae'), only_empty=True)
        f.outline_new(before)


def _lens(f):
    """Mittelpunkt und Halbmesser der leuchtenden Linse (helle Gelbtöne)."""
    a = f.a
    sel = f.mask & (a[:, :, 0] == 0xe8) & (a[:, :, 1] == 0xb8) & (a[:, :, 2] == 0x60)  # Flammenkern
    ys, xs = np.nonzero(sel)
    if len(xs) < 3:
        return None
    # nur der dichteste Haufen zählt (die Lichtkegel der Spezialreihe liegen links daneben)
    cx, cy = int(np.median(xs)), int(np.median(ys))
    near = (np.abs(xs - cx) < 14) & (np.abs(ys - cy) < 14)
    cx, cy = int(xs[near].mean()), int(ys[near].mean())
    return cx, cy, max(4, int((near.sum() / 3.14) ** 0.5))


MENSCH = ['...ooooo...', '..occcccо..'.replace('о', 'o'), '..ooooooo..', '...offfo...', '...offfo...', '..obbbbbo..', '.obbbbbbbo.', '.obobbbobo.', '.obobbbobo.',
          '..obbbbbo..', '..obo.obo..', '..oo...oo..']
LENS_IDLE = {}


def p2_leuchtfeuer(f, r, c):
    """Glas gesprungen, Licht wütend, der Mensch im Rad sichtbar, Funken steigen auf."""
    # Die Flamme flackert, die Linse nicht: Mitte aus der Ruhe-Reihe, mitgeführt mit der Figur (Mitte der Umrisskiste)
    bb = f.bbox()
    lens = LENS_IDLE.get('mitte')
    if lens and bb:
        ix, iy = LENS_IDLE['kiste']
        lens = (lens[0] + (bb[0] + bb[2]) // 2 - ix, lens[1] + bb[1] - iy, 0)
    f.remap({hx('e8b860'): hx('e8703a'), hx('e7dfc5'): hx('f6c08a')})
    if lens and (r != 5 or c < 2):
        cx, cy, _ = lens
        rad = 12
        bob = 1 if c % 2 else 0
        # Sprünge im Glas, strahlenförmig vom Rand der Figur bis zum Linsenrand
        for k, ang in enumerate((-0.9, 0.5, 2.3, 3.6)):
            px, py = cx + np.cos(ang) * 6, cy + np.sin(ang) * 7
            for s in range(rad - 6):
                px += np.cos(ang) + (0.7 if hsh(k, s, 3) > 0.5 else -0.7) * (s % 2)
                py += np.sin(ang)
                f.set(round(px), round(py), hx('f4eedc'), only_body=True)
        # wütendes Licht hinter dem Glas: Glut um die Mitte, außen gerastert
        for y in range(cy - 9, cy + 10):
            for x in range(cx - 9, cx + 10):
                d = ((x - cx) ** 2 + ((y - cy) * 0.9) ** 2) ** 0.5
                if f.get(x, y) in (None, OUT) or f.get(x, y) == hx('f4eedc'):
                    continue
                if d < 5.5 or (d < 8.5 and (x + y + c) % 2 == 0):
                    f.set(x, y, hx('f6c08a') if d < 3 else hx('e8703a') if d < 6 else hx('c04a30'))
        # der Mensch im Laufrad, mitten in der Linse, vor dem roten Licht
        for dy, row in enumerate(MENSCH):
            for dx, ch in enumerate(row):
                col = {'o': OUT, 'c': hx('35424a'), 'f': hx('938365'), 'b': hx('49535b')}.get(ch)
                if col:
                    f.set(cx - 5 + dx, cy - 6 + dy + bob, col, only_body=True)
    # Funken über dem Wächter
    bb = f.bbox()
    if bb and r != 5:
        x0, y0, x1, _ = bb
        for k in range(4):
            sx = x0 + int((x1 - x0) * (0.25 + 0.17 * k))
            sy = y0 - 1 - ((c * 3 + k * 5) % 9)
            f.set(sx, sy, hx('e8703a') if (c + k) % 2 else hx('f6c08a'), only_empty=True)


def p2_pegelherrin(f, r, c):
    """Sinkt ein: Unterleib gestaucht, Wasser bis zu den Knien, Namen auf der Haut glimmen und steigen auf."""
    bb = f.bbox()
    if not bb:
        return
    x0, y0, x1, y1 = bb
    # Unterleib stauchen (ab 55 % der Höhe auf 55 %), Füße bleiben unten: sie sinkt auf die Knie
    f.remap({hx('626b70'): hx('4f6a6e'), hx('859091'): hx('6f8e8e'), hx('49535b'): hx('3a5054')})
    cut = y0 + int((y1 - y0) * 0.55)
    low = f.a[cut:y1 + 1].copy()
    nh = max(1, int(round(len(low) * 0.55)))
    idx = (np.arange(nh) * len(low) / nh).astype(int)
    body = np.zeros_like(f.a)
    shift = len(low) - nh
    body[shift:cut + shift] = f.a[:cut]
    body[cut + shift:y1 + 1] = low[idx]
    f.a = body
    bb = f.bbox()
    x0, y0, x1, y1 = bb
    # Wasser um die Knie
    for x in range(x0 - 4, x1 + 5):
        top = y1 - 5 + (1 if (x + c) % 6 < 3 else 0)
        for y in range(top, y1 + 2):
            col = TEAL[0] if y > top else (TEAL[1] if (x + c) % 5 else TEAL[2])
            if y == y1 + 1:
                col = hx('252d38')
            f.set(x, y, col, only_empty=y > top)
    # Namen auf Haut und Kleid
    for gy in range(y0 + 4, y1 - 4, 4):
        for gx in range(x0 + 2, x1 - 1, 3):
            if hsh(gx, gy, 11) < 0.38 and f.get(gx, gy) not in (None, OUT) and f.get(gx + 1, gy) not in (None, OUT):
                col = TEAL[2] if (gx + gy + c) % 2 else hx('92a6b2')
                f.set(gx, gy, col, only_body=True)
                f.set(gx + 1, gy, col, only_body=True)
    # aufsteigende Namen über dem Kopf
    if r != 5:
        for k in range(4):
            sx = x0 + int((x1 - x0) * (0.1 + 0.27 * k))
            sy = y0 + 2 - ((c * 2 + k * 4) % 12)
            for d in range(2 + k % 2):
                f.set(sx + d, sy, TEAL[2] if d % 2 == 0 else TEAL[1], only_empty=True)


def p2_register(f, r, c):
    """Greller, Zeilen voller Namen strömen nach links zum Spieler."""
    f.remap({hx('418f91'): hx('6fe0d0'), hx('6fe0d0'): hx('d8fff6'), hx('29545a'): hx('418f91')})
    bb = f.bbox()
    if not bb or r == 5 and c >= 4:
        return
    x0, y0, x1, y1 = bb
    for k, fy in enumerate((0.25, 0.42, 0.58, 0.74)):
        y = int(y0 + (y1 - y0) * fy)
        start = next((x for x in range(x0, x1) if f.get(x, y) not in (None, OUT)), x0)
        for x in range(1, start - 1):
            ph = (x + c * 4 + k * 3) % 7
            if ph < 3:
                f.set(x, y, TEAL[2] if ph == 0 else hx('92a6b2'), only_empty=True)
            elif ph == 4 and (x + k) % 2:
                f.set(x, y - 1, hx('abb3ae'), only_empty=True)


BOSSE = {
    'enemy_wrackmutter': (128, 96, p2_wrackmutter, TEAL[2]),
    'enemy_leuchtfeuerwaechter': (96, 96, p2_leuchtfeuer, hx('e8703a')),
    'enemy_pegelherrin': (128, 96, p2_pegelherrin, TEAL[2]),
    'enemy_pegelherrin_register': (128, 128, p2_register, hx('d8fff6')),
}


def burst(f, cx, cy, rad, col):
    for i in range(28):
        ang = i / 28 * 6.2832
        x, y = round(cx + np.cos(ang) * rad), round(cy + np.sin(ang) * rad * 0.8)
        if hsh(i, rad, 5) < 0.7:
            f.set(x, y, col, only_empty=True)
            f.set(x, y + 1, OUT, only_empty=True)


def uebergang(base_idle, p2_idle, col):
    """Reihe phase2: Grundgestalt zuckt, gelöst in Pixeln zur zweiten Phase, Ring aus Licht/Namen."""
    row = []
    for c in range(COLS):
        t = [0, 0.15, 0.4, 0.7, 1, 1][c]
        a, b = base_idle[c % len(base_idle)].a, p2_idle[c % len(p2_idle)].a
        f = F(a)
        h, w = a.shape[:2]
        yy, xx = np.mgrid[0:h, 0:w]
        thr = ((xx * 73856093) ^ (yy * 19349663)) * 2654435761 & 0xffff
        pick = thr / 0xffff < t
        f.a = np.where(pick[:, :, None], b, a)
        if c == 1:
            f.shift(2, 0)
        if c == 2:
            f.shift(-2, 0)
        bb = f.bbox()
        if bb and 1 <= c <= 4:
            cx, cy = (bb[0] + bb[2]) // 2, (bb[1] + bb[3]) // 2
            burst(f, cx, cy, [0, 10, 18, 26, 34, 0][c], col)
        row.append(f)
    return row


def bosse(outdir, manifest):
    idle = split(load('enemy_leuchtfeuerwaechter'), 96, 96)[0]
    ls = [_lens(f) for f in idle]
    LENS_IDLE['mitte'] = (round(np.mean([l[0] for l in ls])), round(np.mean([l[1] for l in ls])))
    bbs = [f.bbox() for f in idle]
    LENS_IDLE['kiste'] = (round(np.mean([(b[0] + b[2]) / 2 for b in bbs])), round(np.mean([b[1] for b in bbs])))
    for sheet, (fw, fh, fn, col) in BOSSE.items():
        grid = split(load(sheet), fw, fh)[:6]
        base_idle = [F(f.a) for f in grid[0]]
        for r, row in enumerate(grid):
            for c, f in enumerate(row):
                fn(f, r, c)
        grid.append(uebergang(base_idle, grid[0], col))
        Image.fromarray(join(grid, fw, fh)).save(os.path.join(outdir, sheet + '__p2.png'), optimize=True)
        names = ['idle', 'attack1', 'attack2', 'special', 'hurt', 'defeated', 'phase2']
        manifest.append({'id': sheet + '__p2', 'file': f'battle/{sheet}__p2.png', 'frame_width': fw, 'frame_height': fh,
                         'animations': {n: {'frames': list(range(i * COLS, i * COLS + COLS)), 'frameRate': 6 if n == 'idle' else 8, 'repeat': -1 if n == 'idle' else 0}
                                        for i, n in enumerate(names)}})


if __name__ == '__main__':
    outdir = sys.argv[1] if len(sys.argv) > 1 else SRC
    manifest = []
    bosse(outdir, manifest)
    with open(os.path.join(ROOT, 'public', 'sprites', 'manifest-vm-kampf.json'), 'w') as fh:
        json.dump({'pack': 'vm-kampf', 'note': 'tools/art/vm_kampf/kampf.py', 'assets': manifest}, fh, ensure_ascii=False, indent=1)
    print('ok', len(manifest), 'Boss-Phasen')
