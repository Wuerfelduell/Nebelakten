"""Mantelwehen im Hauptmenü (Kanal-Titelbild 07_06_title, 480x270).

Schneidet den Bereich um den Mantelzipfel des Ermittlers aus und biegt den Zipfel je Phase ein, zwei Pixel
(Gewicht wächst zur Spitze hin). Ausgabe: Streifen mit N Bildern nebeneinander, Bild 0 = Original.
Aufruf: python3 tools/art/titel_mantel.py
"""
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'public/sprites/ui/07_06_title.png')
OUT = os.path.join(ROOT, 'public/sprites/ui/07_06_title_mantel.png')

BOX = (232, 208, 248, 230)  # x0, y0, x1, y1 (muss zu CANAL_TITLE_LAYERS passen)
BG, COAT_IDX = 13, (22, 17, 24, 0)
HEM_X = 244  # ab hier links nur noch Zipfel

im = Image.open(SRC)
idx = np.asarray(im)
x0, y0, x1, y1 = BOX
pad = 4
reg = idx[y0 - pad:y1 + pad, x0 - pad:x1 + pad].copy()
H, W = reg.shape
yy, xx = np.mgrid[0:H, 0:W]
gx = xx + x0 - pad
gy = yy + y0 - pad
coat = np.isin(reg, COAT_IDX)
tail = coat & (gx < HEM_X) & (gy >= 212) & (gy <= 225)
plate = reg.copy()
plate[tail] = BG
wt = np.clip((HEM_X - gx) / 8.0, 0, 1) ** 1.2


def pose(a, b):
    """a: Spitze hoch (neg) / runter (pos) in px, b: Spitze weiter nach links (pos) in px."""
    out = plate.copy()
    ys, xs = np.nonzero((gx < HEM_X + 1))
    dy = np.round(a * wt[ys, xs]).astype(int)
    dx = np.round(b * wt[ys, xs]).astype(int)
    sy, sx = ys - dy, xs + dx
    ok = (sy >= 0) & (sy < H) & (sx >= 0) & (sx < W)
    ys, xs, sy, sx = ys[ok], xs[ok], sy[ok], sx[ok]
    hit = tail[sy, sx]
    out[ys[hit], xs[hit]] = reg[sy[hit], sx[hit]]
    return out[pad:-pad, pad:-pad]


# Ablauf (je 0,2 s): ruhig, kleine Böe, ruhig, große Böe, Nachschwingen
SEQ = [(0, 0), (0, 0), (0, 0), (-1, 0), (-1, 0), (0, 0), (0, 0), (0, 0),
       (-1, 0), (-1, 1), (-2, 1), (-2, 1), (-1, 1), (-1, 0), (0, 0), (1, 0),
       (0, 0), (0, 0), (0, 0), (-1, 0), (0, 0), (0, 0), (1, 0), (0, 0)]

frames = [pose(*p) for p in SEQ]
strip = np.concatenate(frames, axis=1).astype(np.uint8)
o = Image.fromarray(strip, 'P')
o.putpalette(im.getpalette())
o.save(OUT, optimize=True)
assert (frames[0] == idx[y0:y1, x0:x1]).all(), 'Bild 0 muss dem Original gleichen'
print(OUT, o.size, len(SEQ), 'Bilder')
