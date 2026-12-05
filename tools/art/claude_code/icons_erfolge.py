"""Erfolge-Atlas (src/data/erfolge.js): 16 neue Icons per Formen-Werkzeug, der Rest aus dem Codex-DL-Atlas übernommen.

Aufruf (im Repo-Wurzelordner):
  python3 tools/art/claude_code/icons_erfolge.py            -> public/sprites/ui/erfolge2_icons.png (+ _offen, + _32)
  python3 tools/art/claude_code/icons_erfolge.py --steam DIR -> zusätzlich je Erfolg DIR/<API>.png und DIR/<API>_offen.png in 256x256

Reihenfolge = Reihenfolge in src/data/erfolge.js (per node gelesen); 8 Spalten.
"""
import argparse, json, os, subprocess, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from formen import Teile, M

M['nebel'] = [(52, 60, 74), (84, 96, 112), (122, 136, 150), (164, 176, 186), (206, 214, 220)]
M['tuerkis'] = [(30, 60, 62), (46, 96, 96), (72, 150, 142), (111, 224, 208), (184, 244, 232)]
M['stein'] = [(40, 42, 50), (64, 66, 74), (94, 94, 98), (128, 126, 124), (162, 158, 150)]
M['moos'] = [(34, 48, 40), (52, 74, 56), (76, 104, 74), (108, 136, 96), (146, 170, 124)]

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
UI = os.path.join(ROOT, 'public', 'sprites', 'ui')
COLS = 8


# --- neue Motive (Koordinaten im 32er-Raster) ----------------------------------------------------------------------
def thron(t):  # Krone über einem Kissen
    t.poly('robe', [(4, 22), (28, 22), (30, 28), (2, 28)])
    t.poly('gold', [(5, 21), (5, 9), (10, 15), (16, 5), (22, 15), (27, 9), (27, 21)])
    t.line('gold', [(6, 20), (26, 20)], 3, level=1, flat=True)
    t.ell('wachs', [(14, 15), (18, 19)])
    t.ell('tuerkis', [(7, 16), (10, 19)])
    t.ell('tuerkis', [(22, 16), (25, 19)])
    t.px('gold', [(5, 8), (16, 4), (27, 8)], level=4)


def pfadwechsel(t):  # Wegweiser mit zwei Armen
    t.line('holz', [(16, 6), (16, 30)], 3)
    t.poly('holz', [(4, 8), (20, 8), (24, 11), (20, 14), (4, 14)])
    t.poly('holz', [(28, 16), (12, 16), (8, 19), (12, 22), (28, 22)])
    t.line('tuerkis', [(7, 11), (17, 11)], 1, level=3, flat=True)
    t.line('gold', [(15, 19), (25, 19)], 1, level=3, flat=True)
    t.poly('moos', [(8, 28), (24, 28), (26, 31), (6, 31)])


def pruefstein(t):  # Steinblock mit leuchtender Rune
    t.poly('stein', [(6, 28), (5, 12), (10, 5), (22, 4), (27, 10), (27, 28)])
    t.poly('stein', [(6, 28), (27, 28), (29, 31), (3, 31)], level=1)
    t.line('tuerkis', [(16, 9), (16, 23)], 2, level=3, flat=True)
    t.line('tuerkis', [(11, 13), (21, 19)], 2, level=3, flat=True)
    t.line('tuerkis', [(21, 13), (11, 19)], 2, level=4, flat=True)
    t.px('stein', [(9, 8), (12, 6)], level=4)


def glaeubige(t):  # drei Kerzen
    for x, h in ((5, 14), (13, 9), (21, 16)):
        t.poly('papier', [(x, h), (x + 6, h), (x + 6, 28), (x, 28)])
        t.ell('glut', [(x + 1, h - 7), (x + 5, h - 1)])
        t.px('glut', [(x + 3, h - 5)], level=4)
    t.poly('messing', [(2, 27), (30, 27), (28, 31), (4, 31)])


