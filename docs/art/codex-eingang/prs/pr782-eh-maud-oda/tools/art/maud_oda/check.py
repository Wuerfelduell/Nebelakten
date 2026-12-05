#!/usr/bin/env python3
"""Validate EH exports. Run from any directory; requires Pillow only."""
from pathlib import Path
from PIL import Image, ImageChops
import hashlib
import json
import sys

ROOT = Path(__file__).resolve().parents[3]
SPRITES = ROOT / 'public/sprites'
manifest = json.loads((SPRITES / 'manifest-maud_oda.json').read_text())
expected = {
    'wx_pfandleiherin_walk': (16, 32, 4, 4),
    'enemy_wx_pfandleiherin': (48, 48, 6, 5),
    'wx_pfandleiherin_posen': (16, 32, 6, 1),
    'fasserin_arbeit': (32, 32, 8, 1),
    'fasserin_gelungen': (240, 135, 1, 1),
    'fasserin_missglueckt': (240, 135, 1, 1),
}
results = []
errors = []
palette = {tuple(bytes.fromhex(c[1:])) for c in manifest['palette']}
assert {a['id'] for a in manifest['assets']} == set(expected)
for a in manifest['assets']:
    issues = []
    path = SPRITES / a['file']
    im = Image.open(path).convert('RGBA')
    fw, fh, cols, rows = expected[a['id']]
    def require(condition, message):
        if not condition:
            issues.append(message)
    require(im.size == (fw * cols, fh * rows), 'dimensions')
    require((a['frameWidth'], a['frameHeight'], a['columns'], a['rows']) == (fw, fh, cols, rows), 'manifest grid')
    pixels = list(im.getdata())
    colors = {p[:3] for p in pixels if p[3]}
    require(len(colors) <= 32, 'more than32 visible colors')
    require(colors <= palette, 'outside shared palette')
    require({p[3] for p in pixels} <= {0, 255}, 'nonbinary alpha')
    if a['transparent']:
        require(len(colors) >= 16, 'fewer than16 figure colors')
        require(0 in {p[3] for p in pixels}, 'no transparency')
    else:
        require(all(p[3] == 255 for p in pixels), 'scene not opaque')
    frames = []
    empty = set(a.get('emptyFrames', []))
    used = {i for anim in a['animations'].values() for i in anim['frames']}
    require(used == set(range(cols * rows)) - empty, 'animation coverage')
    for i in range(cols * rows):
        x, y = i % cols * fw, i // cols * fh
        frame = im.crop((x, y, x + fw, y + fh))
        frames.append(frame)
        mask = frame.getchannel('A')
        box = mask.getbbox()
        if i in empty:
            require(box is None, f'nonempty spare cell{i}')
            continue
        require(box is not None, f'empty required cell{i}')
        if not box or not a['transparent']:
            continue
        require(box[0] >= 1 and box[1] >= 1 and box[2] <= fw - 1 and box[3] <= fh - 1, f'clipped cell{i}')
        require(box[3] - 1 == a['baseline'], f'baseline cell{i}')
        for py in range(fh):
            for px in range(fw):
                p = frame.getpixel((px, py))
                if not p[3]:
                    continue
                boundary = any(not (0 <= nx < fw and 0 <= ny < fh) or mask.getpixel((nx, ny)) == 0 for nx, ny in [(px-1,py),(px+1,py),(px,py-1),(px,py+1)])
                if boundary:
                    require(p[:3] == (26,28,44), f'outline/white fringe cell{i}')
    if a.get('replacesSha256'):
        require(hashlib.sha256(path.read_bytes()).hexdigest() != a['replacesSha256'], 'identical to replaced original')
    movement = {}
    if a['id'] == 'enemy_wx_pfandleiherin':
        idle = frames[0].getchannel('A')
        for name in ['attack1','attack2','defeated']:
            movement[name] = max(sum(v != 0 for v in ImageChops.difference(idle, frames[i].getchannel('A')).getdata()) for i in a['animations'][name]['frames'])
            require(movement[name] >= 200, f'insufficient movement {name}')
        require(frames[8].tobytes() == frames[9].tobytes(), 'windup hold mismatch')
        ref = Image.open(SPRITES / 'battle/enemy_ez_torfmutter.png').convert('RGBA')
        require(im.tobytes() != ref.tobytes(), 'identical to raster reference')
        for i, frame in enumerate(frames):
            x, y = i % cols * fw, i // cols * fh
            require(bool(frame.getchannel('A').getbbox()) == bool(ref.crop((x,y,x+fw,y+fh)).getchannel('A').getbbox()), f'reference occupancy cell{i}')
    result = {'file':a['file'],'size':list(im.size),'visibleColors':len(colors),'requiredCells':cols*rows-len(empty),'status':'PASS' if not issues else 'FAIL','issues':sorted(set(issues))}
    if movement:
        result['alphaMaskDifferenceVsIdle'] = movement
    results.append(result)
    errors.extend(issues)
    print(f"{result['status']}: {a['file']} | {im.width}x{im.height} | {len(colors)} colors | {result['requiredCells']} cells")
    if movement:
        print('  movement:', movement)
    for issue in result['issues']:
        print(' ', issue)
report = {'batch':'maud_oda','status':'PASS' if not errors else 'FAIL','checks':['dimensions','manifest grid','shared palette','16-32 figure colors','binary alpha','opaque scenes','mandatory and empty cells','1px cell margin','outline/fringe','baseline','reference inequality','reference occupancy','held windup','movement >=200'],'files':results}
(ROOT / 'docs/art/batch-maud_oda-validation.json').write_text(json.dumps(report,indent=2)+'\n')
print(report['status'] + ': six EH assets; runtime integration intentionally separate.')
sys.exit(bool(errors))
