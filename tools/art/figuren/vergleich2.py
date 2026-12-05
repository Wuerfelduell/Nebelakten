"""Vergleichsbilder Figuren Runde 2 (python3 tools/art/figuren/vergleich2.py <ref>): bisheriges Leihblatt (Stand <ref>) | neues Blatt; neben Vorlagen."""
import io, json, os, subprocess, sys
from PIL import Image, ImageDraw
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SPR = os.path.join(ROOT, 'public', 'sprites')
OUT = os.path.join(ROOT, 'docs', 'art', 'agent-figuren2')
ALT = {'cwz_sammlerin': 'cwn_e_waescherin.png', 'cwz_tuersteherin': 'cwn_e_waescherin.png', 'cwz_waffenwart': 'cwn_e_griffmacherin.png',
       'cwz_letternfrau': 'cwn_e_archivdienerin.png', 'ds_waffenhaendlerin': 'ds_waffenhaendler_walk.png', 'ds_kleiderhaendlerin': 'ds_schneider_walk.png',
       'ds_kraeuterfrau': 'ds_kraeuterfrau_walk.png', 'dsa_apothekerin': 'dsa_apothekerin_walk.png', 'dsg_naeherin': 'dsg_naeherin_walk.png', 'dsg_heizer': 'dsg_heizer_walk.png'}
TEIL = {'cwz_sammlerin': 'Dora Nell und Lene Riegel', 'cwz_tuersteherin': 'Dora Nell und Margit Asch', 'cwz_waffenwart': 'Hanna Krell',
        'cwz_letternfrau': 'Berta Voss', 'ds_waffenhaendlerin': 'umgefaerbte Griffmacherin (Calderwick)', 'ds_kleiderhaendlerin': 'umgefaerbte Waescherin (Calderwick)',
        'ds_kraeuterfrau': 'umgefaerbte Marktfrau (Calderwick)', 'dsa_apothekerin': 'umgefaerbte Archivdienerin (Calderwick)',
        'dsg_naeherin': 'umgefaerbte Naeherin (Briarholt)', 'dsg_heizer': 'umgefaerbter Aufseher (Kettlegate/Dunscar)'}
BG, TXT = (40, 42, 54, 255), (232, 216, 168, 255)
ascii_ = lambda s: s.translate(str.maketrans({'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss', 'Ä': 'Ae', 'Ö': 'Oe', 'Ü': 'Ue'}))


def alt(ref, datei):
    data = subprocess.run(['git', 'show', f'{ref}:public/sprites/characters/{datei}'], capture_output=True, cwd=ROOT).stdout
    return Image.open(io.BytesIO(data)).convert('RGBA')


def main(ref, scale=2):
    os.makedirs(OUT, exist_ok=True)
    man = json.load(open(os.path.join(SPR, 'manifest-figuren-eigen2.json'), encoding='utf-8'))
    boden = Image.open(os.path.join(SPR, 'tilesets', 'cw_amt.png')).convert('RGBA').crop((0, 0, 16, 16))
    zeile_h = 128 * scale + 26
    W = (64 * 2 + 40) * scale + 360
    out = Image.new('RGBA', (W * 2, zeile_h * 5 + 40), BG)
    d = ImageDraw.Draw(out)
    d.text((12, 8), 'Eigene Laufblaetter Runde 2: links das bisherige Leihblatt, rechts das neue Blatt', fill=TXT)
    for i, a in enumerate(man['assets']):
        col, row = i % 2, i // 2
        x0, y0 = col * W + 12, 30 + row * zeile_h
        tafel = Image.new('RGBA', (64 * 2 + 24, 128))
        for y in range(0, 128, 16):
            for x in range(0, tafel.width, 16):
                tafel.alpha_composite(boden, (x, y))
        tafel.alpha_composite(alt(ref, ALT[a['npc']]), (0, 0))
        tafel.alpha_composite(Image.open(os.path.join(SPR, a['file'])).convert('RGBA'), (64 + 24, 0))
        out.alpha_composite(tafel.resize((tafel.width * scale, 256), Image.NEAREST), (x0, y0 + 16))
        d.text((x0, y0), ascii_(f"{a['name']} ({a['stadt']}) - vorher: {TEIL[a['npc']]}"), fill=TXT)
        d.text((x0 + tafel.width * scale + 10, y0 + 30), ascii_(a['aussehen'])[:52], fill=TXT)
        d.text((x0 + tafel.width * scale + 10, y0 + 44), ascii_(a['aussehen'])[52:104], fill=TXT)
    out.save(os.path.join(OUT, 'vorher_nachher_figuren.png'))
    refs = ['cwn_e_bote.png', 'cwn_e_nachtsetzer.png', 'cwn_e_griffmacherin.png', 'k3e_schichtwitwe_walk.png', 'ds_einwohner_4.png', 'fig_cwz_pfandmeister_walk.png', 'fig_cwz_schaetzerin_walk.png']
    teile = [Image.open(os.path.join(SPR, a['file'])).convert('RGBA') for a in man['assets']] + [Image.open(os.path.join(SPR, 'characters', r)).convert('RGBA') for r in refs]
    b = Image.new('RGBA', (len(teile) * 20 + 8, 2 * 34 + 24), BG)
    for y in range(20, b.height, 16):
        for x in range(0, b.width, 16):
            b.alpha_composite(boden, (x, y))
    for i, t in enumerate(teile):
        b.alpha_composite(t.crop((0, 0, 16, 32)), (4 + i * 20, 22)); b.alpha_composite(t.crop((16, 64, 32, 96)), (4 + i * 20, 22 + 34))
    b = b.resize((b.width * 4, b.height * 4), Image.NEAREST)
    ImageDraw.Draw(b).text((12, 8), 'NEU (10)' + ' ' * 112 + '| Vorlagen: Bote, Nachtsetzer, Griffmacherin, Schichtwitwe, Einwohnerin (Dunscar), Runde 1: Pfandmeister, Schaetzerin', fill=TXT)
    b.save(os.path.join(OUT, 'gesamt_neben_vorlagen.png'))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'HEAD')
