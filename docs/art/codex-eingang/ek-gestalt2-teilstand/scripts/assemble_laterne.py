from pathlib import Path
import json, math, shutil
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import label, binary_erosion

ROOT = Path('/workspace/scratch/d1b193f85112')
WORK = ROOT / 'ek_work/laterne'
SOURCE = WORK / 'source'
OUT = WORK / 'public/sprites'
ROWS = ['idle', 'attack1', 'attack2', 'special', 'hurt', 'defeated']
OUTLINE = (26, 28, 44)
for d in ['battle', 'characters', 'ui']:
    (OUT/d).mkdir(parents=True, exist_ok=True)

def binary(im):
    a=np.array(im.convert('RGBA'))
    a[:,:,3]=np.where(a[:,:,3]>=128,255,0)
    a[a[:,:,3]==0]=0
    return Image.fromarray(a)

def remove_shadow(im, start):
    a=np.array(im); labs,n=label(a[:,:,3]>0,np.ones((3,3)))
    for k in range(1,n+1):
        ys,xs=np.where(labs==k)
        if len(xs) and ys.min()>=start and ys.max()-ys.min()<=3 and xs.max()-xs.min()<=26 and len(xs)<=80 and a[ys,xs,:3].mean()<90:
            a[ys,xs]=0
    return Image.fromarray(a)

def border(im):
    a=np.array(im); before=np.count_nonzero(a[:,:,3])
    a[0]=0; a[-1]=0; a[:,0]=0; a[:,-1]=0
    return Image.fromarray(a), int(before-np.count_nonzero(a[:,:,3]))

def palette(im):
    a=np.array(im); visible=a[:,:,3]>0; pix=a[:,:,:3][visible]
    p=pix.astype(float)
    light=(p[:,0]>p[:,2]*1.75)&(p[:,0]>160)&(p[:,1]>85)
    brass=(p[:,0]>p[:,2]*1.22)&(p[:,1]>p[:,2]*1.04)&~light
    dark=~light&~brass
    groups=[(dark,12),(brass,10),(light,9)]
    out=np.zeros_like(pix)
    for mask,n in groups:
        vals=pix[mask]
        if not len(vals): continue
        q=Image.fromarray(vals.reshape(-1,1,3)).quantize(colors=n,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
        pal=np.array(q.getpalette(),dtype=np.uint8).reshape(-1,3)[:n].copy()
        if mask is dark: pal=np.concatenate((pal,np.array([OUTLINE],dtype=np.uint8)),axis=0)
        distances=((vals.astype(np.int32)[:,None,:]-pal.astype(np.int32)[None,:,:])**2).sum(axis=2)
        out[mask]=pal[distances.argmin(axis=1)]
    a[visible,:3]=out; a[~visible]=0
    return Image.fromarray(a)

battle=Image.new('RGBA',(576,576)); stats=[]
for row,name in enumerate(ROWS):
    im=Image.open(SOURCE/f'{name}.png').convert('RGBA')
    assert im.size==(1536,1024),(name,im.size)
    frames=[]
    for c in range(6):
        cell=binary(im.crop((c%3*512,c//3*512,c%3*512+512,c//3*512+512)))
        f=cell.crop((16,16,496,496)).resize((96,96),Image.Resampling.NEAREST)
        f=remove_shadow(f,84)
        # Ground is a separate, fixed sprite layer; body artwork is untouched.
        ImageDraw.Draw(f).line((40,94,55,94),fill=OUTLINE+(255,))
        f,cut=border(f);frames.append(f)
        stats.append({'animation':name,'frame':c,'sourceCell':[512,512], 'crop':[16,16,496,496], 'integerReduction':5,'borderPixelsTrimmed':cut,'bbox':f.getbbox()})
    if name=='attack1': frames[3]=frames[2].copy()
    for c,f in enumerate(frames):battle.paste(f,(c*96,row*96))
battle=palette(battle); battle.save(OUT/'battle/hg_battle_laterne_s2.png')

im=Image.open(SOURCE/'map.png').convert('RGBA');assert im.size==(1024,1536)
maps=Image.new('RGBA',(128,192))
for r in range(4):
    for c in range(4):
        f=binary(im.crop((c*256,r*384,(c+1)*256,(r+1)*384))).resize((32,48),Image.Resampling.NEAREST)
        f=remove_shadow(f,41)
        # All map shadows use the required fixed strip y44..46.
        a=np.array(f);a[44:47]=0;f=Image.fromarray(a)
        ImageDraw.Draw(f).ellipse((11,44,20,46),fill=OUTLINE+(255,))
        f,cut=border(f);maps.paste(f,(c*32,r*48))
maps=palette(maps);maps.save(OUT/'characters/hg_form_laterne_s2.png')

icon=binary(Image.open(SOURCE/'icon.png'));factor=math.ceil(max(icon.size)/30)
canvas=Image.new('RGBA',(factor*32,factor*32));canvas.paste(icon,((canvas.width-icon.width)//2,(canvas.height-icon.height)//2))
icon=palette(border(canvas.resize((32,32),Image.Resampling.NEAREST))[0]);icon.save(OUT/'ui/hg_zug_laterne_s2.png')

records=json.loads((SOURCE/'generation_sources.json').read_text())
meta={'path':'laterne','tool':'built-in image_gen.imagegen','referenceRevision':'3deb2a5e09a67980e0ebcc4230a2e91a928605cd','prompts':records,
      'processing':{'battle':'Separately designed animation poses in six-frame source storyboards; individual512x512cells cropped to central480x480; integer5xNearestNeighbor reduction; alpha threshold128; fixed shadow;1px border trim;32source-derived palette colors reserved by material; attack1localframe4 copies3 exactly.',
                    'map':'Individual256x384sourcecells, integer8xNearestNeighbor reduction, binaryalpha128, fixed shadowy44..46 and1px border trim.',
                    'ui':f'Original padded without scaling to{factor*32}square; integer{factor}xNearestNeighbor reduction, binaryalpha128,1pxmargin,source-derived palette.'},
      'frameStats':stats,
      'visualReview':['Living glass-ribbed flame-eye angel, four light-cone/brass-rib wings, dark soot contrast','Attack2 redrawn as shaded curved light cone originating in flame heart','All four actual map directions, rear without face or heart','Detached wings and fully prone last defeated frame']}
(WORK/'docs/art').mkdir(parents=True,exist_ok=True)
(WORK/'docs/art/batch-ek-gestalt2-laterne-generation.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
for name,im in [('battle',battle),('map',maps),('icon',icon)]:
    a=np.array(im);print(name,im.size,'colors',len(set(map(tuple,a[a[:,:,3]>0,:3]))))