def heimkehr(t):  # Fahrkarte mit Laterne
    t.poly('papier', [(3, 9), (29, 6), (30, 24), (4, 27)])
    t.line('papier', [(8, 12), (8, 24)], 1, level=1, flat=True)
    t.line('tinte', [(12, 13), (25, 11)], 1, level=3, flat=True)
    t.line('tinte', [(12, 17), (22, 16)], 1, level=3, flat=True)
    t.ell('wachs', [(19, 19), (26, 26)])
    t.px('wachs', [(22, 22)], level=4)


def drei_pfade(t):  # drei Fläschchen
    for x, mat in ((3, 'tuerkis'), (12, 'wachs'), (21, 'gold')):
        t.ell(mat, [(x, 12), (x + 9, 28)])
        t.poly('stahl', [(x + 3, 6), (x + 6, 6), (x + 6, 13), (x + 3, 13)])
        t.poly('holz', [(x + 2, 3), (x + 7, 3), (x + 7, 6), (x + 2, 6)])
        t.px(mat, [(x + 2, 16)], level=4)


def aushang(farbe):  # Aushang-Zettel mit Stadtsiegel
    def f(t):
        t.poly('holz', [(2, 4), (30, 4), (30, 29), (2, 29)])
        t.poly('papier', [(6, 7), (25, 6), (27, 26), (7, 27)])
        for y in (11, 15, 19):
            t.line('tinte', [(10, y), (22, y - 1)], 1, level=3, flat=True)
        t.ell(farbe, [(18, 18), (27, 27)])
        t.px(farbe, [(21, 21)], level=4)
        t.ell('messing', [(14, 3), (18, 7)])
    return f


def nachtzug(t):  # Lok mit Laterne
    t.poly('eisen', [(4, 12), (20, 12), (20, 24), (4, 24)])
    t.poly('eisen', [(18, 6), (28, 6), (28, 24), (18, 24)])
    t.poly('tinte', [(21, 9), (26, 9), (26, 14), (21, 14)])
    t.poly('eisen', [(6, 5), (10, 5), (10, 12), (6, 12)])
    t.ell('nebel', [(3, 0), (11, 6)])
    t.ell('glut', [(1, 15), (6, 20)])
    for x in (6, 15, 23):
        t.ell('stahl', [(x - 3, 22), (x + 4, 29)])
        t.px('tinte', [(x, 25)], level=1)


def online(t):  # zwei Sprechrohre mit Leitung
    t.poly('messing', [(2, 5), (10, 3), (12, 11), (6, 12)])
    t.poly('messing', [(30, 21), (22, 20), (20, 28), (26, 30)])
    t.line('kette', [(9, 10), (14, 17), (18, 14), (23, 22)], 2)
    t.px('tuerkis', [(14, 9), (17, 8), (20, 10), (12, 22), (15, 24)], level=4)


def zelle(t):  # aufgebogene Gitterstäbe
    t.poly('stein', [(2, 3), (30, 3), (30, 29), (2, 29)])
    t.poly('tinte', [(5, 6), (27, 6), (27, 26), (5, 26)])
    t.line('eisen', [(9, 6), (9, 26)], 2)
    t.line('eisen', [(14, 6), (11, 14), (14, 26)], 2)
    t.line('eisen', [(19, 6), (23, 15), (19, 26)], 2)
    t.line('eisen', [(24, 6), (24, 26)], 2)
    t.line('eisen', [(5, 10), (27, 10)], 1, level=1, flat=True)
    t.px('nebel', [(16, 14), (17, 16)], level=3)


