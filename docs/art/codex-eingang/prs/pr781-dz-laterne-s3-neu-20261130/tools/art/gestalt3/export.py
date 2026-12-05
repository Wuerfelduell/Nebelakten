"""Assemble separately generated frames; never draw substitute sprites."""
from pathlib import Path
from PIL import Image
import math, json

HERE = Path(__file__).resolve()
ROOT = HERE.parents[3] if HERE.parent.name=='gestalt3' and HERE.parent.parent.name=='art' else HERE.parent
REFERENCE = ROOT/'public/sprites' if (ROOT/'public/sprites/battle/battle_player.png').exists() else ROOT.parents[1]/'reference/public/sprites'
OUT = ROOT / 'public/sprites'

def palette():
    metadata=ROOT/'docs/art/batch-gestalt3-generation.json'
    if metadata.exists() and 'palette' in json.loads(metadata.read_text()):
        colors=json.loads(metadata.read_text())['palette']
        p=Image.new('P',(1,1));p.putpalette([v for c in colors for v in c]+list(colors[-1])*(256-len(colors)))
        return p
    colors = [(26,28,44),(235,205,141),(187,174,149)]
    for path in [REFERENCE/'battle/hg_battle_laterne.png', REFERENCE/'battle/battle_player.png']:
        for count,c in sorted(Image.open(path).convert('RGBA').getcolors(1_000_000),reverse=True):
            if c[3] and c[:3] not in colors: colors.append(c[:3])
    # Thirty-one visible colors plus transparent black.
    colors=colors[:31]
    p=Image.new('P',(1,1));p.putpalette([v for c in colors for v in c]+list(colors[-1])*(256-len(colors)))
    return p

def normalize(path, size, target, baseline):
    im=Image.open(path).convert('RGBA')
    alpha=im.getchannel('A').point(lambda v:255 if v>=128 else 0)
    im.putalpha(alpha)
    if not alpha.getbbox(): raise ValueError(f'Empty raw image: {path}')
    im=im.crop(alpha.getbbox())
    factor=max(1,math.ceil(max(im.width/target[0],im.height/target[1])))
    pad=Image.new('RGBA',(size[0]*factor,size[1]*factor))
    pad.paste(im,((pad.width-im.width)//2,(baseline+1)*factor-im.height))
    im=pad.resize(size,Image.Resampling.NEAREST)
    out=im.convert('RGB').quantize(palette=palette(),dither=Image.Dither.NONE).convert('RGBA')
    out.putalpha(im.getchannel('A'))
    pixels=list(out.getdata());out.putdata([p if p[3] else (0,0,0,0) for p in pixels])
    return out

def assemble():
    spec=[('battle',96,96,6,6,93,('idle','attack1','attack2','special','hurt','defeated')),
          ('characters',32,48,4,4,46,('down','left','right','up'))]
    for kind,w,h,cols,rows,baseline,names in spec:
        sheet=Image.new('RGBA',(w*cols,h*rows))
        for row,name in enumerate(names):
            for col in range(cols):
                source_col=1 if kind=='battle' and name in ('attack1','attack2') and col==2 else col
                path=ROOT/f'raw/laterne/{kind}_{name}_{source_col}.png'
                target=(92,92) if kind=='battle' and name in ('attack1','attack2','special','defeated') else ((64,92) if kind=='battle' else (26,45))
                if kind=='battle' and name=='defeated':
                    target=[(64,92),(68,80),(72,66),(76,49),(76,34),(76,30)][col]
                frame=normalize(path,(w,h),target,baseline)
                sheet.paste(frame,(col*w,row*h))
        dest=OUT/kind;dest.mkdir(parents=True,exist_ok=True)
        stem='hg_battle' if kind=='battle' else 'hg_form'
        sheet.save(dest/f'{stem}_laterne_s3.png')
    (OUT/'ui').mkdir(exist_ok=True)
    battle=Image.open(OUT/'battle/hg_battle_laterne_s3.png')
    # Head/chest crop from actual new battle frame, no independent portrait.
    frame=battle.crop((0,0,96,96)); bbox=frame.getbbox()
    cx=(bbox[0]+bbox[2])//2
    frame.crop((cx-32,bbox[1],cx+32,bbox[1]+64)).resize((32,32),Image.Resampling.NEAREST).save(OUT/'ui/hg_zug_laterne_s3.png')

if __name__=='__main__': assemble()
