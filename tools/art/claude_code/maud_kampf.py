"""Kampfblatt für Maud Keel (Pfandleiherin, Pfad der Waage, Wexmoor).

Bisher kämpfte sie als umgefärbte Walzenstimme (Mann mit Grammophon). Jetzt: die Schleier-Messerin
(Frau mit Hut und Klinge, gleiche Reihen idle/attack1/attack2/hurt/defeated, 48er-Zellen) in Mauds
Farben aus ihrem Lauf-Sheet und Porträt: schiefergraue Mütze, silbergraues Haar, dunkler Mantel,
Messing statt Türkis an der Klinge (Pfandmesser, Waage-Glanz).

Aufruf aus dem Repo-Wurzelordner:  python3 tools/art/claude_code/maud_kampf.py [vorschau.png]
"""
raise SystemExit("Stillgelegt 04.12.2026: die Blätter sind jetzt eigene Codex-Zeichnungen (Codex FX). Nicht mehr neu umfärben.")
import sys
from PIL import Image

BASE = 'public/sprites/battle/enemy_schleier_messerin.png'
OUT = 'public/sprites/battle/enemy_wx_pfandleiherin.png'
F = 48
HEAD_ROWS = 13  # Kopfbereich ab oberster Figurzeile (Hut + Gesicht)

# Haar braun -> silbergrau (Mauds Strähnen 138/142/150 und 201/194/173)
HAIR = {
    (45, 38, 41): (52, 56, 68),
    (65, 52, 51): (92, 98, 110),
    (88, 67, 60): (138, 142, 150),
    (113, 86, 72): (176, 178, 182),
}
# Olivgrün/Beige am Hut -> Schiefermütze
OLIVE_HEAD = {
    (73, 75, 58): (37, 43, 56),
    (104, 104, 80): (48, 59, 73),
    (139, 136, 112): (61, 65, 74),
    (180, 172, 145): (78, 92, 106),
    (219, 210, 179): (104, 116, 128),
}
# Olivgrün/Beige am Körper -> Mantel, Kragen und Halstuch (Mauds 61/65/74, 42/52/64, Pfandmarke 201/194/173)
OLIVE_BODY = {
    (73, 75, 58): (42, 52, 64),
    (104, 104, 80): (61, 65, 74),
    (139, 136, 112): (101, 88, 71),
    (180, 172, 145): (84, 94, 108),
    (219, 210, 179): (138, 142, 150),
    (238, 226, 197): (201, 194, 173),
}
# Türkis an der Klinge und Spuren -> Messing (Waage-Glanz)
BRASS = {
    (23, 61, 64): (88, 62, 34),
    (36, 91, 89): (140, 100, 48),
    (54, 129, 122): (190, 142, 66),
    (78, 175, 162): (226, 184, 96),
    (111, 224, 208): (246, 222, 150),
}


def recolor(src):
    im = src.copy()
    px = im.load()
    for fy in range(0, im.height, F):
        for fx in range(0, im.width, F):
            top = next((y for y in range(F) if any(px[fx + x, fy + y][3] for x in range(F))), None)
            if top is None:
                continue
            for y in range(F):
                head = y < top + HEAD_ROWS
                for x in range(F):
                    r, g, b, a = px[fx + x, fy + y]
                    if not a:
                        continue
                    c = (r, g, b)
                    n = HAIR.get(c) or BRASS.get(c) or (OLIVE_HEAD if head else OLIVE_BODY).get(c)
                    if n:
                        px[fx + x, fy + y] = n + (a,)
    return im


def save_indexed(im, path):
    """Verlustfrei als Palettenbild (Index 0 = durchsichtig), wie die übrigen Kampfblätter."""
    cols = sorted({p[:3] for p in im.getdata() if p[3]})
    assert len(cols) < 256, len(cols)
    idx = {c: i + 1 for i, c in enumerate(cols)}
    out = Image.new('P', im.size, 0)
    out.putpalette([0, 0, 0] + [v for c in cols for v in c])
    out.putdata([idx[p[:3]] if p[3] else 0 for p in im.getdata()])
    out.save(path, optimize=True, transparency=0)


def build(preview=None):
    src = Image.open(BASE).convert('RGBA')
    im = recolor(src)
    save_indexed(im, OUT)
    if preview:
        c = Image.new('RGBA', (src.width * 2 + 16, src.height), (60, 60, 70, 255))
        c.alpha_composite(src, (0, 0))
        c.alpha_composite(im, (src.width + 16, 0))
        c.resize((c.width * 3, c.height * 3), Image.NEAREST).save(preview)


if __name__ == '__main__':
    build(sys.argv[1] if len(sys.argv) > 1 else None)
    print('geschrieben:', OUT)