def rivale_bund(t):  # Vertrag mit zwei Siegeln
    t.poly('papier', [(4, 3), (26, 3), (28, 29), (6, 29)])
    t.poly('papier', [(3, 2), (27, 2), (27, 6), (3, 6)], level=1)
    for y in (10, 14):
        t.line('tinte', [(8, y), (23, y)], 1, level=3, flat=True)
    t.line('tinte', [(8, 18), (16, 18)], 1, level=3, flat=True)
    t.ell('wachs', [(6, 20), (15, 29)])
    t.ell('tuerkis', [(17, 20), (26, 29)])
    t.px('wachs', [(9, 23)], level=4)
    t.px('tuerkis', [(20, 23)], level=4)


def rivale_sieg(t):  # gekreuzte Klingen über Rest-Splitter
    t.line('stahl', [(4, 4), (24, 24)], 3)
    t.line('stahl', [(28, 4), (8, 24)], 3)
    t.line('messing', [(20, 26), (27, 19)], 2)
    t.line('messing', [(12, 26), (5, 19)], 2)
    t.ell('leder', [(24, 24), (29, 29)])
    t.ell('leder', [(3, 24), (8, 29)])
    t.px('stahl', [(6, 6), (26, 6)], level=4)
    t.ell('wachs', [(13, 12), (19, 18)])


def nebelnacht(t):  # Mondsichel im Nebel
    t.ell('papier', [(8, 1), (27, 20)])
    t.d.ellipse(t.P([(2, -4), (17, 11)]), fill=0)  # Sichel ausschneiden
    t.ell('nebel', [(1, 15), (17, 25)])
    t.ell('nebel', [(12, 17), (31, 28)])
    t.ell('nebel', [(4, 23), (20, 31)])
    t.px('papier', [(28, 4), (5, 6)], level=4)


def starling_k1(t):  # Brennglas mit Stern, Sprung im Glas
    t.line('messing', [(19, 19), (29, 29)], 3)
    t.ell('messing', [(2, 2), (22, 22)])
    t.ell('nebel', [(4, 4), (20, 20)], level=3)
    t.poly('gold', [(12, 6), (13, 10), (17, 11), (13, 13), (12, 18), (11, 13), (7, 11), (11, 10)])
    t.line('tinte', [(16, 5), (14, 9), (17, 13)], 1)
    t.px('gold', [(12, 11)], level=4)


def starling_k3(t):  # gelochter Fahrschein nach oben mit Stern
    t.poly('papier', [(3, 7), (29, 7), (29, 25), (3, 25)])
    t.line('tinte', [(6, 11), (18, 11)], 1)
    t.line('tinte', [(6, 15), (14, 15)], 1)
    t.line('gold', [(8, 21), (16, 17), (24, 19)], 1)
    t.poly('gold', [(23, 9), (24, 12), (27, 13), (24, 14), (23, 17), (22, 14), (19, 13), (22, 12)])
    t.ell('stein', [(24, 20), (27, 23)])


def _zwei(t):  # gemeinsames Koop-Zeichen: zwei Ermittler unten (P1 Hut, P2 Mütze)
    t.poly('filz', [(3, 31), (4, 25), (10, 25), (11, 31)])
    t.ell('papier', [(5, 20), (9, 24)], level=2)
    t.poly('filz', [(3, 20), (11, 20), (10, 18), (4, 18)])
    t.poly('leder', [(21, 31), (22, 25), (28, 25), (29, 31)])
    t.ell('papier', [(23, 20), (27, 24)], level=2)
    t.ell('messing', [(22, 17), (28, 21)])


def koop_dunscar(t):  # Fabrikschlot mit Glut und Rauch
    t.ell('asche', [(12, 0), (22, 6)])
    t.ell('asche', [(17, 2), (26, 8)], level=1)
    t.poly('russ', [(12, 6), (19, 6), (20, 27), (11, 27)])
    t.line('wachs', [(12, 10), (19, 10)], 1, level=2, flat=True)
    t.line('wachs', [(12, 16), (19, 16)], 1, level=2, flat=True)
    t.ell('glut', [(13, 19), (18, 25)])
    t.px('glut', [(15, 21)], level=4)
    _zwei(t)


