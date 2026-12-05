"""Vergleichsbilder der Überlagerungen (python3 tools/art/overlays/vergleich.py <ausgabe>):
ueber_karte.png    jede Überlagerung mit empfohlener Deckkraft und Mischart über einem Kartenausschnitt (vorher | nachher), kachelbare 2x2 gekachelt
blaetter.png       alle Blätter roh (alle Bilder) auf dunklem Grund
neben_vorlagen.png neben den vorhandenen Wetterkacheln C_08_weather"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'bh_kulissen'))
from PIL import Image, ImageDraw, ImageChops
import karte
SPR = os.path.join(karte.ROOT, 'public', 'sprites')
BG, TXT = (40, 42, 54, 255), (232, 216, 168, 255)
GRUND = {'ov_regenschleier': 'wx_salzmarkt', 'ov_schneefall': 'bh_kutschenhof', 'ov_nebelbank': 'wx_vergessmoor', 'ov_lichtkegel': 'cw_quittungsmarkt',
         'ov_gluehwuermchen': 'wx_vergessmoor', 'ov_funkenflug': 'ds_kalkmarkt', 'ov_gullydampf': 'cw_setzergasse', 'ov_mondlicht': 'altmarkt',
         'ov_staubtanz': 'cw_archivsaal', 'ov_gischt': 'vm_zollhafen'}


def mischen(grund, ov, alpha, blend):
    g = grund.convert('RGBA')
    o = ov.copy()
    a = o.split()[3].point(lambda v: int(v * alpha))
    if blend == 'ADD':                                                # wie Phaser ADD: Ziel + Quelle * Deckkraft
        rgb = Image.composite(o.convert('RGB'), Image.new('RGB', o.size, (0, 0, 0)), o.split()[3])
        add = ImageChops.add(g.convert('RGB'), rgb.point(lambda v: int(v * alpha)))
        return add.convert('RGBA')
    o.putalpha(a)
    g.alpha_composite(o)
    return g


def main(out):
    os.makedirs(out, exist_ok=True)
    man = json.load(open(os.path.join(SPR, 'manifest-overlays.json'), encoding='utf-8'))
    karten = karte.dump(*sorted(set(GRUND.values())))
    bilder = {k: karte.render(v) for k, v in karten.items()}
    S = 2
    zeilen = []
    for a in man['assets']:
        sheet = Image.open(os.path.join(SPR, a['file'])).convert('RGBA')
        w, h = a['frameWidth'], a['frameHeight']
        k = 0 if a['kachelbar'] is True else 1                        # nicht kachelbare: zweites Bild (Wirkung schon sichtbar)
        f0 = sheet.crop((k * w, 0, k * w + w, h))
        if a['kachelbar'] is True:
            ov = Image.new('RGBA', (w * 2, h * 2))
            for yy in (0, h):
                for xx in (0, w):
                    ov.alpha_composite(f0, (xx, yy))
        else:
            ov = f0
        kb = bilder.get(GRUND[a['id']])
        cx, cy = kb.width // 2 - ov.width // 2, kb.height // 2 - ov.height // 2
        grund = kb.crop((cx, cy, cx + ov.width, cy + ov.height))
        nach = mischen(grund, ov, a['alpha'], a['blend'])
        zeilen.append((a, grund.convert('RGBA'), nach))
    W = 2 * (2 * 128 * S + 30) + 20
    H = ((len(zeilen) + 1) // 2) * (128 * S + 30) + 10
    g = Image.new('RGBA', (W, H), BG)
    d = ImageDraw.Draw(g)
    for i, (a, vor, nach) in enumerate(zeilen):
        x, y = 10 + (i % 2) * (2 * 128 * S + 30), 10 + (i // 2) * (128 * S + 30)
        g.alpha_composite(vor.resize((vor.width * S, vor.height * S), Image.NEAREST), (x, y + 14))
        g.alpha_composite(nach.resize((nach.width * S, nach.height * S), Image.NEAREST), (x + 128 * S + 10, y + 14))
        d.text((x, y), f"{a['id']} ({GRUND[a['id']]}, Deckkraft {a['alpha']}, {a['blend']}, kachelbar: {a['kachelbar']}) vorher | nachher", fill=TXT)
    g.save(os.path.join(out, 'ueber_karte.png'))
    # rohe Blätter
    sheets = [Image.open(os.path.join(SPR, a['file'])).convert('RGBA') for a in man['assets']]
    b = Image.new('RGBA', (max(s.width for s in sheets) * 2 + 20, sum(s.height * 2 + 18 for s in sheets) + 10), BG)
    d = ImageDraw.Draw(b)
    y = 6
    for a, s in zip(man['assets'], sheets):
        d.text((8, y), a['id'] + ': ' + a['zweck'].translate(str.maketrans({'ü': 'ue', 'ö': 'oe', 'ä': 'ae', 'ß': 'ss'})), fill=TXT)
        b.alpha_composite(s.resize((s.width * 2, s.height * 2), Image.NEAREST), (8, y + 14))
        y += s.height * 2 + 18
    b.save(os.path.join(out, 'blaetter.png'))
    c08 = Image.open(os.path.join(SPR, 'fx', 'C_08_weather.png')).convert('RGBA')
    n = Image.new('RGBA', (c08.width * 2 + 420, c08.height * 2 + 30), BG)
    n.alpha_composite(c08.resize((c08.width * 2, c08.height * 2), Image.NEAREST), (10, 24))
    yy = 24
    for a, s in list(zip(man['assets'], sheets))[:3]:
        f0 = s.crop((0, 0, a['frameWidth'], a['frameHeight']))
        n.alpha_composite(f0.resize((f0.width * 2, f0.height * 2), Image.NEAREST), (c08.width * 2 + 40, yy)); yy += f0.height * 2 + 10
    ImageDraw.Draw(n).text((10, 6), 'Vorlage C_08_weather (Regen, Schnee, Asche, Nebel nicht nahtlos)     | NEU: Regen, Schnee, Nebel', fill=TXT)
    n.save(os.path.join(out, 'neben_vorlagen.png'))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(karte.ROOT, 'docs', 'art', 'agent-overlays'))
