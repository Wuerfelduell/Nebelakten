"""Weiche Kontur (Sel-out) für Lauf-Blätter mit harter #1a1c2c-Umrandung.

Codex-Passanten ab Kapitel 4 haben ringsum eine einheitliche, fast schwarze
Kontur (26,28,44). Auf den hellen Calderwicker Pflastern und mit dem
Farbstich der Passanten wirkt das wie harte schwarze Kanten. Hier wird jedes
Konturpixel durch eine abgedunkelte Version der angrenzenden Innenfarbe
ersetzt; der Umriss bleibt, wird aber farbig und weicher.

Aufruf: python3 tools/art/claude_code/weiche_kontur.py <png> [<png> ...]
Bereits bearbeitete Dateien bleiben unverändert (keine harte Kontur mehr).
"""
import sys
from PIL import Image

KONTUR = (26, 28, 44)
DUNKEL = 0.62  # Innenfarbe so weit abdunkeln (Vergleich 07.12.: 0.5 zu hart, 0.72 zu verwaschen)
MISCH = 0.2    # Anteil der alten Kontur, damit der Umriss lesbar bleibt
NB4 = [(1, 0), (-1, 0), (0, 1), (0, -1)]
NB8 = NB4 + [(1, 1), (-1, 1), (1, -1), (-1, -1)]


def weich(pfad):
    im = Image.open(pfad).convert('RGBA')
    px = im.load()
    w, h = im.size
    alt = im.copy().load()

    def frei(x, y):
        return not (0 <= x < w and 0 <= y < h) or alt[x, y][3] == 0

    n = 0
    for y in range(h):
        for x in range(w):
            p = alt[x, y]
            if p[3] == 0 or p[:3] != KONTUR:
                continue
            if not any(frei(x + dx, y + dy) for dx, dy in NB4):
                continue  # innere Linie: bleibt
            innen = [alt[x + dx, y + dy] for dx, dy in NB8
                     if not frei(x + dx, y + dy) and alt[x + dx, y + dy][:3] != KONTUR]
            if not innen:
                continue
            avg = [sum(c[i] for c in innen) / len(innen) for i in range(3)]
            neu = tuple(round(KONTUR[i] * MISCH + avg[i] * DUNKEL * (1 - MISCH)) for i in range(3))
            px[x, y] = neu + (p[3],)
            n += 1
    if n:
        im.save(pfad)
    return n


if __name__ == '__main__':
    for f in sys.argv[1:]:
        print(f, weich(f))
