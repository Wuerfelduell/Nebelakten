"""Mehr Bewegung für die Kampfblätter der Seq-3-Gestalten (Heilige der Höfe, battle/enemy_hs_heiliger_<pfad>.png, je Pfad eins).
python3 tools/art/heilige_bewegung/bewegung.py  ->  überschreibt die zehn Blätter, manifest-heilige.json bleibt (Raster, Reihen, Bildraten gleich).
Quelle ist immer der Stand QUELLE in git (wiederholbar). Raster 96x96, 6x6, 576x576 und Palette bleiben exakt gleich: es werden nur Farben
verwendet, die im jeweiligen Originalblatt schon vorkommen; Alpha bleibt binär; alles nur durch Verschieben, Scheren, Stauchen, Drehen um 90°
und Pixel in Blattfarben (keine Glättung).
Geändert werden nur:
- attack1 (6-11) und attack2 (12-17): Ausholen (zurücklehnen, Gewicht nach hinten), Vorschnellen, Wischspur, Treffer-Funken, Zurücknehmen.
- special (18-23): die Gestalt hebt sich, Ring und aufsteigende Funken in den hellsten satten Farben des Blatts, Aufleuchten in Bild 3.
- defeated (30-35): Knien, Einsacken, nach hinten kippen, liegen, verlöschen (dunklere Blattfarben), Staub.
idle und hurt bleiben unverändert."""
import colorsys, io, json, math, os, subprocess, sys
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
QUELLE = 'd044db4d'
PFADE = ['laterne', 'faden', 'maske', 'echo', 'kessel', 'eisen', 'schluessel', 'sq_waage', 'sq_moor', 'sq_uhr']
Z = 96
BASIS = 93


def lade(pfad):
    data = subprocess.run(['git', 'show', f'{QUELLE}:public/sprites/battle/enemy_hs_heiliger_{pfad}.png'], capture_output=True, cwd=ROOT, check=True).stdout
    return Image.open(io.BytesIO(data)).convert('RGBA')


