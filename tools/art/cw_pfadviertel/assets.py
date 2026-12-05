"""Zehn Gildenzeichen für die Calderwicker Pfadviertel, eins je Pfad (python3 tools/art/cw_pfadviertel/assets.py).
-> public/sprites/props/cwp_*.png, manifest-cw-pfadviertel.json. Palette manifest-calderwick2.json wie die übrigen Calderwick-Requisiten (cwk_*),
Farbrampen und Kasten-Helfer aus tools/art/cw_kulissen/assets.py. Binäres Alpha, Umriss #1a1c2c, Licht oben links."""
import hashlib, importlib.util, json, math, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'vm_kulissen'))
_spec = importlib.util.spec_from_file_location('cw_kulissen_assets', os.path.join(os.path.dirname(__file__), '..', 'cw_kulissen', 'assets.py'))
K = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(K)                                          # setzt auch die Palette manifest-calderwick2.json
C, OUT, GRAU, HOLZ, HOLZ_HELL, PAPIER, MESSING, OLIV, TEAL, TUERKIS, ROT, LILA, CREME, EISEN = (K.C, K.OUT, K.GRAU, K.HOLZ, K.HOLZ_HELL, K.PAPIER, K.MESSING,
                                                                       K.OLIV, K.TEAL, K.TUERKIS, K.ROT, K.LILA, K.CREME, K.EISEN)
import pinsel
from pinsel import Bild, h3, ROOT

STEIN = GRAU[1:6]
GLUT = [C('#886332'), C('#d0a050'), C('#e8b860'), C('#f0ce80')]


def sockel(b, x0, x1, y0, y1, s=0):
    b.rechteck(x0, y0, x1, y1, STEIN, 0.55, 0.3, licht=0.6, s=s)
    for x in range(x0, x1 + 1):
        b.set(x, y0, GRAU[5] if x % 3 else GRAU[4])


def glimmen(b, cx, cy, r, ramp, dichte=1.0):
    bay = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
    for y in range(int(cy - r), int(cy + r + 1)):
        for x in range(int(cx - r), int(cx + r + 1)):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r
            if d <= 1 and (1 - d) * dichte * 1.4 > bay[y % 4][x % 4] / 16 and 0 <= x < b.w and 0 <= y < b.h and b.get(x, y) is None:
                b.set(x, y, ramp[min(len(ramp) - 1, int((1 - d) * len(ramp)))])


def laternenbaum():
    """Laterne: Eisenpfahl mit Querarm, drei Laternen"""
    b = Bild(32, 48, seed=901)
    sockel(b, 11, 20, 42, 46, 1)
    b.zylinder(14, 17, 6, 42, EISEN[1:], korn=0.15, s=2)
    for x in range(4, 28):
        b.set(x, 7, GRAU[3]); b.set(x, 8, GRAU[1])
    for (x, y) in ((5, 10), (15, 4), (26, 10)):
        b.set(x + 1, y - 1, GRAU[2])
        b.rechteck(x - 1, y, x + 3, y + 6, [GRAU[1], GRAU[3]], 0.5, 0.1, s=3)
        b.rechteck(x, y + 1, x + 2, y + 5, GLUT, 0.7, 0.2, s=4)
        b.set(x + 1, y + 2, GLUT[3])
    for x in range(12, 20):
        b.set(x, 41, GRAU[4])
    b.umriss(OUT)
    return b


