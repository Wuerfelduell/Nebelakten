"""Codex EI (Varrowmouth-Kampf): trägt die gelieferten _neu/_elite/_p2-Blätter in public/sprites/manifest-vm-kampf.json ein.
Reihen von oben: idle, attack1, attack2, (special,) hurt, defeated, (phase2). Fußlinie = unterste deckende Zeile der idle-Reihe.
Erneut laufen lassen, wenn weitere EI-PRs gemergt sind; danach src/data/vmBlaetter.js ergänzen."""
import json, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'public', 'sprites')
MAN = os.path.join(ROOT, 'manifest-vm-kampf.json')
NORMAL = ['vme_zollgeist', 'vme_gezeitenlaeufer', 'vme_salzkruste', 'vme_tauwerk', 'vme_hafenkraehe', 'vme_pegelknecht']
BOSSE = {'wrackmutter': (128, 96), 'leuchtfeuerwaechter': (96, 96), 'pegelherrin': (128, 96), 'pegelherrin_register': (160, 160)}
R5 = ['idle', 'attack1', 'attack2', 'hurt', 'defeated']
R6 = ['idle', 'attack1', 'attack2', 'special', 'hurt', 'defeated']


def eintrag(sid, fw, fh, reihen):
    path = os.path.join(ROOT, 'battle', f'{sid}.png')
    if not os.path.exists(path):
        return None
    im = Image.open(path).convert('RGBA')
    cols = im.width // fw
    assert im.height // fh == len(reihen), (sid, im.size, len(reihen))
    base = max((im.crop((c * fw, 0, c * fw + fw, fh)).getchannel('A').getbbox() or (0, 0, 0, 0))[3] for c in range(cols)) - 1
    anims = {n: {'frames': list(range(i * cols, i * cols + cols)), 'frameRate': 6 if n == 'idle' else 8, 'repeat': -1 if n == 'idle' else 0} for i, n in enumerate(reihen)}
    return {'id': f'enemy_{sid[6:]}' if sid.startswith('enemy_') else sid, 'file': f'battle/{sid}.png', 'frame_width': fw, 'frame_height': fh, 'frameHeight': fh, 'baseline': base, 'animations': anims}


m = json.load(open(MAN))
m['assets'] = [a for a in m['assets'] if a['id'].endswith('__p2')]
neu = []
for g in NORMAL:
    neu += [eintrag(f'enemy_{g}_neu', 96, 96, R5), eintrag(f'enemy_{g}_elite', 96, 96, R5)]
for b, (fw, fh) in BOSSE.items():
    neu += [eintrag(f'enemy_{b}_neu', fw, fh, R6 + ['phase2']), eintrag(f'enemy_{b}_p2', fw, fh, R6)]
m['assets'] += [e for e in neu if e]
m['note'] = 'tools/art/vm_kampf/kampf.py (__p2), tools/art/claude_code/ei_manifest.py (Codex EI)'
json.dump(m, open(MAN, 'w'), ensure_ascii=False, indent=1)
print('\n'.join(f"{e['id']} baseline {e['baseline']}" for e in neu if e))