def koop_briarholt(t):  # Dornenranke um eine türkise Blüte
    t.line('gruen', [(3, 18), (8, 9), (16, 5), (24, 9), (29, 18)], 2)
    t.px('holz', [(6, 12), (11, 6), (20, 6), (26, 12), (4, 16), (28, 15)], level=3)
    t.ell('tuerkis', [(11, 8), (21, 18)])
    t.ell('tuerkis', [(14, 11), (18, 15)], level=4)
    t.px('gold', [(16, 13)], level=4)
    _zwei(t)


def koop_varrowmouth(t):  # Wellen der Mündung mit Segel
    t.poly('papier', [(15, 2), (15, 14), (8, 14)])
    t.poly('holz', [(16, 3), (17, 3), (17, 16), (16, 16)])
    t.poly('holz', [(8, 15), (24, 15), (21, 19), (11, 19)])
    t.line('tuerkis', [(1, 21), (6, 18), (11, 21), (16, 18), (21, 21), (26, 18), (31, 21)], 2)
    t.line('nebel', [(13, 25), (16, 23), (19, 25)], 1, level=3)
    _zwei(t)


NEU = {
    'erf_thron': thron, 'erf_pfadwechsel': pfadwechsel, 'erf_pruefstein': pruefstein, 'erf_glaeubige': glaeubige,
    'erf_heimkehr': heimkehr, 'erf_drei_pfade': drei_pfade,
    'erf_nba_kettlegate': aushang('wachs'), 'erf_nba_wexmoor': aushang('moos'), 'erf_nba_dunscar': aushang('russ'), 'erf_nba_briarholt': aushang('tuerkis'),
    'erf_nachtzug': nachtzug, 'erf_online': online, 'erf_zelle': zelle, 'erf_rivale_bund': rivale_bund, 'erf_rivale_sieg': rivale_sieg,
    'erf_nebelnacht': nebelnacht, 'erf_starling_k1': starling_k1, 'erf_starling_k3': starling_k3,
    'erf_koop_dunscar': koop_dunscar, 'erf_koop_kapitel_5': koop_briarholt, 'erf_koop_varrowmouth': koop_varrowmouth,
}
# Übernahme aus dem Codex-DL-Atlas (neue Id -> alte Id)
ALT = {'erf_varrowmouth': 'erf_kapitel_6',
       # Runde 2 (04.12.2026): freie Motive aus dem alten DL-Atlas
       'erf_lueckenlos': 'erf_friedliche_stadt', 'erf_schwarzer_vermerk': 'erf_drei_feinde', 'erf_wx_akten': 'erf_register_geteilt',
       'erf_training': 'erf_zirkel_schichtbund', 'erf_feldforscher': 'erf_bestiarium_kettlegate', 'erf_gruendlich': 'erf_bestiarium_calderwick',
       'erf_lexikon': 'erf_lesestuecke_alle', 'erf_volle_kasse': 'erf_zirkel_salz', 'erf_tiergefaehrte': 'erf_tier',
       'erf_gegen_den_strich': 'erf_boss_unberuehrt_5', 'erf_ende_vor_gericht': 'erf_zirkel_waage',
       'erf_zunder_frei': 'erf_fasserin_bilanz', 'erf_ende_feierabend': 'erf_zirkel_lichtlose', 'erf_ende_gegenstimme': 'erf_buerge',
       'erf_ende_vollzaehlig': 'erf_grauspaeher_flucht', 'erf_ende_widerspruch': 'erf_lesestuecke_stadt', 'erf_ende_schmerzlos': 'erf_letztes_glas',
       'erf_ende_koenig': 'erf_fest', 'erf_ende_ismay': 'erf_nebelseiten', 'erf_wuerdig': 'erf_boss_unberuehrt_6'}


