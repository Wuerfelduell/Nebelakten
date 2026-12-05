#!/usr/bin/env python3
"""Recheck the delivered PNG files; requires Python 3 and Pillow."""
from pathlib import Path
from collections import Counter
import hashlib
import json
import sys
from PIL import Image

ROOT=Path(__file__).resolve().parent
SPRITES=ROOT/'public/sprites'

def main():
    manifest=json.loads((SPRITES/'manifest-nb2.json').read_text(encoding='utf-8'))
    assets=manifest['assets']
    palette={tuple(bytes.fromhex(c[1:])) for c in manifest['palette']}
    errors=[]; hashes=[]; ids=[];files=[]
    expected=manifest['assetCount']
    if len(assets)!=expected: errors.append('Manifestanzahl stimmt nicht.')
    if expected+manifest.get('missingAssetCount',0)!=manifest.get('targetAssetCount',expected): errors.append('Lieferumfang und Fehlmenge passen nicht zusammen.')
    if len(palette)!=32: errors.append('Die gemeinsame Palette muss32 Farben enthalten.')
    for a in assets:
        ids.append(a['id']); path=SPRITES/a['file'];files.append(path.resolve())
        try:
            if not a['id'].startswith('nb2_'): errors.append(f"ID ohne nb2_: {a['id']}")
            if path.resolve().is_relative_to(SPRITES.resolve()) is False: raise ValueError('Ungültiger Dateipfad')
            if hashlib.sha256(path.read_bytes()).hexdigest()!=a['sha256']: errors.append(f'Prüfsumme verändert: {path.name}')
            with Image.open(path) as im:
                if im.mode!='RGBA': errors.append(f'RGBA fehlt: {path.name}')
                if im.size!=(a['width'],a['height']): errors.append(f'Falsche Maße: {path.name}')
                expected_size=(32,32) if a['category']=='icons' else (64,64)
                if im.size!=expected_size: errors.append(f'Raster passt nicht: {path.name}')
                data=list(im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata())
                alpha={p[3] for p in data}
                if alpha!={0,255}: errors.append(f'Alpha nicht binär/transparent: {path.name}')
                colors={p[:3] for p in data if p[3]}
                if not colors or len(colors)>32 or not colors.issubset(palette): errors.append(f'Palette ungültig: {path.name}')
                bounds=im.getchannel('A').getbbox()
                if not bounds or bounds[0]<1 or bounds[1]<1 or bounds[2]>im.width-1 or bounds[3]>im.height-1: errors.append(f'Leeres Bild oder fehlender Rand: {path.name}')
                hashes.append(hashlib.sha256(im.tobytes()).hexdigest())
        except Exception as e: errors.append(f'{path.name}: {e}')
    if len(set(ids))!=len(ids):errors.append('Doppelte IDs')
    if len(set(hashes))!=len(hashes):errors.append('Identische Pixelbilder')
    pngs={p.resolve() for p in ROOT.rglob('*.png')}
    if len(pngs)!=expected or pngs!=set(files):errors.append('PNG-Dateien stimmen nicht genau mit den Manifesteinträgen überein.')
    counts=Counter(a['category'] for a in assets)
    if counts!=({'icons':84,'props':43,'portraits':30} if expected==157 else {'icons':100,'props':60,'portraits':40}): errors.append(f'Falsche Aufteilung: {dict(counts)}')
    result={'status':'FAIL' if errors else 'PASS','deliveryStatus':manifest.get('deliveryStatus'),'targetAssetCount':manifest.get('targetAssetCount'),'missingAssetCount':manifest.get('missingAssetCount'),'pngs':len(pngs),'assets':len(assets),'categories':dict(counts),'unique_pixel_images':len(set(hashes)),'errors':errors}
    print(json.dumps(result,ensure_ascii=False,indent=2))
    return 1 if errors else 0

if __name__=='__main__':sys.exit(main())
