"""Porträt-Grund vereinheitlichen (Seb 08.12.): transparente K1–K3-Dialogporträts bekommen den flachen Grund #252b38
wie die übrigen (C_, R_ …). Halbtransparente Kanten werden über den Grund gelegt. Aufruf aus dem Repo-Hauptordner:
python3 tools/art/claude_code/portraet_grund.py [--nur-zeigen]"""
import os, sys
from PIL import Image

GRUND = (37, 43, 56, 255)
ORDNER = 'public/sprites/portraits'
# K1–K3-Reihen (K4+ wie bh_/cw_/vme_/vmn_/vn_/s1b_/pvl_ bleiben unberührt)
PRE = ('X', 'kg', 'kgl', 'L', 'fs', 'wx', 'wxn', 'k2a', 'k2n', 'k3', 'k3e', 'k3h', 'k3n', 'ez', 'tm', 'ds', 'dsg', 'dsz', 'dan', 'zirkel',
       'sk', 'fasserin', 'nebel', 'nsw', 'starling2', 'haus')
AK_PRE = ('ez', 'k3', 'k3h', 'k3n', 'tm', 'wxn', 'zirkel')  # AK_<reihe>_…_emotions2.png (Zusatzstimmungen derselben Personen)


def gehoert(f):
    if not f.endswith('.png') or f.endswith('_bu.png'):
        return False
    teile = f.split('_')
    if teile[0] == 'AK':
        return teile[1] in AK_PRE
    return teile[0] in PRE


def main():
    nur = '--nur-zeigen' in sys.argv
    n = 0
    for f in sorted(os.listdir(ORDNER)):
        if not gehoert(f):
            continue
        p = os.path.join(ORDNER, f)
        im = Image.open(p).convert('RGBA')
        if im.getchannel('A').histogram()[0] <= 50:
            continue
        n += 1
        print(f)
        if not nur:
            bg = Image.new('RGBA', im.size, GRUND)
            bg.alpha_composite(im)
            bg.save(p)
    print(n, 'Porträts', 'gefunden' if nur else 'mit Grund versehen')


main()
