#!/usr/bin/env python3
"""Validate all 34 dunscarwert icons and write the batch report (Pillow only)."""
import hashlib
import io
import json
import subprocess
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
IDS = ('ds_beute_messingmarke', 'ds_beute_signalsilber', 'ds_beute_schichtgold',
       'dsz_kalkherz', 'dsz_weichenuhr', 'dsz_signallinse', 'dsz_lohnbuch',
       'dsz_rohrpost', 'dsz_glasschluessel', 'dsz_augenamulett', 'dsz_sanduhr',
       'dsz_spiegel', 'dsz_herzwalze', 'dsz_tresorscheibe', 'dsz_schienennagel',
       'dsz_ofenhammer', 'dsz_geisterlaterne')
ALIASES = dict(zip(IDS[:3], ('ratssiegel', 'silberstaub', 'salzkristall')))
IMPOSSIBLE = {'dsz_sanduhr', 'dsz_spiegel', 'dsz_herzwalze', 'dsz_tresorscheibe'}
VIOLET = {(73, 61, 89), (102, 85, 114), (135, 117, 149)}
TURQUOISE = (111, 224, 208)


def pixels(im):
    return list(im.get_flattened_data()) if hasattr(im, 'get_flattened_data') else list(im.getdata())


def from_git(base, file):
    result = subprocess.run(['git', 'show', f'{base}:{file}'], cwd=ROOT, capture_output=True)
    if result.returncode:
        # Distinguish an absent path from an unavailable comparison commit.
        probe = subprocess.run(['git', 'cat-file', '-e', f'{base}^{{commit}}'], cwd=ROOT, capture_output=True)
        if probe.returncode:
            raise RuntimeError('Comparison commit unavailable: ' + base)
        return None
    return Image.open(io.BytesIO(result.stdout)).convert('RGBA')


def main():
    manifest = json.loads((ROOT / 'public/sprites/manifest-dunscarwert.json').read_text())
    generation = json.loads((ROOT / 'docs/art/batch-dunscarwert-generation.json').read_text())
    base = generation['baseCommit']  # HEAD captured before replacing assets, stable after committing.
    palette = {tuple(bytes.fromhex(c[1:])) for c in manifest['palette']}
    expected = {f'items/{"32/" if size == 32 else ""}{id}.png': (id, size)
                for id in IDS for size in (16, 32)}
    entries = {a['file']: a for a in manifest['assets']}
    errors, results, union, digests = [], [], set(), set()
    if len(manifest['assets']) != 34 or set(entries) != set(expected):
        errors.append('Manifest assets must be exactly the 34 requested files')
    if set(manifest['items']) != set(IDS):
        errors.append('Manifest item mapping must contain exactly 17 IDs')
    if len(palette) > 32:
        errors.append('Shared palette exceeds 32 colors')
    for file, (id, size) in expected.items():
        path = ROOT / 'public/sprites' / file
        result = {'file': 'public/sprites/' + file}
        if not path.is_file():
            errors.append(file + ': missing'); results.append(result); continue
        with Image.open(path) as source:
            checks = {'indexedPNG': source.format == 'PNG' and source.mode == 'P'}
            im = source.convert('RGBA')
        data = pixels(im)
        colors = {p[:3] for p in data if p[3]}
        union |= colors
        bbox = im.getbbox()
        digest = hashlib.sha256(im.tobytes()).hexdigest()
        checks.update(dimensions=im.size == (size, size), binaryAlpha=all(p[3] in (0,255) for p in data),
                      max32Colors=len(colors) <= 32, sharedPalette=colors <= palette,
                      cleanTransparentPixels=all(p[:3] == (0,0,0) for p in data if not p[3]),
                      nonempty=bool(bbox), uniqueAsset=digest not in digests,
                      integerGrid=im.width % size == 0 and im.height % size == 0,
                      transparentMargin=bool(bbox) and bbox[0] >= 1 and bbox[1] >= 1 and bbox[2] <= size-1 and bbox[3] <= size-1)
        digests.add(digest)
        a = entries.get(file, {})
        checks['manifestGeometry'] = all(a.get(k) == v for k,v in dict(width=size,height=size,frameWidth=size,frameHeight=size,columns=1,rows=1).items())
        checks['region'] = a.get('regions') == {'icon': dict(x=0,y=0,width=size,height=size)}
        checks['animation'] = a.get('animations') == {'idle': dict(frames=[0],frameRate=0,repeat=0)}
        item = manifest['items'].get(id, {})
        checks['itemMapping'] = (item.get('file') == f'items/{id}.png' and item.get('file32') == f'items/32/{id}.png'
                                 and item.get('ersetztLeihbild') is True and a.get('ersetztLeihbild') is True
                                 and item.get('replacesFile') == f'items/{ALIASES.get(id,id)}.png'
                                 and item.get('replacesAlias') == ALIASES.get(id))
        count_turquoise = sum(p[:3] == TURQUOISE and p[3] == 255 for p in data)
        checks['occultAccent'] = (count_turquoise == 1 if id in ('dsz_glasschluessel','dsz_schienennagel')
                                  else count_turquoise > 0 if id == 'dsz_geisterlaterne' else count_turquoise == 0)
        checks['violetRestriction'] = id in IMPOSSIBLE or not colors & VIOLET
        if id in IMPOSSIBLE:
            checks['violetRimPresent'] = bool(colors & VIOLET)
        old = from_git(base, result['file'])
        if old is None:
            checks['newFileAllowed'] = size == 32 and id in ALIASES
            result['placeholder'] = 'file absent at original HEAD; new 32px export'
        else:
            checks['differentFromPlaceholder'] = old.size != im.size or old.tobytes() != im.tobytes()
            result['placeholderPixelSha256'] = hashlib.sha256(old.tobytes()).hexdigest()
            result['changedPixels'] = sum(a != b for a,b in zip(pixels(old), data)) if old.size == im.size else None
        if id in ALIASES and size == 16:
            borrowed = from_git(base, f'public/sprites/items/{ALIASES[id]}.png')
            checks['differentFromRuntimeAlias'] = borrowed is not None and borrowed.tobytes() != im.tobytes()
            checks['differentAliasSilhouette'] = borrowed is not None and borrowed.getchannel('A').tobytes() != im.getchannel('A').tobytes()
        if size == 32:
            small = Image.open(ROOT / 'public/sprites' / f'items/{id}.png').convert('RGBA')
            checks['independent32pxDetail'] = small.resize((32,32),Image.Resampling.NEAREST).tobytes() != im.tobytes()
        result.update(checks=checks, visibleColors=len(colors), bbox=bbox, turquoisePixels=count_turquoise,
                      pixelSha256=digest, fileSha256=hashlib.sha256(path.read_bytes()).hexdigest())
        results.append(result)
        errors.extend(file + ': ' + key for key, passed in checks.items() if not passed)
    if len(union) > 32:
        errors.append('Combined visible palette exceeds 32 colors')
    report = dict(batch='dunscarwert',baselineCommit=base,passed=not errors,assetCount=len(results),
                  combinedVisibleColors=len(union),errors=errors,assets=results,
                  gridScope='Native integer pixels, exact single-cell geometry and transparent margins; semantic shape/style reviewed in preview.')
    (ROOT / 'docs/art/batch-dunscarwert-validation.json').write_text(json.dumps(report,indent=2)+'\n')
    print(f"dunscarwert: {len(results)}/34 assets; {len(union)}/32 colors; {'PASS' if not errors else 'FAIL'}")
    for error in errors:
        print(error)
    return bool(errors)


if __name__ == '__main__':
    sys.exit(main())
