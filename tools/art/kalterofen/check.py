#!/usr/bin/env python3
"""Validate batch kalterofen; run from any directory (requires Pillow)."""
import hashlib
import io
import json
import subprocess
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
IDS = ['dsz_ofenmutter', 'dsz_brenner', 'dsz_aschenleserin',
       'dsz_loeschmeister', 'dsz_flickerin']
EXPECTED = {f'characters/{i}_walk.png': (64, 128, 16, 32) for i in IDS}
EXPECTED.update({f'portraits/heads/{i}.png': (24, 24, 24, 24) for i in IDS})
EXPECTED['characters/dsz_flickerin_sit.png'] = (32, 32, 16, 32)


def main():
    manifest = json.loads((ROOT / 'public/sprites/manifest-kalterofen.json').read_text())
    generation = json.loads((ROOT / 'docs/art/batch-kalterofen-generation.json').read_text())
    # Pinned pre-export HEAD keeps placeholder checks meaningful after committing.
    base = generation['baseCommit']
    palette = {tuple(bytes.fromhex(c[1:])) for c in manifest['palette']}
    entries = {a['file']: a for a in manifest['assets']}
    errors, results = [], []
    if set(entries) != set(EXPECTED) or len(manifest['assets']) != 11:
        errors.append('Manifest must contain exactly the eleven requested assets')
    if len(palette) > 32:
        errors.append('Shared palette exceeds 32 colors')
    union = set()
    for file, (w, h, fw, fh) in EXPECTED.items():
        path = ROOT / 'public/sprites' / file
        checks, frames = {}, []
        result = {'file': 'public/sprites/' + file}
        if not path.is_file():
            errors.append(f'{file}: missing'); results.append(result); continue
        with Image.open(path) as original:
            checks['png'] = original.format == 'PNG'
            im = original.convert('RGBA')
        pixels = list(im.get_flattened_data()) if hasattr(im, "get_flattened_data") else list(im.getdata())
        colors = {p[:3] for p in pixels if p[3]}
        union |= colors
        checks.update(dimensions=im.size == (w, h), binaryAlpha=all(p[3] in (0, 255) for p in pixels),
                      paletteLimit=len(colors) <= 32, sharedPalette=colors <= palette,
                      cleanTransparentPixels=all(p[:3] == (0, 0, 0) for p in pixels if not p[3]))
        entry = entries.get(file, {})
        checks['manifestGeometry'] = all(entry.get(k) == v for k, v in {
            'width': w, 'height': h, 'frameWidth': fw, 'frameHeight': fh,
            'columns': w // fw, 'rows': h // fh}.items())
        checks['integerGrid'] = w % fw == 0 and h % fh == 0
        checks['regions'] = entry.get('regions') == [dict(name='full', x=0, y=0, width=w, height=h)]
        for y in range(0, h, fh):
            for x in range(0, w, fw):
                frame = im.crop((x, y, x + fw, y + fh))
                bbox = frame.getbbox()
                frames.append({'index': len(frames), 'bbox': bbox,
                               'sha256': hashlib.sha256(frame.tobytes()).hexdigest()})
        checks['nonemptyFrames'] = all(f['bbox'] for f in frames)
        if fw == 16:
            checks['baseline30'] = entry.get('baseline') == 30 and all(f['bbox'] and f['bbox'][3] == 31 for f in frames)
            checks['frameContainment'] = all(f['bbox'] and f['bbox'][0] >= 1 and f['bbox'][2] <= 15 for f in frames)
            if h == 128:
                checks['directionOrder'] = list(entry.get('animations', {})) == ['down', 'left', 'right', 'up']
                checks['walkAnimations'] = all(entry.get('animations', {}).get(d) == dict(frames=list(range(r*4,r*4+4)), frameRate=6, repeat=-1) for r,d in enumerate(['down','left','right','up']))
                checks['animatedRows'] = all(len({f['sha256'] for f in frames[r*4:r*4+4]}) >= 3 for r in range(4))
            else:
                checks['sewingAnimation'] = entry.get('animations') == {'sew': dict(frames=[0,1], frameRate=3, repeat=-1)}
                checks['distinctSewingFrames'] = frames[0]['sha256'] != frames[1]['sha256']
        else:
            checks['headAnimation'] = entry.get('animations') == {'idle': dict(frames=[0], frameRate=1, repeat=-1)}
        old = subprocess.run(['git', 'show', f'{base}:public/sprites/{file}'], cwd=ROOT, capture_output=True)
        if old.returncode == 0:
            previous = Image.open(io.BytesIO(old.stdout)).convert('RGBA')
            checks['differentFromPlaceholder'] = previous.size != im.size or previous.tobytes() != im.tobytes()
            result['placeholderSha256'] = hashlib.sha256(previous.tobytes()).hexdigest()
        else:
            # Walk files MUST exist in the original commit; heads/sit can be new.
            checks['newAssetAllowed'] = not file.endswith('_walk.png')
            result['placeholder'] = 'not present at pre-export HEAD'
        result.update(checks=checks, visibleColors=len(colors), frames=frames,
                      sha256=hashlib.sha256(path.read_bytes()).hexdigest())
        results.append(result)
        errors.extend(f'{file}: {key}' for key, passed in checks.items() if not passed)
    if len(union) > 32:
        errors.append('Combined visible palette exceeds 32 colors')
    report = dict(batch='kalterofen', baselineCommit=base, passed=not errors,
                  assetCount=len(results), combinedVisibleColors=len(union), errors=errors, assets=results,
                  gridScope='Native integer pixel cells, exact sheet geometry, containment and baseline; visual direction/style reviewed separately.')
    (ROOT / 'docs/art/batch-kalterofen-validation.json').write_text(json.dumps(report, indent=2) + '\n')
    print(f"kalterofen: {len(results)}/11 assets; {len(union)}/32 colors; {'PASS' if not errors else 'FAIL'}")
    for error in errors:
        print(error)
    return bool(errors)


if __name__ == '__main__':
    sys.exit(main())
