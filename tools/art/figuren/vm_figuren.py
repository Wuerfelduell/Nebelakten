# Bilder seit Paket PW von Hand, Skript nicht mehr ausführen
"""Zehn neue Einwohner für Varrowmouth (Kapitel 7): Laufblätter 16x32, 4 Richtungen x 4 Schritte wie die NPC-Blätter.
python3 tools/art/figuren/vm_figuren.py -> characters/fig_vme_<id>_walk.png, manifest-vm-einwohner.json
Schablonen und Ablauf aus tools/art/figuren/figuren.py; Palette aber wie die vorhandenen Varrowmouth-Figuren (vmn_*):
manifest-halbgott.json (= Codex-Palette). Dazu werden die Farbrampen, Hutfarben und der Umriss des Moduls auf diese Palette umgestellt."""
import hashlib, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import figuren as F
import pinsel
from pinsel import h3

F.PAL = pinsel.palette_aus('manifest-halbgott.json')
F.OUT = 0
HAUT = [5, 12, 13, 17]
F.HAUT = HAUT
F.HAAR.clear(); F.HAAR.update({'schwarz': [0, 7, 1], 'braun': [6, 8, 5], 'rot': [7, 30, 31], 'grau': [16, 19, 20, 21], 'blond': [9, 3, 4], 'weiss': [20, 21, 18, 22]})
F.STOFF.clear(); F.STOFF.update({
    'navy': [0, 1, 2, 16], 'ocker': [6, 9, 3, 4], 'teal': [1, 26, 25, 20], 'braun': [7, 6, 8, 5], 'grau': [2, 16, 19, 20], 'dunkel': [0, 7, 1, 2],
    'leder': [7, 6, 8, 5], 'creme': [8, 5, 12, 13], 'wein': [7, 23, 30], 'lila': [7, 27, 28, 29], 'oliv': [7, 11, 10, 15], 'schiefer': [1, 2, 16, 19],
    'rost': [7, 30, 31], 'schlamm': [7, 6, 8]})
F.FARBE_HUT.clear(); F.FARBE_HUT.update({'m': [0, 1, 2], 'M': [0, 0, 1], 'p': [21, 17, 22], 'P': [15, 21, 17], 'f': [7, 28, 27], 'F': [7, 7, 28],
                                         'w': [17, 22, 22], 'g': [26, 25, 24], 'G': [26, 26, 25], 't': [0, 0, 1],
                                         's': [9, 3, 4], 'S': [9, 9, 3], 'k': [0, 1, 2], 'K': [0, 0, 1]})
# schmalerer Kopf (6 statt 8 Pixel) wie die Varrowmouth-Figuren des Codex
F.KOPF_V = ["................", "................", "......hhhh......", ".....hhhhhh.....", ".....hhhhhh.....", ".....hHHHHh.....",
            ".....HHHHHH.....", ".....HeHHeH.....", ".....HHHHHH.....", "......HHHH......", "......HHHH......", ".......nn......."]
F.KOPF_H = ["................", "................", "......hhhh......", ".....hhhhhh.....", ".....hhhhhh.....", ".....hhhhhh.....",
            ".....hhhhhh.....", ".....hhhhhh.....", ".....hhhhhh.....", "......hhhh......", "......HHHH......", ".......nn......."]
F.KOPF_S = ["................", "................", "......hhhh......", ".....hhhhhh.....", ".....hhhHHH.....", ".....hhHHHH.....",
            ".....hhHHHHH....", ".....hhHHHeH....", ".....hHHHHHH....", "......HHHHH.....", "......HHHH......", ".......nnn......"]
_hut_alt = F.hut