def offen(im):
    """Noch nicht erreicht: graue, abgedunkelte Prägung (wie der DL-Atlas)."""
    out = im.copy()
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if not a:
                continue
            l = (r * 0.3 + g * 0.59 + b * 0.11) / 255
            v = 0.18 + l * 0.42
            px[x, y] = (round(v * 210), round(v * 214), round(v * 228), a)
    return out


def ids():
    js = "import('./src/data/erfolge.js').then(m=>console.log(JSON.stringify(m.ERFOLGE.map(e=>[e.id,e.steam]))))"
    return json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--steam', metavar='DIR')
    parser.add_argument('--steam-groesse', type=int, choices=(64, 128, 256), default=256)
    parser.add_argument('--uebersicht', metavar='PNG', help='Vergleichstafel mit beiden Zuständen')
    args = parser.parse_args()
    liste = ids()
    bed = json.load(open(os.path.join(ROOT, 'src', 'data', 'packs', 'erfolge', 'bedingungen.json')))
    alt16 = Image.open(os.path.join(UI, 'erfolge_icons.png')).convert('RGBA')
    alt32 = Image.open(os.path.join(UI, 'erfolge_icons_32.png')).convert('RGBA')
    rows = (len(liste) + COLS - 1) // COLS
    a16 = Image.new('RGBA', (COLS * 16, rows * 16), (0, 0, 0, 0))
    a32 = Image.new('RGBA', (COLS * 32, rows * 32), (0, 0, 0, 0))
    einzel = {}
    for i, (eid, api) in enumerate(liste):
        if eid in NEU:
            ims = []
            for n in (16, 32):
                t = Teile(n)
                NEU[eid](t)
                ims.append(t.render())
            i16, i32 = ims
        else:
            k = bed[ALT.get(eid, eid)]['index']
            i16 = alt16.crop(((k % 10) * 16, (k // 10) * 16, (k % 10) * 16 + 16, (k // 10) * 16 + 16))
            i32 = alt32.crop(((k % 10) * 32, (k // 10) * 32, (k % 10) * 32 + 32, (k // 10) * 32 + 32))
        a16.paste(i16, ((i % COLS) * 16, (i // COLS) * 16))
        a32.paste(i32, ((i % COLS) * 32, (i // COLS) * 32))
        einzel[api] = i32
    a16.save(os.path.join(UI, 'erfolge2_icons.png'))
    offen(a16).save(os.path.join(UI, 'erfolge2_icons_offen.png'))
    a32.save(os.path.join(UI, 'erfolge2_icons_32.png'))
    if args.steam:
        os.makedirs(args.steam, exist_ok=True)
    if args.uebersicht:
        spalten = 4
        tafel = Image.new('RGB', (spalten * 250, 36 + ((len(liste) + spalten - 1) // spalten) * 94), (34, 37, 51))
        stift = ImageDraw.Draw(tafel)
        stift.text((12, 10), 'Steam-Erfolge  |  links erreicht  /  rechts gesperrt', fill='white')
    if args.steam or args.uebersicht:
        for i, (api, im) in enumerate(einzel.items()):
            x, y = 12 + i % 4 * 250, 36 + i // 4 * 94
            for j, (suffix, motiv) in enumerate([('', im), ('_offen', offen(im))]):
                grund = Image.new('RGBA', motiv.size, (26, 28, 44, 255))
                symbol = Image.alpha_composite(grund, motiv).convert('RGB')
                if args.steam:
                    symbol.resize((args.steam_groesse,) * 2, Image.Resampling.NEAREST).save(
                        os.path.join(args.steam, f'{api}{suffix}.png'))
                if args.uebersicht:
                    tafel.paste(symbol.resize((64, 64), Image.Resampling.NEAREST), (x + j * 70, y))
            if args.uebersicht:
                stift.text((x, y + 66), api, fill=(226, 225, 214))
        if args.uebersicht:
            tafel.save(args.uebersicht, optimize=True)
    print(len(liste), 'Erfolge,', len(NEU), 'neu gezeichnet')


if __name__ == '__main__':
    main()