def zelle(im, i):
    return im.crop(((i % 6) * Z, (i // 6) * Z, (i % 6) * Z + Z, (i // 6) * Z + Z))


def leer():
    return Image.new('RGBA', (Z, Z), (0, 0, 0, 0))


def schieb(c, dx, dy):
    n = leer()
    n.alpha_composite(c, (0, 0)) if (dx, dy) == (0, 0) else n.paste(c, (dx, dy), c)
    return n


def schere(c, k):
    """Oberkörper um k Pixel kippen (k > 0: nach rechts = zurücklehnen, Blick nach links), Füße bleiben stehen"""
    bb = c.getbbox()
    if not bb:
        return c
    top = bb[1]
    h = max(1, BASIS - top)
    n = leer()
    src, dst = c.load(), n.load()
    for y in range(Z):
        off = round(k * max(0, BASIS - y) / h)
        for x in range(Z):
            p = src[x, y]
            if p[3] and 0 <= x + off < Z:
                dst[x + off, y] = p
    return n


def stauche(c, s):
    """senkrecht stauchen, Füße auf der Grundlinie"""
    bb = c.getbbox()
    if not bb:
        return c
    teil = c.crop(bb)
    h = max(1, round(teil.height * s))
    teil = teil.resize((teil.width, h), Image.NEAREST)
    n = leer()
    n.paste(teil, (bb[0], min(Z, bb[3]) - h), teil)
    return n


def liegend(c):
    """um 90° nach hinten gekippt (Kopf nach rechts), auf der Grundlinie, mittig unter der Gestalt"""
    bb = c.getbbox()
    teil = c.crop(bb).rotate(-90, expand=True)
    if teil.width > Z - 4:
        teil = teil.crop((teil.width - (Z - 4), 0, teil.width, teil.height))
    n = leer()
    x = max(0, min(Z - teil.width, (bb[0] + bb[2]) // 2 - teil.width // 2 + 6))
    n.paste(teil, (x, BASIS + 1 - teil.height), teil)
    return n


def pixel(im):
    return im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()


def lum(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def sat(c):
    return max(c[:3]) - min(c[:3])


class Farben:
    def __init__(self, im):
        self.pal = sorted({p[:3] for p in pixel(im) if p[3]}, key=lum)
        hell = [c for c in self.pal if lum(c) >= lum(self.pal[int(len(self.pal) * 0.6)])]
        self.effekt = sorted(sorted(hell, key=sat, reverse=True)[:3], key=lum)        # hellste satte Farben des Blatts
        self.weiss = self.pal[-1]
        self.dunkel = {c: self._naechst(c, 0.62) for c in self.pal}
        self.hell = {c: self._naechst(c, 1.35) for c in self.pal}

    def _naechst(self, c, f):
        """nächste hellere/dunklere Blattfarbe mit ähnlichem Farbton; gibt es keine, bleibt die Farbe (kein Farbsprung beim Aufleuchten)"""
        ziel = tuple(min(255, v * f) for v in c)
        kand = [p for p in self.pal if (lum(p) < lum(c)) == (f < 1) and p != c]
        if not kand:
            return c
        def ton(p):
            h, l, s = colorsys.rgb_to_hls(*(v / 255 for v in p[:3]))
            return h * 360, s
        hc, sc = ton(c)
        def abstand(p):
            hp, sp = ton(p)
            dh = 0 if sc < 0.12 and sp < 0.12 else (60 if (sc < 0.12) != (sp < 0.12) else min(abs(hp - hc), 360 - abs(hp - hc)))
            return dh * 2.5 + abs(lum(p) - lum(ziel))
        best = min(kand, key=abstand)
        return best if abstand(best) < 70 else c


def umfaerben(c, tab):
    n = c.copy()
    px = n.load()
    for y in range(Z):
        for x in range(Z):
            p = px[x, y]
            if p[3]:
                px[x, y] = tab[p[:3]] + (255,)
    return n


def setz(c, x, y, farbe):
    if 0 <= x < Z and 0 <= y < Z:
        c.putpixel((int(x), int(y)), farbe + (255,))


def differenz(a, b):
    """Pixel, die in b neu sind (Waffe, Strahl, Wirkung)"""
    pa, pb = a.load(), b.load()
    return [(x, y, pb[x, y][:3]) for y in range(Z) for x in range(Z) if pb[x, y][3] and (not pa[x, y][3] or pa[x, y][:3] != pb[x, y][:3])]


def wischspur(c, diff, fb, dx):
    """Spur hinter der vorschnellenden Wirkung: die neuen Pixel versetzt in dunkleren Blattfarben, nur auf leeren Stellen"""
    px = c.load()
    for (x, y, f) in diff:
        for k, schritt in ((1, dx), (2, dx * 2)):
            xx = x + schritt
            if 0 <= xx < Z and not px[xx, y][3] and (x + y + k) % (k + 1) == 0:
                px[xx, y] = fb.dunkel[f] + (255,)


def funken(c, x0, y0, r, fb, n=10, s=0):
    for i in range(n):
        a = i * 2 * math.pi / n + s
        for t in (r - 2, r):
            setz(c, x0 + math.cos(a) * t, y0 + math.sin(a) * t * 0.8, fb.effekt[-1] if t == r - 2 else fb.effekt[0])
    setz(c, x0, y0, fb.weiss)


def ring(c, cx, cy, r, fb, dicht=1):
    for i in range(int(2 * math.pi * r)):
        a = i / r
        if (i // 2) % (2 if dicht else 3):
            continue
        setz(c, cx + math.cos(a) * r, cy + math.sin(a) * r * 0.45, fb.effekt[1 if i % 3 else 2])


def staub(c, cx, breite, fb, s):
    for i in range(breite):
        x = cx - breite // 2 + i
        h = int(abs(math.sin(i * 1.7 + s)) * 4)
        for y in range(BASIS - h, BASIS + 1):
            if (x + y + s) % 3 == 0 and not c.getpixel((x if 0 <= x < Z else 0, y))[3]:
                setz(c, x, y, fb.pal[len(fb.pal) // 2])


def angriff(im, start, fb):
    """6 Bilder ab start: Ausholen, Vorschnellen mit Spur, Treffer, Zurücknehmen"""
    ruhe, schlag, nach = zelle(im, start), zelle(im, start + 3), zelle(im, start + 4)
    rb = ruhe.getbbox() or (0, 0, Z, Z)
    diff = [d for d in differenz(ruhe, schlag) if d[0] < rb[0] + 6]        # nur was vor die Gestalt schnellt (Waffe, Strahl)
    links = min((x for x, y, f in diff), default=rb[0])
    yd = sorted(y for x, y, f in diff)[len(diff) // 2] if diff else 48
    b = [ruhe,
         schieb(schere(ruhe, 5), 3, 0),                      # Ausholen
         schieb(schere(ruhe, 9), 5, -1),                     # Gewicht ganz nach hinten (Haltebild)
         schieb(schere(schlag, -5), -5, 0),                  # Vorschnellen
         schieb(schere(nach, -2), -3, 0),                    # Treffer
         schieb(schere(ruhe, -1), -1, 0)]                    # Zurücknehmen
    wischspur(b[3], [(x - 5, y, f) for x, y, f in diff], fb, 3)
    funken(b[4], links - 3, yd, 6, fb, 8)
    funken(b[3], links - 5, yd, 3, fb, 6, 0.4)
    return b


def spezial(im, fb):
    bb = zelle(im, 18).getbbox() or (20, 10, 76, 93)
    cx, cy = (bb[0] + bb[2]) // 2, (bb[1] + bb[3]) // 2
    hub = [0, 2, 4, 5, 3, 1]
    radius = [0, 18, 28, 38, 44, 0]
    out = []
    for i in range(6):
        c = schieb(zelle(im, 18 + i), 0, -hub[i])
        if i == 3:
            c = umfaerben(c, fb.hell)                        # Aufleuchten
        if radius[i]:
            ring(c, cx, BASIS - 2, radius[i], fb, dicht=i < 4)
            ring(c, cx, cy - hub[i], max(8, radius[i] - 14), fb, dicht=False)
        for k in range(6 + 3 * i):                           # Funken steigen
            x = cx + int(math.sin(k * 2.3 + i) * (10 + k % 5 * 6))
            y = BASIS - 6 - ((k * 11 + i * 9) % (60))
            if not c.getpixel((max(0, min(Z - 1, x)), max(0, min(Z - 1, y))))[3]:
                setz(c, x, y, fb.effekt[k % 3])
        out.append(c)
    return out


def liegt_schon(im):
    """erstes Bild der Niederlage, in dem die Gestalt schon liegt (breiter als hoch), sonst None"""
    for i in range(6):
        bb = zelle(im, 30 + i).getbbox()
        if bb and (bb[2] - bb[0]) > 1.15 * (bb[3] - bb[1]):
            return i
    return None


def niederlage(im, fb):
    k = liegt_schon(im)
    if k is not None:                                        # handgezeichnete Liegepose behalten, Übergang dazwischen setzen
        steht = zelle(im, 30 + max(0, k - 1))
        liegt = zelle(im, 30 + k)
        b = [zelle(im, 30), schieb(schere(steht, 4), 1, 0), schieb(schere(stauche(steht, 0.9), 11), 3, 0), liegt, liegt.copy(), umfaerben(liegt, fb.dunkel)]
        bb = liegt.getbbox()
        staub(b[3], (bb[0] + bb[2]) // 2, bb[2] - bb[0], fb, 1)
        staub(b[4], (bb[0] + bb[2]) // 2, (bb[2] - bb[0]) // 2, fb, 2)
        return b
    knie = zelle(im, 31)
    liegt = stauche(liegend(knie), 0.78)                     # flach am Boden
    b = [zelle(im, 30), knie,
         schieb(schere(stauche(knie, 0.94), 5), 1, 0),         # sackt ein
         schieb(schere(stauche(knie, 0.88), 12), 2, 0),        # kippt nach hinten
         liegt,
         umfaerben(liegt, fb.dunkel)]
    bb = knie.getbbox()
    cx = (bb[0] + bb[2]) // 2
    staub(b[3], cx + 8, 30, fb, 1)
    staub(b[4], cx + 6, 44, fb, 2)
    return b


def bearbeite(pfad):
    im = lade(pfad)
    fb = Farben(im)
    neu = im.copy()
    for start, frames in ((6, angriff(im, 6, fb)), (12, angriff(im, 12, fb)), (18, spezial(im, fb)), (30, niederlage(im, fb))):
        for i, c in enumerate(frames):
            k = start + i
            neu.paste(leer(), ((k % 6) * Z, (k // 6) * Z))
            neu.paste(c, ((k % 6) * Z, (k // 6) * Z), c)
    farben_alt = {p[:3] for p in pixel(im) if p[3]}
    data = pixel(neu)
    assert neu.size == im.size == (576, 576)
    assert all(p[3] in (0, 255) and (p[3] == 0 or p[:3] in farben_alt) for p in data), pfad
    return im, neu


if __name__ == '__main__':
    for p in PFADE:
        _, neu = bearbeite(p)
        neu.save(os.path.join(ROOT, 'public', 'sprites', 'battle', f'enemy_hs_heiliger_{p}.png'))
        print(p)
