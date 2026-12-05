"""Vergleichsbilder (python3 tools/art/heilige_bewegung/vergleich.py <ausgabe>): je Pfad vorher/nachher der geänderten Reihen
(attack1, special, defeated), 2-fach. Vorher aus git QUELLE."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import bewegung as B
from PIL import Image, ImageDraw
BG, TXT = (40, 42, 54, 255), (232, 216, 168, 255)


def main(out):
    os.makedirs(out, exist_ok=True)
    for gruppe, pfade in (('a', B.PFADE[:5]), ('b', B.PFADE[5:])):
        reihen = [(1, 'attack1'), (3, 'special'), (5, 'defeated')]
        h = 96 * 2
        g = Image.new('RGBA', (576 * 2 * 2 + 60, len(pfade) * (len(reihen) * h + 30) + 10), BG)
        d = ImageDraw.Draw(g)
        y = 6
        for p in pfade:
            alt = B.lade(p)
            neu = Image.open(os.path.join(B.ROOT, 'public', 'sprites', 'battle', f'enemy_hs_heiliger_{p}.png')).convert('RGBA')
            d.text((6, y), f'enemy_hs_heiliger_{p}: links vorher, rechts nachher (attack1, special, defeated)', fill=TXT)
            y += 18
            for r, name in reihen:
                for k, im in enumerate((alt, neu)):
                    teil = im.crop((0, r * 96, 576, r * 96 + 96)).resize((1152, h), Image.NEAREST)
                    g.alpha_composite(teil, (6 + k * (1152 + 40), y))
                y += h
            y += 12
        g.save(os.path.join(out, f'vorher_nachher_{gruppe}.png'))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(B.ROOT, 'docs', 'art', 'agent-heilige-bewegung'))
