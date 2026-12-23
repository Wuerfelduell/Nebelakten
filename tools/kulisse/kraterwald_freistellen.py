"""Stellt Bäume und Grasbüschel im Kraterwald-Kachelblatt frei.

Die Zellen trees/tufts hatten blauen Kraterboden fest eingezeichnet, dadurch
standen auf der Wiese harte blaue Quadrate. Das Skript behält Stamm/Äste
(braun + zusammenhängende dunkle Umrisse) und setzt sie auf die Graskachel 0.

Nur auf das ORIGINAL-Blatt anwenden (vor dem 23.12.2026):
  python3 tools/kulisse/kraterwald_freistellen.py alt.png neu.png
"""
import sys
import numpy as np
from PIL import Image

BAEUME = (6, 7, 14, 48)
BUESCHEL = (2, 10, 20, 28)


def zelle(i):
    r, c = divmod(i, 8)
    return (slice(r * 16, r * 16 + 16), slice(c * 16, c * 16 + 16))


def teile(maske):
    lab = np.zeros(maske.shape, int)
    groessen = {}
    n = 0
    for y in range(16):
        for x in range(16):
            if maske[y, x] and not lab[y, x]:
                n += 1
                lab[y, x] = n
                stapel, s = [(y, x)], 0
                while stapel:
                    a, b = stapel.pop()
                    s += 1
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            c, d = a + dy, b + dx
                            if 0 <= c < 16 and 0 <= d < 16 and maske[c, d] and not lab[c, d]:
                                lab[c, d] = n
                                stapel.append((c, d))
                groessen[n] = s
    return lab, groessen


def freistellen(kachel, gras, baum):
    r, g, b = kachel[..., 0], kachel[..., 1], kachel[..., 2]
    luma = (r * 3 + g * 6 + b) / 10
    braun = r > b + 6
    maske = braun | (luma <= (57 if baum else 45))
    lab, groessen = teile(maske)
    behalten = np.zeros_like(maske)
    for k, s in groessen.items():
        if s >= (7 if baum else 3) or (braun & (lab == k)).any():
            behalten |= lab == k
    neu = gras.copy()
    neu[behalten] = kachel[behalten]
    return neu


def main(quelle, ziel):
    bild = np.array(Image.open(quelle).convert('RGBA')).astype(int)
    aus = bild.copy()
    gras = bild[zelle(0)]
    for i in BAEUME + BUESCHEL:
        aus[zelle(i)] = freistellen(bild[zelle(i)], gras, i in BAEUME)
    Image.fromarray(aus.astype(np.uint8)).save(ziel)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
