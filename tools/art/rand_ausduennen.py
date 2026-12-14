"""Kampfblatt-Ränder entschärfen (Seb 14.12., Nebelhund-Atem „senkrecht abgeschnitten“).
Entfernt Atem-/Effektreste am rechten Zellrand, die zum Nachbarframe gehören (zusammenhängende
Türkis-Pixel), und dünnt Pixel, die an den linken/rechten Zellrand stoßen, über 6 Spalten per
Bayer-Muster aus, damit sie weich auslaufen statt hart abzureißen.
Aufruf: python3 tools/art/rand_ausduennen.py <blatt.png> [zelle=64]"""
import sys, colorsys
from PIL import Image

def teal(c):
    r, g, b, a = c
    if a < 40: return False
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    return 0.4 < h < 0.55 and s > 0.35 and v > 0.45

def bearbeiten(p, C=64, band=6):
    im = Image.open(p).convert('RGBA'); px = im.load(); W, H = im.size
    for r in range(H // C):
        for c in range(W // C):
            x0, y0 = c * C, r * C
            seen, stack = set(), [(x0 + C - 1, y0 + y) for y in range(C) if teal(px[x0 + C - 1, y0 + y])]
            while stack:
                x, y = stack.pop()
                if (x, y) in seen or not (x0 <= x < x0 + C and y0 <= y < y0 + C) or not teal(px[x, y]): continue
                seen.add((x, y)); stack += [(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
            for q in seen: px[q] = (0, 0, 0, 0)
    bay = [[0, 2], [3, 1]]
    for r in range(H // C):
        for c in range(W // C):
            x0, y0 = c * C, r * C
            for links in (True, False):
                ex = x0 if links else x0 + C - 1
                if not any(px[ex, y0 + y][3] > 40 for y in range(C)): continue
                for d in range(band):
                    x = x0 + d if links else x0 + C - 1 - d
                    for y in range(C):
                        if px[x, y0 + y][3] and (bay[y % 2][d % 2] + 0.5) / 4 > d / band: px[x, y0 + y] = (0, 0, 0, 0)
    im.save(p, optimize=True)

if __name__ == '__main__':
    bearbeiten(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 64)
