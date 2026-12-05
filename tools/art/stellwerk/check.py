#!/usr/bin/env python3
"""Check the eleven stellwerk assets and write a JSON report. Requires Pillow."""
import hashlib
import io
import json
import subprocess
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
IDS = ('dsz_stellwerker', 'dsz_telegrafistin', 'dsz_weichenwaerter', 'dsz_fundsammler',
       'ds_waffenhaendler', 'ds_schneider', 'ds_kraeuterfrau')
EXPECTED = {f'characters/{id}_walk.png': (64,128,16,32) for id in IDS}
EXPECTED.update({f'portraits/heads/{id}.png': (24,24,24,24) for id in IDS[:4]})


def pixels(im):
    return list(im.get_flattened_data()) if hasattr(im, 'get_flattened_data') else list(im.getdata())


def main():
    manifest = json.loads((ROOT / 'public/sprites/manifest-stellwerk.json').read_text())
    generation = json.loads((ROOT / 'docs/art/batch-stellwerk-generation.json').read_text())
    base = generation['baseCommit']  # Captured HEAD before export; stable after committing.
    subprocess.run(['git','cat-file','-e',f'{base}^{{commit}}'],cwd=ROOT,check=True)
    palette = {tuple(bytes.fromhex(c[1:])) for c in manifest['palette']}
    entries = {a['file']: a for a in manifest['assets']}
    errors, results, union, hashes = [], [], set(), set()
    if len(manifest['assets']) != 11 or set(entries) != set(EXPECTED):
        errors.append('Manifest must contain exactly seven walks and four heads')
    if len(palette) > 32:
        errors.append('Shared palette exceeds 32 visible colors')
    for file,(w,h,fw,fh) in EXPECTED.items():
        path = ROOT / 'public/sprites' / file
        result = {'file': 'public/sprites/' + file}
        if not path.is_file():
            errors.append(file + ': missing'); results.append(result); continue
        with Image.open(path) as original:
            checks = {'indexedPNG': original.format == 'PNG' and original.mode == 'P'}
            im = original.convert('RGBA')
        data = pixels(im)
        colors = {p[:3] for p in data if p[3]}
        union |= colors
        digest = hashlib.sha256(im.tobytes()).hexdigest()
        checks.update(dimensions=im.size == (w,h), binaryAlpha=all(p[3] in (0,255) for p in data),
                      max32Colors=len(colors) <= 32, sharedPalette=colors <= palette,
                      cleanTransparentPixels=all(p[:3] == (0,0,0) for p in data if not p[3]),
                      uniqueAsset=digest not in hashes, integerGrid=w % fw == 0 and h % fh == 0)
        hashes.add(digest)
        a = entries.get(file,{})
        checks['manifestGeometry'] = all(a.get(k) == v for k,v in dict(width=w,height=h,frameWidth=fw,frameHeight=fh,columns=w//fw,rows=h//fh).items())
        checks['regions'] = a.get('regions') == {'full':dict(x=0,y=0,width=w,height=h)}
        frames = []
        for y in range(0,h,fh):
            for x in range(0,w,fw):
                frame = im.crop((x,y,x+fw,y+fh))
                frames.append(dict(index=len(frames),bbox=frame.getbbox(),sha256=hashlib.sha256(frame.tobytes()).hexdigest()))
        checks['nonemptyFrames'] = all(f['bbox'] for f in frames)
        if fw == 16:
            checks['baseline30'] = a.get('baseline') == 30 and all(f['bbox'] and f['bbox'][3] == 31 for f in frames)
            checks['frameContainment'] = all(f['bbox'] and f['bbox'][0] >= 1 and f['bbox'][1] >= 1 and f['bbox'][2] <= 15 for f in frames)
            directions = ['down','left','right','up']
            checks['directionOrder'] = list(a.get('animations',{})) == directions
            checks['walkAnimations'] = all(a.get('animations',{}).get(d) == dict(frames=list(range(r*4,r*4+4)),frameRate=6,repeat=-1) for r,d in enumerate(directions))
            checks['animatedRows'] = all(len({f['sha256'] for f in frames[r*4:r*4+4]}) >= 3 for r in range(4))
            checks['distinctDirections'] = len({hashlib.sha256(im.crop((0,r*32,64,r*32+32)).tobytes()).hexdigest() for r in range(4)}) == 4
        else:
            checks['headAnimation'] = a.get('animations') == {'idle':dict(frames=[0],frameRate=1,repeat=-1)}
        red_pixels = sum(p[:3] == (255,90,90) and p[3] == 255 for p in data)
        checks['signalRedRestricted'] = red_pixels == (16 if file == 'characters/dsz_weichenwaerter_walk.png' else 0)
        previous = subprocess.run(['git','show',f'{base}:{result["file"]}'],cwd=ROOT,capture_output=True)
        if previous.returncode == 0:
            old = Image.open(io.BytesIO(previous.stdout)).convert('RGBA')
            checks['differentFromPlaceholder'] = old.size != im.size or old.tobytes() != im.tobytes()
            result['placeholderPixelSha256'] = hashlib.sha256(old.tobytes()).hexdigest()
            result['changedPixels'] = sum(a != b for a,b in zip(pixels(old),data)) if old.size == im.size else None
        else:
            checks['newAssetAllowed'] = file.startswith('portraits/heads/')
            result['placeholder'] = 'not present at original HEAD'
        result.update(checks=checks,visibleColors=len(colors),signalRedPixels=red_pixels,frames=frames,
                      fileSha256=hashlib.sha256(path.read_bytes()).hexdigest())
        results.append(result)
        errors.extend(file + ': ' + key for key,passed in checks.items() if not passed)
    if len(union) > 32:
        errors.append('Combined visible palette exceeds 32 colors')
    report = dict(batch='stellwerk',baselineCommit=base,passed=not errors,assetCount=len(results),combinedVisibleColors=len(union),errors=errors,assets=results,
                  gridScope='Native integer pixels, exact cells, containment, populated frames and baseline. Direction/style visually reviewed in preview.')
    (ROOT / 'docs/art/batch-stellwerk-validation.json').write_text(json.dumps(report,indent=2)+'\n')
    print(f"stellwerk: {len(results)}/11 assets; {len(union)}/32 colors; {'PASS' if not errors else 'FAIL'}")
    for error in errors:
        print(error)
    return bool(errors)


if __name__ == '__main__':
    sys.exit(main())