def hut(g, fig, d):
    """neu: Südwester (Fischer), Helm (Zaunwächter); sonst die Hüte aus figuren.py"""
    if fig.hut not in ('suedwester', 'helm'):
        return _hut_alt(g, fig, d)
    seite = d in ('left', 'right')
    if fig.hut == 'suedwester':
        rows = ["......ssss......", ".....ssssss.....", "...SSSSSSSSSS...", "..S..........S.."] if not seite else \
               ["......ssss......", ".....sssssss....", "....SSSSSSSSSS..", "...S............"]
        start = 1
    else:
        rows = [".....kkkkkk.....", "....kkkkkkkk....", "....KKKKKKKK...."] if not seite else [".....kkkkkk.....", "....kkkkkkkk....", "...KKKKKKKKK...."]
        start = 1
    if d == 'up' and fig.hut == 'suedwester':
        rows = ["......ssss......", ".....ssssss.....", "...SSSSSSSSSS...", "...SSSSSSSSSS..."]
    for i, row in enumerate(rows):
        r = row[::-1] if d == 'left' else row
        for x, c in enumerate(r):
            if c != '.':
                F.setz(g, x, start + i, c)


F.hut = hut
_faerben_alt = F.faerben


def faerben(g, fig, d, f):
    """wie figuren.faerben, danach Stoffe körniger und eine Stufe dunkler im Schatten (Codex-Figuren sind dunkler und rauer)"""
    b = _faerben_alt(g, fig, d, f)
    for y in range(32):
        for x in range(16):
            c = g[y][x]
            if c in 'TKLlAP' and b.get(x, y) is not None:
                ramp = fig.f.get('P' if c == 'P' else ('K' if c in 'Kk' else c)) or fig.f['T']
                i = ramp.index(b.get(x, y)) if b.get(x, y) in ramp else None
                if i is not None and i > 0 and h3(x, y, 7 + f) < 0.28:
                    b.set(x, y, ramp[i - 1])
    return b


F.faerben = faerben


def _hand(d, a):
    if d == 'down':
        return 12, 21 + (0 if a >= 0 else -1)
    return {0: 8, 1: 5, -1: 11}[a], 21


def fischkorb(b, d, f, a, g):
    if d == 'up':
        return
    x0, y0 = _hand(d, a)
    x0 -= 1
    for y in range(y0 + 1, y0 + 4):
        for x in range(x0, x0 + 4):
            b.ton(x, y, [6, 8, 5], 0.8 - 0.2 * (x - x0) - (0.3 if (x + y) % 2 else 0), 0.1, 40)
    for x in range(x0, x0 + 4):
        b.set(x, y0, 21 if x % 2 else 18)
    b.set(x0 + 1, y0 - 1, 20); b.set(x0 + 2, y0 - 1, 0)


def netz(b, d, f, a, g):
    """Netzbündel über der Schulter"""
    if d == 'down':
        pts = [(x, y) for y in range(11, 20) for x in range(10, 14) if (x + y) % 2 == 0]
    elif d == 'right':
        pts = [(x, y) for y in range(11, 21) for x in range(2, 6) if (x + y) % 2 == 0]
    else:
        pts = [(x, y) for y in range(11, 21) for x in range(4, 12) if (x + y) % 2 == 0]
    for (x, y) in pts:
        b.set(x, y, 15 if (x * y) % 3 else 10)


def abzeichen(b, d, f, a, g):
    if d == 'down':
        b.set(7, 2, 4); b.set(8, 2, 3)
        for y in (15, 18, 21):
            b.set(7, y, 3)
    elif d == 'right':
        b.set(9, 2, 4)


def register(b, d, f, a, g):
    """Zollbuch / Register unter dem Arm"""
    if d == 'down':
        F.fl(b, 11, 15, 14, 19, [23, 30, 31]); b.set(12, 16, 22); b.set(13, 16, 22)
    elif d == 'right':
        F.fl(b, 8, 15, 11, 19, [23, 30, 31]); b.set(9, 16, 22); b.set(10, 16, 22)


