# Bilder seit Paket PW von Hand, Skript nicht mehr ausführen
"""Zweite Runde eigener Laufblätter (16x32, 4 Richtungen x 4 Schritte wie die NPC-Blätter) für zehn Figuren mit geliehenem Bild:
vier Calderwicker Zirkelfiguren (teilten Blätter mit Calderwicker Einwohnerinnen) und sechs Dunscarer Figuren (umgefärbte Figuren aus
Calderwick, Briarholt und Kettlegate). python3 tools/art/figuren/figuren2.py -> characters/fig_<id>_walk.png, manifest-figuren-eigen2.json
Gleiche Schablonen, Palette (manifest-figuren_nachzuegler.json) und Prüfung wie tools/art/figuren/figuren.py; neue Beigaben unten."""
import hashlib, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import figuren as F
from figuren import Figur, STOFF, HAUT, fl, schal, brille, russ, kragen, blatt, pruefe, DIRS, ROOT
from pinsel import h3

STOFF.update({'wein': [17, 27, 6], 'russ': [29, 20, 13, 10], 'hemd': [3, 4, 31], 'nachtblau': [22, 5, 1, 25]})
HOLZ = [19, 27, 6, 30]
EISEN = [13, 16, 3, 4]
MESSING = [6, 30, 23]


def _hand(d, a, unten=True):
    """Position der vorderen Hand: Blick nach unten rechts am Körper, seitlich je nach Armschwung"""
    if d == 'down':
        return 12, 21 + (0 if a >= 0 else -1)
    return {0: 8, 1: 5, -1: 11}[a], 21


def sack(b, d, f, a, g):
    """Sammelsack über der Schulter"""
    ramp = [12, 30, 18, 11]
    if d == 'down':
        for y in range(11, 20):
            for x in range(11, 15):
                if not (y in (11, 19) and x in (11, 14)):
                    b.ton(x, y, ramp, 0.8 - 0.15 * (x - 11) - (0.25 if (x + y) % 4 == 0 else 0), 0.15, 40)
        b.set(10, 12, 19); b.set(9, 13, 19)
    elif d == 'right':
        for y in range(11, 21):
            for x in range(1, 6):
                if not (y in (11, 20) and x in (1, 5)):
                    b.ton(x, y, ramp, 0.75 - 0.12 * (x - 1) - (0.25 if (x + y) % 4 == 0 else 0), 0.15, 40)
        for x in range(5, 9):
            b.set(x, 12, 19)
    else:
        for y in range(11, 22):
            for x in range(4, 12):
                if not (y in (11, 21) and x in (4, 11)):
                    b.ton(x, y, ramp, 0.75 - 0.08 * (x - 4) - (0.25 if (x + y) % 4 == 0 else 0), 0.15, 40)
        b.set(7, 11, 19); b.set(8, 11, 19)


def schluessel(b, d, f, a, g):
    if d == 'down':
        for (x, y, c) in ((5, 22, 23), (4, 23, 30), (6, 23, 30), (5, 24, 23), (4, 25, 6)):
            b.set(x, y, c)
    elif d == 'right':
        for (x, y, c) in ((9, 22, 23), (8, 23, 30), (10, 23, 30), (9, 24, 23)):
            b.set(x, y, c)


