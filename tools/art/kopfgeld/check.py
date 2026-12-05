#!/usr/bin/env python3
"""Validate Kopfgeld combat sheets. Optional --raw-root verifies ZIP source frames."""
import argparse
import hashlib
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter

ROOT = Path(__file__).resolve().parents[3]
IDS = ['aschmann','vell','dorn','hollin']
ROWS = ['idle','attack1','attack2','special','hurt','defeated']
OUTLINE = (26,28,44)


def pixels(im):
    return list(im.get_flattened_data()) if hasattr(im,'get_flattened_data') else list(im.getdata())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--raw-root',type=Path,help='Directory containing raw/ from kopfgeld.zip')
    args = parser.parse_args()
    manifest = json.loads((ROOT/'public/sprites/manifest-kopfgeld.json').read_text())
    generation = json.loads((ROOT/'docs/art/batch-kopfgeld-generation.json').read_text())
    template = json.loads((ROOT/'public/sprites/manifest-halbgott.json').read_text())
    template = next(a for a in template['assets'] if a['id']=='hg_battle_kessel')
    expected = {f'battle/enemy_k4s_kg_{id}.png' for id in IDS}
    entries = {a['file']:a for a in manifest['assets']}
    palette = {tuple(bytes.fromhex(c[1:])) for c in manifest['palette']}
    errors, results = [], []
    if set(entries)!=expected or len(manifest['assets'])!=4:
        errors.append('Manifest must contain exactly four specified sheets')
    if len(palette)>32:
        errors.append('Shared palette exceeds 32 colors')
    provenance = {a['id']:a['frames'] for a in generation['assets']}
    for id in IDS:
        file=f'battle/enemy_k4s_kg_{id}.png';path=ROOT/'public/sprites'/file
        if not path.is_file():
            errors.append(file+': missing');continue
        with Image.open(path) as opened:
            checks={'pngAlpha':opened.format=='PNG' and (opened.mode=='RGBA' or 'transparency' in opened.info)}
            im=opened.convert('RGBA')
        data=pixels(im);colors={p[:3] for p in data if p[3]}
        checks.update(dimensions=im.size==(576,576),grid=im.width%96==0 and im.height%96==0,
                      paletteRange=16<=len(colors)<=32,sharedPalette=colors<=palette,
                      binaryAlpha=all(p[3] in (0,255) for p in data),
                      cleanTransparentPixels=all(p[:3]==(0,0,0) for p in data if not p[3]))
        a=entries.get(file,{})
        checks['manifestGeometry']=all(a.get(k)==v for k,v in dict(width=576,height=576,frameWidth=96,frameHeight=96,columns=6,rows=6,transparent=True,baseline=93,facing='left').items())
        checks['animationsMatchTemplate']=a.get('animations')==template['animations']
        checks['animationOrder']=list(a.get('animations',{}))==ROWS
        old=Image.open(ROOT/'public/sprites'/a['reference']).convert('RGBA')
        checks['differentFromReference']=old.tobytes()!=im.tobytes()
        frames=[];masks=[];hashes=[];rgba=[]
        for index in range(36):
            x,y=index%6*96,index//6*96
            f=im.crop((x,y,x+96,y+96));rgba.append(f);mask=f.getchannel('A');masks.append(mask)
            bbox=mask.getbbox();hashes.append(hashlib.sha256(f.tobytes()).hexdigest())
            # Check the eight-neighbour silhouette boundary for white fringe.
            edge=ImageChops.subtract(mask,mask.filter(ImageFilter.MinFilter(3)))
            boundary=[rgb for rgb,e in zip(pixels(f),pixels(edge)) if e]
            frames.append(dict(index=index,row=ROWS[index//6],bbox=bbox,occupiedPixels=sum(v==255 for v in pixels(mask)),
                               margin=bool(bbox) and bbox[0]>=1 and bbox[1]>=1 and bbox[2]<=95 and bbox[3]<=95,
                               baseline=bool(bbox) and bbox[3]==94,
                               noWhiteBoundary=all(not all(c>=240 for c in p[:3]) for p in boundary),
                               pixelSha256=hashes[-1]))
        checks['allRequiredCellsNonempty']=all(f['bbox'] for f in frames)
        checks['onePixelMargins']=all(f['margin'] for f in frames)
        checks['baselineEveryFrame']=all(f['baseline'] for f in frames)
        checks['noWhiteBoundary']=all(f['noWhiteBoundary'] for f in frames)
        checks['anticipationHolds']=hashes[7]==hashes[8] and hashes[13]==hashes[14]
        checks['defeatedHold']=hashes[33]==hashes[34]==hashes[35]
        motion={}
        for row in [1,2,3,5]:
            diffs=[sum(a!=b for a,b in zip(pixels(masks[0]),pixels(masks[row*6+c]))) for c in range(6)]
            motion[ROWS[row]]=dict(alphaDifferencesFromIdle=diffs,maximum=max(diffs),required=800)
        checks['meaningfulMotion']=all(r['maximum']>=800 for r in motion.values())
        b0,bend=frames[0]['bbox'],frames[35]['bbox']
        checks['collapsedDefeat']=bool(b0 and bend) and bend[3]-bend[1] <= (b0[3]-b0[1])*0.65
        checks['distinctSpecialPoses']=len(set(hashes[19:22]))==3
        source_frames=provenance.get(id,[])
        checks['sourceCoverage']=len(source_frames)==36 and [f['frame'] for f in source_frames]==list(range(36))
        checks['integerNearestReduction']=all(isinstance(f['integerReduction'],int) and f['integerReduction']>1 and all(n%f['integerReduction']==0 for n in f['paddedSize']) for f in source_frames)
        checks['stylePrefix']=all(g['pose'] and g['prompt'].startswith('STYLE GUIDE') for g in generation['prompts'] if g['character']==id)
        if args.raw_root:
            checks['rawFramesPresentAndMatched']=all((args.raw_root/f['raw']).is_file() and hashlib.sha256((args.raw_root/f['raw']).read_bytes()).hexdigest()==f['sourceSha256'] for f in source_frames)
        results.append(dict(file=file,checks=checks,visibleColors=len(colors),uniquePoses=len(set(hashes)),motion=motion,frames=frames,
                            sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
        errors.extend(file+': '+k for k,v in checks.items() if not v)
    report=dict(batch='kopfgeld',passed=not errors,assetCount=len(results),errors=errors,assets=results,
                visualReviewRequired=['left-facing human identity','integrated effects','three distinct Dorn faces','weapon/body anatomy'],
                rawVerification=bool(args.raw_root))
    (ROOT/'docs/art/batch-kopfgeld-validation.json').write_text(json.dumps(report,indent=2)+'\n')
    lines=[f"kopfgeld: {len(results)}/4 sheets; 144 required cells; {'PASS' if not errors else 'FAIL'}"]
    for r in results:
        lines.append(f"{r['file']}: {r['visibleColors']} colors; {r['uniquePoses']} poses; motion maxima "+', '.join(f"{k}={v['maximum']}" for k,v in r['motion'].items()))
    lines+=errors
    text='\n'.join(lines)+'\n';print(text,end='')
    (ROOT/'docs/art/batch-kopfgeld-check.txt').write_text(text)
    return bool(errors)


if __name__=='__main__':
    sys.exit(main())