def fass(b, d, f, a, g):
    """Fass auf der Schulter"""
    ramp = [6, 8, 5, 12]
    if d == 'down':
        x0, y0 = 9, 5
    elif d == 'right':
        x0, y0 = 2, 6
    else:
        x0, y0 = 3, 6
    for y in range(y0, y0 + 6):
        for x in range(x0, x0 + 6):
            if (y in (y0, y0 + 5)) and x in (x0, x0 + 5):
                continue
            b.ton(x, y, ramp, 0.8 - 0.1 * (x - x0), 0.15, 41)
    for x in range(x0, x0 + 6):
        b.set(x, y0 + 1, 16); b.set(x, y0 + 4, 16)


def pegelstange(b, d, f, a, g):
    """lange Pegelstange mit Teilstrichen, senkrecht neben der Figur"""
    x = 13 if d == 'down' else (2 if d == 'up' else {0: 9, 1: 6, -1: 11}[a])
    for y in range(4, 30):
        b.set(x, y, 22 if (y // 2) % 2 else 23)
    b.set(x, 3, 16)


def haken(b, d, f, a, g):
    if d == 'up':
        return
    x0, y0 = _hand(d, a)
    for y in range(y0, y0 + 6):
        b.set(x0, y, 20 if y % 2 else 16)
    b.set(x0 - 1, y0 + 6, 19); b.set(x0 - 2, y0 + 5, 19); b.set(x0 + 1, y0 + 6, 19)


def lumpen(b, d, f, a, g):
    """ausgefranster Mantelsaum, Flicken"""
    for x in range(16):
        if g[26][x] == 'T' and (x + f) % 3 == 0:
            b.set(x, 26, None)
    if d != 'up':
        b.set(6, 17, 15); b.set(7, 17, 15); b.set(6, 18, 15)


def eimer(b, d, f, a, g):
    if d == 'up':
        return
    x0, y0 = _hand(d, a)
    x0 -= 1
    for y in range(y0 + 1, y0 + 4):
        for x in range(x0, x0 + 4):
            if y == y0 + 3 and x in (x0, x0 + 3):
                continue
            b.ton(x, y, [16, 19, 20], 0.8 - 0.2 * (x - x0), 0.1, 42)
    b.set(x0 + 1, y0, 22); b.set(x0 + 2, y0, 12)                    # Muscheln
    b.set(x0 + 1, y0 - 1, 19); b.set(x0 + 2, y0 - 1, 19)


def brille(b, d, f, a, g):
    if d == 'down':
        for x in (5, 7, 8, 10):
            b.set(x, 7, 3)
        b.set(6, 6, 2); b.set(9, 6, 2)
    elif d == 'right':
        b.set(9, 7, 3); b.set(11, 7, 3); b.set(10, 6, 3)


def tinte(b, d, f, a, g):
    if d != 'up':
        for (x, y) in ((6, 18), (9, 21), (10, 16)):
            if g[y][x] != '.':
                b.set(x, y, 27)


def spiess(b, d, f, a, g):
    x = 13 if d == 'down' else (2 if d == 'up' else {0: 9, 1: 6, -1: 11}[a])
    for y in range(3, 30):
        b.set(x, y, 8 if y > 5 else 20)
    b.set(x, 2, 21); b.set(x - 1, 4, 19); b.set(x + 1, 4, 19)


def tasche(b, d, f, a, g):
    """Botentasche quer über der Brust"""
    if d == 'down':
        for t in range(0, 9):
            b.set(5 + t // 2 + 1, 13 + t, 6)
        F.fl(b, 9, 20, 12, 23, [7, 6, 8])
    elif d == 'right':
        F.fl(b, 4, 19, 7, 22, [7, 6, 8])


def schlamm(b, d, f, a, g):
    for y in range(26, 31):
        for x in range(16):
            if g[y][x] in 'LlS' and h3(x, y, f) < 0.7:
                b.set(x, y, 6 if y > 27 else 8)


Figur = F.Figur
EINWOHNER = {
    'vme_fischer': ('Joss Brack', 'Fischer', 'Südwester und Ölzeug, Fischkorb', Figur('ocker', 'dunkel', 'mantel', haar='grau', hut='suedwester', extras=(fischkorb,))),
    'vme_netzflickerin': ('Ama Sorr', 'Netzflickerin', 'Kopftuch, petrolfarbenes Kleid, Netzbündel über der Schulter',
                          Figur('teal', 'teal', 'rock', haar='braun', frisur='kapuze', extras=(netz,))),
    'vme_zoellnerin': ('Hesk Marr', 'Zöllnerin', 'Dienstmütze mit Abzeichen, dunkelblauer Mantel mit Messingknöpfen, Zollbuch',
                       Figur('navy', 'dunkel', 'mantel', haar='schwarz', hut='muetze', extras=(abzeichen, register))),
    'vme_schauermann': ('Kolt Ebber', 'Schauermann', 'breit, rotes Haar, Fass auf der Schulter', Figur('braun', 'leder', 'hose', haar='rot', breit=True, extras=(fass,))),
    'vme_pegelwaerter': ('Aldo Fenn', 'Pegelwärter', 'Mütze, schiefergrauer Mantel, lange Pegelstange', Figur('schiefer', 'dunkel', 'mantel', haar='weiss', hut='muetze', extras=(pegelstange,))),
    'vme_wrackgaenger': ('Pell Udo', 'Wrackgänger', 'langes graues Haar, zerlumpter olivgrüner Mantel, Enterhaken', Figur('oliv', 'dunkel', 'mantel', haar='grau', frisur='lang', extras=(lumpen, haken))),
    'vme_muschelsammlerin': ('Wren Tally', 'Muschelsammlerin', 'Haarknoten, cremefarbener Rock, Eimer mit Muscheln', Figur('creme', 'creme', 'rock', haar='blond', frisur='dutt', extras=(eimer,))),
    'vme_registerschreiber': ('Tobin Lacke', 'Registerschreiber', 'Halbglatze, Brille, grauer Rock mit Tintenflecken, Register', Figur('grau', 'dunkel', 'mantel', haar='grau', frisur='glatze', extras=(brille, tinte, register))),
    'vme_zaunwaechter': ('Brem Ostley', 'Zaunwächter', 'Helm, weinroter Waffenrock, Spieß', Figur('wein', 'dunkel', 'hose', haar='braun', hut='helm', extras=(spiess,))),
    'vme_schlicklaeuferin': ('Nim Corrow', 'Schlickläuferin', 'rotes Haar, rostfarbene Jacke, Botentasche, schlammige Beine', Figur('rost', 'braun', 'hose', haar='rot', extras=(tasche, schlamm))),
}

if __name__ == '__main__':
    od = os.path.join(F.ROOT, 'public', 'sprites', 'characters')
    assets = []
    for nid, (name, rolle, look, fig) in EINWOHNER.items():
        im = F.blatt(fig)
        F.pruefe(nid, im)
        p = os.path.join(od, f'fig_{nid}_walk.png')
        im.save(p)
        assets.append({'id': f'fig_{nid}', 'npc': nid, 'name': name, 'rolle': rolle, 'aussehen': look, 'file': f'characters/fig_{nid}_walk.png',
                       'width': 64, 'height': 128, 'frameWidth': 16, 'frameHeight': 32, 'rows': F.DIRS, 'framesPerRow': 4,
                       'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest()})
        print(nid)
    json.dump({'version': 1, 'batch': 'vm-einwohner', 'palette': 'manifest-halbgott.json', 'erzeugt': 'python3 tools/art/figuren/vm_figuren.py',
               'layout': '64x128, Reihen unten/links/rechts/oben, je 4 Schritte, Fußlinie y=30', 'assets': assets},
              open(os.path.join(F.ROOT, 'public', 'sprites', 'manifest-vm-einwohner.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
