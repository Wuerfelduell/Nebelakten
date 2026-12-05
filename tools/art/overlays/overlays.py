"""Zehn Überlagerungen und Effekte in der Spielpalette (python3 tools/art/overlays/overlays.py).
-> public/sprites/fx/ov_<name>.png (Bilder nebeneinander), manifest-overlays.json.
Palette manifest-halbgott.json (Codex-Hauptpalette). Alpha bleibt im Bild binär; die Halbtransparenz entsteht wie bei den vorhandenen
Wetterkacheln (C_08_weather, im Spiel mit setAlpha 0.35) über die empfohlene Deckkraft im Manifest und über geordnetes Rastern (Bayer 4x4).
Kachelbare Blätter wiederholen sich nahtlos: Muster mit Perioden, die die Kachelgröße teilen, und Bewegung um ganze Teiler pro Bild."""
import hashlib, json, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'vm_kulissen'))
import pinsel
from pinsel import Bild, h3, ROOT
from PIL import Image

PAL = pinsel.palette_aus('manifest-halbgott.json')
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


def raster(x, y, dichte):
    return dichte * 16 > BAYER[y % 4][x % 4] + 0.5


def setw(b, x, y, c):
    b.set(x % b.w, y % b.h, c)


def regenschleier(f):
    b = Bild(64, 64, 1)
    for i in range(26):
        x0 = int(h3(i, 1, 11) * 64); y0 = int(h3(i, 2, 11) * 64); ln = 5 + int(h3(i, 3, 11) * 5)
        for t in range(ln):
            setw(b, x0 - t // 3 + 4 * f, y0 + t + 16 * f, 18 if t < ln - 2 else 21)
    return b


def schneefall(f):
    b = Bild(64, 64, 2)
    for i in range(22):
        x0 = int(h3(i, 1, 12) * 64); y0 = int(h3(i, 2, 12) * 64); gross = h3(i, 3, 12) < 0.3
        x = x0 + round(math.sin((f + i) * math.pi / 2) * 1.5); y = y0 + 16 * f
        setw(b, x, y, 22)
        if gross:
            setw(b, x + 1, y, 17); setw(b, x, y + 1, 17); setw(b, x + 1, y + 1, 21)
    return b


def nebel_dichte(x, y):
    """kachelbares Feld 0..1 (Perioden 64, 32, 16)"""
    t = 2 * math.pi / 64
    v = 0.5 + 0.3 * math.sin(t * x) * math.cos(t * y) + 0.16 * math.sin(2 * t * x + 1.3) * math.sin(2 * t * y + 0.7) + 0.06 * math.sin(t * (x + 2 * y))
    return max(0.0, min(1.0, v))


def nebelbank(f):
    b = Bild(64, 64, 3)
    for y in range(64):
        for x in range(64):
            d = nebel_dichte(x - 16 * f, y)
            if d > 0.74:                                              # Kern flächig, nur der Rand gerastert (kein Fliegengitter)
                b.set(x, y, 21)
            elif d > 0.64:
                b.set(x, y, 18)
            elif d > 0.54 and raster(x, y, (d - 0.54) / 0.1 * 0.6):
                b.set(x, y, 18)
    return b


def lichtkegel(f):
    b = Bild(48, 64, 4)
    for y in range(4, 64):
        breite = 2 + (y - 4) * 0.36
        for x in range(48):
            dx = abs(x + 0.5 - 24) / breite
            if dx <= 1:
                d = (1 - dx ** 2) * (1 - (y - 4) / 70) * (0.85 if f else 1.0)
                if d > 0.55:
                    b.set(x, y, 14)
                elif d > 0.3:
                    b.set(x, y, 4)
                elif raster(x, y, d / 0.3 * 0.7):
                    b.set(x, y, 4)
    for x in range(22, 26):
        b.set(x, 3, 22)
    return b


def gluehwuermchen(f):
    b = Bild(64, 64, 5)
    for i in range(8):
        cx = h3(i, 1, 13) * 64; cy = h3(i, 2, 13) * 64; r = 2 + h3(i, 3, 13) * 3
        a = (f / 4 + h3(i, 4, 13)) * 2 * math.pi
        x, y = int(cx + math.cos(a) * r), int(cy + math.sin(a) * r * 0.6)
        hell = (f + i) % 4 in (0, 1)
        c = 24 if i % 3 else 14
        setw(b, x, y, c if hell else 25)
        if hell:
            for (dx, dy) in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx + y + dy) % 2 == 0:
                    setw(b, x + dx, y + dy, 25 if c == 24 else 4)
    return b


def funkenflug(f):
    b = Bild(32, 64, 6)
    for i in range(14):
        x0 = 10 + h3(i, 1, 14) * 12; y0 = h3(i, 2, 14) * 64
        y = int(y0 - 16 * f)
        x = int(x0 + math.sin((y0 - 16 * f) / 9 + i) * 3)
        alter = ((y % 64) / 64)
        c = 14 if alter > 0.66 else (4 if alter > 0.33 else 31)
        setw(b, x, y, c)
        if alter > 0.75 and i % 3 == 0:
            setw(b, x, y + 1, 4)
    return b


def gullydampf(f):
    b = Bild(32, 48, 7)
    for k in range(5):                                                # Wolken steigen und wachsen
        t = ((k + f / 4) / 5)
        cy = 44 - t * 42
        cx = 16 + math.sin(t * 5 + k) * 3
        r = 2.5 + t * 8
        for y in range(int(cy - r), int(cy + r) + 1):
            for x in range(int(cx - r), int(cx + r) + 1):
                d = math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 1.3) / r
                if d <= 1 and 0 <= x < 32 and 0 <= y < 48 and raster(x, y, (1 - d) * (1 - t * 0.7) * 0.9):
                    b.set(x, y, 22 if d < 0.4 and t < 0.4 else (21 if d < 0.7 else 18))
    for x in range(10, 22):                                           # Gitterschlitz
        b.set(x, 46, 0 if x % 2 else 1)
    return b