def fadengestell():
    """Faden: Spannrahmen mit violetten und hellen Fäden, Spulen am Fuß"""
    b = Bild(32, 40, seed=902)
    for x in (3, 26):
        b.zylinder(x, x + 2, 4, 36, HOLZ, korn=0.2, s=x)
    for y in (4, 30):
        b.rechteck(2, y, 29, y + 2, HOLZ_HELL, 0.6, 0.2, licht=0.5, s=y)
    for i, x in enumerate(range(7, 26, 2)):                          # Fäden
        for y in range(7, 30):
            b.set(x, y, [LILA[1], CREME, LILA[2], TEAL[2]][i % 4] if (y + i) % 9 else LILA[0])
    for t in range(0, 18):                                            # ein Schussfaden quer, schräg
        b.set(6 + t, 16 + t // 6, ROT)
    for (x, c) in ((6, LILA[1]), (13, TEAL[2]), (20, CREME)):          # Spulen
        b.rechteck(x, 34, x + 4, 37, [HOLZ[1], HOLZ[3]], 0.6, 0.1, s=x)
        b.rechteck(x + 1, 34, x + 3, 37, [c], 0.5, 0)
    b.umriss(OUT)
    return b


def maskenstele():
    """Maske: Steinstele mit drei gemeißelten Halbmasken in Nischen; die mittlere ist umgedreht (glatte Rückseite mit Band)"""
    b = Bild(24, 44, seed=903)
    sockel(b, 2, 21, 38, 42, 1)
    b.rechteck(5, 3, 18, 37, STEIN, 0.55, 0.3, licht=0.6, s=2)
    for x in range(6, 18):
        b.set(x, 3, GRAU[1] if x in (6, 17) else GRAU[5])
    for i, y in enumerate((6, 16, 26)):
        b.rechteck(6, y, 17, y + 8, [GRAU[0], GRAU[1]], 0.4, 0.1, s=20 + i)   # Nische
        b.poly([(7, y + 2), (16, y + 2), (16, y + 5), (13, y + 7), (10, y + 7), (7, y + 5)], PAPIER, vfn=lambda x, yy: 0.8 - 0.03 * (x - 7), korn=0.1, s=10 + i)
        if i == 1:
            for x in range(7, 17):
                b.set(x, y + 4, ROT)
        else:
            for x in (9, 10, 13, 14):
                b.set(x, y + 3, GRAU[1])                              # schmale Augenschlitze, keine Totenkopfhöhlen
            b.set(8, y + 4, ROT); b.set(15, y + 4, ROT)                # bemalte Wangen
            b.set(10, y + 6, GRAU[3]); b.set(11, y + 6, GRAU[2]); b.set(12, y + 6, GRAU[2]); b.set(13, y + 6, GRAU[3])
            b.set(7, y + 2, LILA[1]); b.set(16, y + 2, LILA[1])        # Bänder
    b.umriss(OUT)
    return b

def schalltrichter():
    """Echo: großer Messingtrichter auf Dreibein, weite Öffnung nach links, Schallwellen"""
    b = Bild(32, 40, seed=904)
    b.linie(19, 24, 9, 38, HOLZ[1]); b.linie(19, 24, 28, 38, HOLZ[1]); b.linie(19, 24, 19, 38, HOLZ[3])
    pix = []
    for x in range(4, 22):                                            # Trichter: von der Spitze rechts zur Öffnung links weiter
        t = (21 - x) / 17
        h = 1.2 + 7.5 * t ** 1.6
        cy = 21 - 9 * t
        for y in range(int(cy - h), int(cy + h) + 1):
            b.ton(x, y, MESSING, 0.55 - 0.35 * (y - cy) / max(1, h) - 0.1 * t, 0.15, 5)   # gedämpft, Messing angelaufen
    b.ellipse(4.5, 12, 2.4, 8, [C('#2d2629'), C('#58433c'), C('#886332')], korn=0.05, s=6)   # Öffnung
    for y in range(6, 19, 3):
        b.set(6, y, MESSING[3])
    b.rechteck(18, 20, 22, 24, MESSING, 0.5, 0.1, s=7)
    b.umriss(OUT)
    for (x, y) in ((0, 9), (0, 15), (1, 6), (1, 18)):                 # Schallwellen
        b.set(x, y, TEAL[3])
    return b

def sudkessel():
    """Kessel: Sudkessel auf eisernem Dreifuß über Glut, Dampf"""
    b = Bild(32, 36, seed=905)
    for (x0, x1) in ((6, 9), (25, 22)):
        b.linie(x0, 34, x1, 18, EISEN[2])
    b.ellipse(16, 30, 7, 3, GLUT, korn=0.35, s=1)
    b.ellipse(16, 22, 10, 8, EISEN[1:], korn=0.15, s=2)
    b.rechteck(6, 14, 26, 16, GRAU[2:5], 0.6, 0.1, licht=0.5, s=3)
    b.ellipse(16, 14.5, 9, 1.8, [TEAL[0], TEAL[1], TEAL[2]], korn=0.2, s=4)
    for x in range(8, 24):
        b.set(x, 13, GRAU[5] if x % 2 else GRAU[4])
    b.umriss(OUT)
    for k in range(10):                                               # Dampf
        x = 10 + (k * 7) % 13
        y = 11 - (k * 5) % 10
        b.set(x, y, GRAU[6] if k % 2 else GRAU[5])
    glimmen(b, 16, 31, 6, GLUT, 0.6)
    return b


def amboss():
    """Eisen: Amboss auf Klotz, Hammer, Kette mit Gewicht"""
    b = Bild(32, 28, seed=906)
    b.rechteck(9, 17, 22, 26, HOLZ, 0.55, 0.35, licht=0.5, s=1)
    for y in (19, 23):
        for x in range(9, 23):
            if h3(x, y, 2) < 0.5:
                b.set(x, y, HOLZ[0])
    b.poly([(2, 8), (26, 8), (27, 11), (21, 12), (19, 17), (12, 17), (11, 12), (7, 11)], EISEN[1:], vfn=lambda x, y: 0.75 - 0.012 * x - 0.03 * (y - 8), korn=0.15, s=3)
    for x in range(4, 26):
        b.set(x, 8, GRAU[5])
    b.linie(22, 6, 29, 2, HOLZ[3]); b.rechteck(27, 0, 30, 3, EISEN[2:], 0.6, 0.1, s=4)   # Hammer
    for y in range(12, 25):                                           # Kette mit Gewicht
        b.set(28 + (y % 2), y, GRAU[4] if y % 2 else GRAU[2])
    b.rechteck(26, 24, 31, 27, EISEN[1:], 0.5, 0.1, s=5)
    b.umriss(OUT)
    return b


def schluesselpfahl():
    """Schlüssel: Pfahl mit Querholz, an dem Schlüssel hängen (Ring, Schaft, Bart)"""
    b = Bild(28, 44, seed=907)
    b.zylinder(12, 15, 4, 42, HOLZ, korn=0.25, s=1)
    b.rechteck(2, 6, 25, 8, HOLZ_HELL, 0.6, 0.2, licht=0.5, s=2)
    for i, x in enumerate((4, 8, 19, 23)):
        ln = 3 + (i * 3) % 5
        for y in range(9, 9 + ln):
            b.set(x, y, GRAU[3])
        y = 9 + ln
        for (dx, dy) in ((-1, 0), (0, -1), (1, 0), (0, 1), (-1, -1), (1, -1), (-1, 1), (1, 1)):   # Ring, hohl
            if abs(dx) + abs(dy) < 2:
                b.set(x + dx, y + 1 + dy, MESSING[2] if dx <= 0 else MESSING[1])
        for t in range(0, 6):                                         # Schaft
            b.set(x, y + 3 + t, MESSING[1] if t % 2 else MESSING[2])
        b.set(x + 1, y + 7, MESSING[1]); b.set(x + 1, y + 8, MESSING[0]); b.set(x + 2, y + 8, MESSING[1])   # Bart
    b.rechteck(9, 38, 18, 42, STEIN, 0.5, 0.2, s=4)
    b.umriss(OUT)
    return b

def balkenwaage():
    """Waage: Standwaage mit Balken und zwei Schalen, leicht im Ungleichgewicht"""
    b = Bild(40, 40, seed=908)
    sockel(b, 13, 26, 34, 38, 1)
    b.zylinder(18, 21, 8, 34, EISEN[1:], korn=0.15, s=2)
    b.linie(4, 10, 35, 7, MESSING[1]); b.linie(4, 11, 35, 8, MESSING[0])
    b.ellipse(19.5, 8, 2.4, 2.4, MESSING, korn=0.05, s=3)
    for (x, y0, tief) in ((5, 11, 21), (34, 8, 17)):                  # Ketten und Schalen
        for t in range(0, tief - y0):
            b.set(x - 3 + t * 3 // max(1, tief - y0), y0 + t, GRAU[3])
            b.set(x + 3 - t * 3 // max(1, tief - y0), y0 + t, GRAU[3])
        b.poly([(x - 5, tief), (x + 5, tief), (x + 3, tief + 3), (x - 3, tief + 3)], MESSING, vfn=lambda xx, yy: 0.7, korn=0.15, s=x)
        for xx in range(x - 4, x + 5):
            b.set(xx, tief, MESSING[3])
    b.rechteck(31, 14, 36, 16, [GRAU[2], GRAU[4]], 0.5, 0.1)          # Gewicht in der rechten Schale
    b.umriss(OUT)
    return b


def wurzelstumpf():
    """Moor: Baumstumpf mit Luftwurzeln, Torf, Namensband und Laterne"""
    b = Bild(32, 32, seed=909)
    b.ellipse(16, 28, 14, 3.5, [HOLZ[0], HOLZ[1], OLIV[0]], korn=0.4, s=1)
    b.poly([(9, 28), (11, 8), (21, 8), (24, 28)], HOLZ, vfn=lambda x, y: 0.75 - 0.025 * (x - 9), korn=0.35, s=2)
    b.ellipse(16, 8, 5.5, 2, HOLZ_HELL, korn=0.2, s=3)
    for k in range(4):                                                # Jahresringe
        b.set(14 + k, 8, HOLZ[1] if k % 2 else HOLZ_HELL[3])
    for (x0, x1) in ((10, 3), (12, 6), (22, 29), (20, 26)):           # Wurzeln
        b.linie(x0, 22, x1, 28, HOLZ[1]); b.linie(x0, 23, x1, 29, HOLZ[0])
    for x in range(10, 24):                                           # Namensband
        b.set(x, 16, ROT if x % 4 else CREME)
    for (x, y) in ((13, 12), (19, 20), (15, 25)):
        b.set(x, y, OLIV[2])
    b.rechteck(25, 14, 28, 19, [GRAU[1], GRAU[3]], 0.5, 0.1, s=4)     # Laterne an einem Ast
    b.rechteck(26, 15, 27, 18, [TEAL[2], TUERKIS], 0.7, 0.1, s=5)
    b.linie(22, 12, 26, 13, HOLZ[2])
    b.umriss(OUT)
    return b


def pendelsaeule():
    """Uhr: Steinsäule mit Zifferblatt und schwingendem Pendel im Glas"""
    b = Bild(24, 48, seed=910)
    sockel(b, 2, 21, 43, 47, 1)
    b.rechteck(5, 8, 18, 43, STEIN, 0.55, 0.3, licht=0.6, s=2)
    b.rechteck(3, 5, 20, 8, STEIN, 0.6, 0.2, licht=0.5, s=3)
    b.ellipse(11.5, 14, 5.4, 5.4, PAPIER, korn=0.05, s=4)
    for a in range(0, 360, 30):
        b.set(int(round(11.5 + math.cos(math.radians(a)) * 4.4)), int(round(14 + math.sin(math.radians(a)) * 4.4)), GRAU[2])
    b.linie(11, 14, 11, 11, OUT); b.linie(11, 14, 14, 15, OUT)
    b.rechteck(8, 22, 15, 39, [TEAL[0], TEAL[1]], 0.4, 0.15, s=5)     # Pendelkasten mit Glas
    b.linie(11, 23, 13, 34, MESSING[1])
    b.ellipse(13.5, 35, 2, 2, MESSING, korn=0.05, s=6)
    for y in range(23, 38, 3):
        b.set(9, y, TEAL[3])
    b.umriss(OUT)
    return b


ALLE = {
    'cwp_laternenbaum': (laternenbaum, 'Eisenpfahl mit Querarm und drei Laternen', 'o3_laterne'),
    'cwp_fadengestell': (fadengestell, 'Spannrahmen mit Fäden und Spulen', 'o3_faden'),
    'cwp_maskenstele': (maskenstele, 'Steinstele mit drei Gesichtern, eins abgewandt', 'o3_maske'),
    'cwp_schalltrichter': (schalltrichter, 'Messingtrichter auf Dreibein', 'o3_echo'),
    'cwp_sudkessel': (sudkessel, 'Sudkessel auf Dreifuß über Glut, Dampf', 'o3_kessel'),
    'cwp_amboss': (amboss, 'Amboss auf Klotz, Hammer, Kette mit Gewicht', 'o3_eisen'),
    'cwp_schluesselpfahl': (schluesselpfahl, 'Pfahl mit Querholz voller Schlüssel', 'o3_schluessel'),
    'cwp_balkenwaage': (balkenwaage, 'Standwaage mit Balken und zwei Schalen', 'o3_sq_waage'),
    'cwp_wurzelstumpf': (wurzelstumpf, 'Baumstumpf mit Wurzeln, Namensband, Laterne', 'o3_sq_moor'),
    'cwp_pendelsaeule': (pendelsaeule, 'Steinsäule mit Zifferblatt und Pendel', 'o3_sq_uhr'),
}

if __name__ == '__main__':
    od = os.path.join(ROOT, 'public', 'sprites', 'props')
    pal = set(pinsel.PAL)
    assets = []
    for name, (fn, zweck, ort) in ALLE.items():
        im = fn().image()
        data = im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()
        assert all(px[3] in (0, 255) and (px[3] == 0 or px[:3] in pal) for px in data), name
        p = os.path.join(od, name + '.png')
        im.save(p)
        assets.append({'id': name, 'file': f'props/{name}.png', 'width': im.width, 'height': im.height, 'zweck': zweck, 'ort': ort,
                       'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest()})
        print(name, im.size)
    json.dump({'version': 1, 'batch': 'cw-pfadviertel', 'palette': 'manifest-calderwick2.json', 'erzeugt': 'python3 tools/art/cw_pfadviertel/assets.py', 'origin': 'unten mittig',
               'assets': assets}, open(os.path.join(ROOT, 'public', 'sprites', 'manifest-cw-pfadviertel.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
