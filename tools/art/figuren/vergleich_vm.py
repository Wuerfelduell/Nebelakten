"""Vergleichsbilder Varrowmouth-Einwohner (python3 tools/art/figuren/vergleich_vm.py):
gesamt_neben_vorlagen.png  die zehn neuen Figuren (vorn, seitlich) neben Codex-Figuren aus Varrowmouth
blaetter.png               alle zehn Laufblätter
vorher_nachher_orte.png    Kartenausschnitt um den Standplatz ohne und mit Figur (Karten über tools/art/bh_kulissen/karte.py)"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', 'bh_kulissen'))
from PIL import Image, ImageDraw
import karte
ROOT = karte.ROOT
SPR = os.path.join(ROOT, 'public', 'sprites')
OUT = os.path.join(ROOT, 'docs', 'art', 'agent-vm-einwohner')
BG, TXT = (40, 42, 54, 255), (232, 216, 168, 255)
REFS = ['vmn_fischerin', 'vmn_faehrmann', 'vmn_zollknecht', 'vmn_taucherin', 'vmn_zollschreiber', 'vmn_tam_verrin', 'vmn_schlickmutter']
asc = lambda s: s.translate(str.maketrans({'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss', 'Ä': 'Ae', 'Ö': 'Oe', 'Ü': 'Ue'}))


def main():
    os.makedirs(OUT, exist_ok=True)
    man = json.load(open(os.path.join(SPR, 'manifest-vm-einwohner.json'), encoding='utf-8'))
    neu = [Image.open(os.path.join(SPR, a['file'])).convert('RGBA') for a in man['assets']]
    alt = [Image.open(os.path.join(SPR, 'characters', r + '.png')).convert('RGBA') for r in REFS]
    S = 5
    g = Image.new('RGBA', ((len(neu) + len(alt)) * 36 * S // 2 + 40, 32 * S + 24), BG)
    for i, im in enumerate(neu + alt):
        x = 10 + i * 36 * S // 2 + (20 if i >= len(neu) else 0)
        g.alpha_composite(im.crop((0, 0, 16, 32)).resize((16 * S // 2 * 2 // 2 * 1, 32 * S // 2 * 2 // 2), Image.NEAREST) if False else im.crop((0, 0, 16, 32)).resize((40, 80), Image.NEAREST), (x, 20))
        g.alpha_composite(im.crop((16, 64, 32, 96)).resize((40, 80), Image.NEAREST), (x + 40, 20))
    ImageDraw.Draw(g).text((10, 4), 'NEU: zehn Varrowmouth-Einwohner (vorn, seitlich)' + ' ' * 70 + '| Vorlagen: Codex-Figuren aus Varrowmouth', fill=TXT)
    g.save(os.path.join(OUT, 'gesamt_neben_vorlagen.png'))
    b = Image.new('RGBA', (5 * (64 * 2 + 10) + 10, 2 * (128 * 2 + 24) + 10), BG)
    d = ImageDraw.Draw(b)
    for i, (a, im) in enumerate(zip(man['assets'], neu)):
        x, y = 10 + (i % 5) * (64 * 2 + 10), 10 + (i // 5) * (128 * 2 + 24)
        b.alpha_composite(im.resize((128, 256), Image.NEAREST), (x, y + 14))
        d.text((x, y), asc(a['name'] + ', ' + a['rolle'])[:22], fill=TXT)
    b.save(os.path.join(OUT, 'blaetter.png'))
    # Orte
    js = "import('" + ROOT + "/tests/helpers.js').then(({loadContent})=>{const c=loadContent(); const o=[]; for (const m of Object.values(c.maps)) for (const n of m.npcs||[]) if (String(n.id).startsWith('vme_')) o.push([m.id, n.id, n.tile]); console.log(JSON.stringify(o))})"
    plaetze = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, cwd=ROOT).stdout)
    karten = karte.dump(*sorted({p[0] for p in plaetze}))
    bilder = {k: karte.render(v) for k, v in karten.items()}
    R = 6
    zell = (2 * R + 1) * 16
    o = Image.new('RGBA', (2 * (2 * zell * 2 + 30) + 10, 5 * (zell * 2 + 26) + 10), BG)
    d = ImageDraw.Draw(o)
    for i, (mid, nid, (tx, ty)) in enumerate(plaetze):
        kb = bilder[mid]
        box = ((tx - R) * 16, (ty - R) * 16, (tx + R + 1) * 16, (ty + R + 1) * 16)
        vor = Image.new('RGBA', (zell, zell), BG); vor.alpha_composite(kb.crop(box).convert('RGBA'), (0, 0))
        nach = vor.copy()
        fig = next(im for a, im in zip(man['assets'], neu) if a['npc'] == nid).crop((0, 0, 16, 32))
        nach.alpha_composite(fig, (R * 16, R * 16 - 16 + 1))
        x, y = 10 + (i % 2) * (2 * zell * 2 + 30), 10 + (i // 2) * (zell * 2 + 26)
        o.alpha_composite(vor.resize((zell * 2, zell * 2), Image.NEAREST), (x, y + 16))
        o.alpha_composite(nach.resize((zell * 2, zell * 2), Image.NEAREST), (x + zell * 2 + 10, y + 16))
        d.text((x, y), f'{mid}: {nid} (vorher | nachher)', fill=TXT)
    o.save(os.path.join(OUT, 'vorher_nachher_orte.png'))


if __name__ == '__main__':
    main()