def mondlicht(f):
    b = Bild(64, 64, 8)
    for y in range(64):
        for x in range(64):
            p = ((x + y) % 32) / 32                                   # Streifen unter 45°, Periode 32 (kachelbar)
            d = max(0, 1 - abs(p - 0.3) / 0.18) * (0.9 if f else 1.0)
            d *= 0.75 + 0.25 * math.sin(2 * math.pi * (x - y) / 64)
            if d > 0.6:
                b.set(x, y, 22 if d > 0.85 else 18)
            elif raster(x, y, d / 0.6 * 0.6):
                b.set(x, y, 18)
    return b


def staubtanz(f):
    b = Bild(32, 48, 9)
    for i in range(12):
        x0 = h3(i, 1, 15) * 32; y0 = h3(i, 2, 15) * 48
        a = (f / 4 + h3(i, 3, 15)) * 2 * math.pi
        x, y = int(x0 + math.cos(a) * 2), int(y0 + math.sin(a * 2) * 1.5 - f)
        if 0 <= x < 32 and 0 <= y < 48:
            b.set(x, y, 14 if (i + f) % 3 else 17)
    return b


def gischt(f):
    b = Bild(64, 32, 10)
    for i in range(18):
        x0 = h3(i, 1, 16) * 64; hoch = 10 + h3(i, 2, 16) * 18
        phase = (f / 4 + h3(i, 3, 16)) % 1
        y = int(31 - math.sin(phase * math.pi) * hoch)
        x = int(x0 + phase * 6)
        c = 22 if phase < 0.5 else (21 if phase < 0.8 else 18)
        setw(b, x, y, c)
        if phase < 0.4:
            setw(b, x + 1, y + 1, 18)
    for x in range(64):                                               # Schaumkante unten
        if raster(x, 31, 0.5 + 0.3 * math.sin(2 * math.pi * (x + 16 * f) / 32)):
            b.set(x, 31, 22)
        if raster(x, 30, 0.25):
            b.set(x, 30, 21)
    return b


OVERLAYS = {
    'ov_regenschleier': (regenschleier, 4, 10, 0.5, 'NORMAL', True, 'Regenschleier, schräg, Kachel 64'),
    'ov_schneefall': (schneefall, 4, 6, 0.85, 'NORMAL', True, 'Schneefall mit leichtem Pendeln, Kachel 64'),
    'ov_nebelbank': (nebelbank, 4, 3, 0.35, 'NORMAL', True, 'treibende Nebelbänke, nahtlos in beide Richtungen'),
    'ov_lichtkegel': (lichtkegel, 2, 4, 0.35, 'ADD', False, 'Lichtkegel einer Laterne nach unten, flackert'),
    'ov_gluehwuermchen': (gluehwuermchen, 4, 4, 0.9, 'ADD', True, 'Glühwürmchen über dem Moor, kreisen und blinken'),
    'ov_funkenflug': (funkenflug, 4, 8, 0.9, 'ADD', 'senkrecht', 'aufsteigende Funken über Glut oder Esse'),
    'ov_gullydampf': (gullydampf, 4, 5, 0.5, 'NORMAL', False, 'Dampf steigt aus einem Gullygitter'),
    'ov_mondlicht': (mondlicht, 2, 2, 0.25, 'ADD', True, 'schräge Mondlicht-Streifen, Kachel 64'),
    'ov_staubtanz': (staubtanz, 4, 3, 0.6, 'ADD', False, 'Staubflocken in einem Lichtstrahl (Innenräume)'),
    'ov_gischt': (gischt, 4, 6, 0.6, 'NORMAL', 'waagerecht', 'Gischt an Kaimauern, waagerecht kachelbar'),
}


def blatt(fn, n):
    frames = [fn(f).image() for f in range(n)]
    im = Image.new('RGBA', (frames[0].width * n, frames[0].height), (0, 0, 0, 0))
    for i, fr in enumerate(frames):
        im.alpha_composite(fr, (i * fr.width, 0))
    return im, frames[0].width, frames[0].height


if __name__ == '__main__':
    od = os.path.join(ROOT, 'public', 'sprites', 'fx')
    pal = set(PAL)
    assets = []
    for key, (fn, n, fps, alpha, blend, kachel, zweck) in OVERLAYS.items():
        im, w, h = blatt(fn, n)
        data = im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()
        assert all(px[3] in (0, 255) and (px[3] == 0 or px[:3] in pal) for px in data), key
        p = os.path.join(od, key + '.png')
        im.save(p)
        assets.append({'id': key, 'file': f'fx/{key}.png', 'frameWidth': w, 'frameHeight': h, 'frames': n, 'zweck': zweck,
                       'alpha': alpha, 'blend': blend, 'kachelbar': kachel,
                       'animations': {'loop': {'frames': list(range(n)), 'frameRate': fps, 'repeat': -1}},
                       'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest()})
        print(key, im.size)
    json.dump({'version': 1, 'batch': 'overlays', 'palette': 'manifest-halbgott.json', 'erzeugt': 'python3 tools/art/overlays/overlays.py',
               'hinweis': 'Alpha im Bild binär; im Spiel mit der empfohlenen Deckkraft (alpha) und Mischart (blend) zeichnen, wie die Wetterkacheln C_08',
               'assets': assets}, open(os.path.join(ROOT, 'public', 'sprites', 'manifest-overlays.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