def degen(b, d, f, a, g):
    """Degen am Gürtel, Korb aus Messing"""
    if d == 'down':
        b.set(4, 21, 23); b.set(3, 21, 30)
        for y in range(22, 29):
            b.set(3, y, 4 if y < 26 else 3)
    elif d == 'right':
        b.set(9, 21, 23); b.set(10, 21, 30)
        for t in range(0, 7):
            b.set(8 - t, 22 + t // 2 + t // 3, 4 if t < 4 else 3)
    else:
        for y in range(21, 28):
            b.set(12, y, 3)
        b.set(12, 20, 23)


def setzkasten(b, d, f, a, g):
    """Setzkasten mit Fächern vor dem Bauch"""
    if d == 'up':
        return
    x0, y0, w = (5, 17, 6) if d == 'down' else (8, 16, 5)
    for y in range(y0, y0 + 4):
        for x in range(x0, x0 + w):
            rand = y in (y0, y0 + 3) or x in (x0, x0 + w - 1)
            b.set(x, y, 27 if rand else (17 if (x + y) % 2 else 13))
    b.set(x0 + 1, y0 + 1, 3); b.set(x0 + 3, y0 + 2, 4)


def amulette(b, d, f, a, g):
    if d == 'down':
        for (x, y, c) in ((5, 13, 23), (6, 14, 30), (7, 15, 28), (8, 15, 23), (9, 14, 30), (10, 13, 23), (7, 16, 0)):
            b.set(x, y, c)
    elif d == 'right':
        b.set(9, 13, 23); b.set(9, 14, 28); b.set(10, 15, 23)


def klingen(b, d, f, a, g):
    """Bündel aus Stockdegen und Klingen unter dem Arm"""
    if d == 'down':
        for i, (x, c) in enumerate(((12, 27), (13, 3), (14, 6))):
            for y in range(12 + i, 25 - i):
                b.set(x, y, c)
        b.set(13, 11, 23)
    elif d == 'right':
        for i, c in enumerate((27, 3, 6)):
            for t in range(0, 11):
                b.set(4 + t // 2 + i, 12 + t, c) if 0 <= 4 + t // 2 + i < 16 else None
    else:
        for i, (x, c) in enumerate(((2, 27), (3, 3))):
            for y in range(12, 24):
                b.set(x, y, c)


def hutschachtel(b, d, f, a, g):
    if d == 'up':
        return
    x0, y0 = _hand(d, a)
    x0 -= 1
    for y in range(y0, y0 + 4):
        for x in range(x0, x0 + 4):
            if y == y0 and x in (x0, x0 + 3):
                continue
            b.ton(x, y, [21, 14, 3], 0.8 - 0.2 * (x - x0), 0.1, 41)
    for x in range(x0, x0 + 4):
        b.set(x, y0 + 1, 31)
    b.set(x0 + 1, y0 - 1, 31)


def kraeuterkorb(b, d, f, a, g):
    if d == 'up':
        return
    x0, y0 = _hand(d, a)
    x0 -= 1
    for y in range(y0 + 1, y0 + 4):
        for x in range(x0, x0 + 4):
            b.ton(x, y, [19, 30, 18], 0.8 - 0.18 * (x - x0) - (0.3 if (x + y) % 2 == 0 else 0), 0.1, 42)
    for x in range(x0 - 1, x0 + 5):
        b.set(x, y0, 28 if x % 2 else 15)
    b.set(x0 + 1, y0 - 1, 15); b.set(x0 + 3, y0 - 1, 28); b.set(x0 + 2, y0 - 2, 15)


def kraeuterbund(b, d, f, a, g):
    if d == 'down':
        for (x, y, c) in ((4, 20, 15), (4, 21, 28), (5, 21, 15), (4, 22, 19)):
            b.set(x, y, c)


def flasche(b, d, f, a, g):
    if d == 'up':
        return
    x, y = _hand(d, a)
    b.set(x, y - 1, 30)
    for yy in range(y, y + 3):
        b.set(x, yy, 28 if yy > y else 0)
        b.set(x + 1, yy, 8)


def reisetasche(b, d, f, a, g):
    if d == 'up':
        return
    x0, y0 = _hand(d, a)
    x0 -= 1
    for y in range(y0 + 1, y0 + 5):
        for x in range(x0, x0 + 4):
            b.set(x, y, 21 if (x + y) % 3 else 27)
    b.set(x0 + 1, y0, 19); b.set(x0 + 2, y0, 19)
    for x in range(x0, x0 + 4):
        b.set(x, y0 + 1, 19)


def schaufel(b, d, f, a, g):
    """Kohlenschaufel: Stiel in der Hand, Blatt unten"""
    if d == 'up':
        for y in range(13, 26):
            b.set(13, y, 27)
        return
    if d == 'down':
        for y in range(13, 26):
            b.set(13, y, 27 if y % 3 else 6)
        for y in range(25, 29):
            for x in range(12, 15):
                b.set(x, y, 16 if x < 14 else 13)
    else:
        x0 = {0: 9, 1: 7, -1: 11}[a]
        for t in range(0, 12):
            b.set(x0 - t // 3, 14 + t, 27)
        for y in range(26, 29):
            for x in range(x0 - 6, x0 - 3):
                b.set(x, y, 16 if y < 28 else 13)


def halstuch_rot(b, d, f, a, g):
    for x in range(5, 11):
        if g[12][x] != '.':
            b.set(x, 12, 27)
    if d == 'down':
        b.set(8, 13, 27); b.set(8, 14, 6)


FIGUREN2 = {
    'cwz_sammlerin': ('Sammlerin Margit Asch', 'Calderwick', 'grauer Haarknoten, langer weinroter Mantel, Sammelsack über der Schulter',
                      Figur('wein', 'dunkel', 'mantel', haar='grau', frisur='dutt', extras=(sack,))),
    'cwz_tuersteherin': ('Lene Riegel', 'Calderwick', 'breit, Melone, violettgrauer Mantel, Schlüsselbund am Gürtel',
                         Figur('lila', 'dunkel', 'mantel', haar='braun', hut='melone', breit=True, extras=(schluessel,))),
    'cwz_waffenwart': ('Waffenwartin Hedda Kling', 'Calderwick', 'kurzes rotes Haar, Lederschürze über dunkler Jacke, Degen mit Messingkorb',
                       Figur('schiefer', 'dunkel', 'hose', haar='rot', schuerze='leder', extras=(degen,))),
    'cwz_letternfrau': ('Letternfrau Ilse Zeile', 'Calderwick', 'langes braunes Haar, beiges Kleid, Kette aus Amuletten, Setzkasten vor dem Bauch',
                        Figur('beige', 'braun', 'rock', haar='braun', frisur='lang', extras=(amulette, setzkasten))),
    'ds_waffenhaendlerin': ('Waffenhändlerin Greta Hask', 'Dunscar', 'schwarzer Knoten, blaugrauer Mantel, Bündel aus Stockdegen unter dem Arm',
                            Figur('navy', 'dunkel', 'mantel', haar='schwarz', frisur='dutt', extras=(klingen,))),
    'ds_kleiderhaendlerin': ('Kleiderhändlerin Wilma Rook', 'Dunscar', 'Federhut, olivgrünes Kleid, weißer Kragen, Hutschachtel in der Hand',
                             Figur('oliv', 'oliv', 'rock', haar='rot', hut='feder', extras=(kragen, hutschachtel))),
    'ds_kraeuterfrau': ('Kräuterhändlerin Hester Wynn', 'Dunscar', 'Kapuzentuch, braunes Kleid, grüne Schürze, Kräuterkorb und Kräuterbund',
                        Figur('braun', 'braun', 'rock', haar='grau', frisur='kapuze', schuerze='gruen', extras=(kraeuterkorb, kraeuterbund))),
    'dsa_apothekerin': ('Apothekerin Edda Kalb', 'Dunscar', 'grauer Knoten, heller Kittel, Brille, Arzneiflasche',
                        Figur('hemd', 'dunkel', 'mantel', haar='grau', frisur='dutt', extras=(brille, flasche))),
    'dsg_naeherin': ('Näherin Lene Faden', 'Dunscar', 'langes schwarzes Haar, schieferblaues Reisekleid, roter Schal, Reisetasche',
                     Figur('schiefer', 'schiefer', 'rock', haar='schwarz', frisur='lang', extras=(schal, reisetasche))),
    'dsg_heizer': ('Heizer Bodo Ruß', 'Dunscar', 'kahl, breit, nackte Unterarme, rußiges Unterhemd, rotes Halstuch, Kohlenschaufel',
                   Figur('russ', 'dunkel', 'hose', haar='schwarz', frisur='glatze', breit=True, extras=(russ, halstuch_rot, schaufel))),
}
FIGUREN2['dsg_heizer'][3].f['A'] = HAUT                               # Ärmel hochgekrempelt

if __name__ == '__main__':
    od = os.path.join(ROOT, 'public', 'sprites', 'characters')
    assets = []
    for nid, (name, stadt, look, fig) in FIGUREN2.items():
        im = blatt(fig)
        pruefe(nid, im)
        p = os.path.join(od, f'fig_{nid}_walk.png')
        im.save(p)
        assets.append({'id': f'fig_{nid}', 'npc': nid, 'name': name, 'stadt': stadt, 'aussehen': look, 'file': f'characters/fig_{nid}_walk.png',
                       'width': 64, 'height': 128, 'frameWidth': 16, 'frameHeight': 32, 'rows': DIRS, 'framesPerRow': 4,
                       'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest()})
        print(nid)
    json.dump({'version': 1, 'batch': 'figuren-eigen2', 'palette': 'manifest-figuren_nachzuegler.json', 'erzeugt': 'python3 tools/art/figuren/figuren2.py',
               'layout': '64x128, Reihen unten/links/rechts/oben, je 4 Schritte (Stand, Schritt, Stand, Schritt), Fußlinie y=30', 'assets': assets},
              open(os.path.join(ROOT, 'public', 'sprites', 'manifest-figuren-eigen2.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
