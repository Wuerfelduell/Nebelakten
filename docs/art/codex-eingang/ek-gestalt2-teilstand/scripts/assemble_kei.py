from pathlib import Path
import json, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import label

ROOT=Path('/workspace/scratch/d1b193f85112')
P=sys.argv[1]
WORK=ROOT/'ek_work'/P
SOURCE=WORK/'source'
OUT=WORK/'public/sprites'
for d in ['battle','characters','ui']: (OUT/d).mkdir(parents=True,exist_ok=True)
ROWS=['idle','attack1','attack2','special','hurt','defeated']
notes=[]

def binary(im):
 a=np.array(im.convert('RGBA'))
 a[:,:,3]=np.where(a[:,:,3]>=128,255,0)
 a[a[:,:,3]==0]=0
 return Image.fromarray(a)

def small_shadow_remove(im,min_y):
 a=np.array(im);mask=a[:,:,3]>0
 labs,n=label(mask,np.ones((3,3)))
 for k in range(1,n+1):
  ys,xs=np.where(labs==k)
  if not len(xs): continue
  if ys.min()>=min_y and ys.max()-ys.min()<=3 and xs.max()-xs.min()<=24 and len(xs)<=70 and a[ys,xs,:3].mean()<85:
   a[ys,xs]=0
 return Image.fromarray(a)

def trim_edge(im):
 a=np.array(im);a[0]=0;a[-1]=0;a[:,0]=0;a[:,-1]=0
 return Image.fromarray(a)

def palette(im,colors=32):
 a=np.array(im); visible=a[:,:,3]>0; pix=a[:,:,:3][visible]
 if P=='kessel':
  # Reserve source-derived colors for the small material accents. An adaptive
  # whole-sheet palette otherwise spends almost all entries on the cloud wings.
  p=pix.astype(float); green=(p[:,1]>p[:,0]*1.09)&(p[:,2]>p[:,0]*1.04)&(p[:,1]>=p[:,2]*.94)
  copper=(p[:,0]>p[:,2]*1.22)&(p[:,1]>p[:,2]*1.08)&~green
  neutral=~green&~copper
  groups=[(neutral,15),(copper,9),(green,7)]
  outpix=np.zeros_like(pix)
  for mask,n in groups:
   values=pix[mask]
   if not len(values): continue
   strip=Image.fromarray(values.reshape(-1,1,3))
   q=strip.quantize(colors=n,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
   pal=np.array(q.getpalette(),dtype=np.uint8).reshape(-1,3)[:n].copy()
   if mask is neutral: pal=np.concatenate((pal,np.array([[26,28,44]],dtype=np.uint8)),axis=0)
   d=((values.astype(np.int32)[:,None,:]-pal.astype(np.int32)[None,:,:])**2).sum(axis=2)
   outpix[mask]=pal[d.argmin(axis=1)]
  a[visible,:3]=outpix;a[~visible]=0
  return Image.fromarray(a)
 strip=Image.fromarray(pix.reshape(-1,1,3))
 q=strip.quantize(colors=colors,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
 pal=np.array(q.getpalette(),dtype=np.uint8).reshape(-1,3)[:colors].copy()
 darkest=np.argmin(pal.astype(float).sum(axis=1));pal[darkest]=(26,28,44)
 pimg=Image.new('P',(1,1));pimg.putpalette(pal.reshape(-1).tolist()+pal[darkest].tolist()*(256-len(pal)))
 out=np.array(Image.fromarray(a[:,:,:3]).quantize(palette=pimg,dither=Image.Dither.NONE).convert('RGB'))
 b=np.dstack([out,a[:,:,3]]);b[~visible]=0
 return Image.fromarray(b)

# Source storyboards are separated first; the only resize is integer /5 NN.
battle=Image.new('RGBA',(576,576))
frame_stats=[]
for row,name in enumerate(ROWS):
 im=Image.open(SOURCE/f'{name}.png').convert('RGBA')
 if im.size!=(1536,1024): raise ValueError((name,im.size))
 frames=[]
 for i in range(6):
  cell=binary(im.crop((i%3*512,i//3*512,i%3*512+512,i//3*512+512)))
  f=cell.crop((16,16,496,496)).resize((96,96),Image.Resampling.NEAREST)
  f=small_shadow_remove(f,85)
  f2=Image.new('RGBA',(96,96));f2.paste(f,(0,3));f=f2
  # Identical small shadow establishes the common ground plane.
  sd=ImageDraw.Draw(f);sd.ellipse((41,92,55,93),fill=(26,28,44,255))
  f=trim_edge(f)
  frames.append(f)
 if name=='attack1': frames[3]=frames[2].copy()
 for i,f in enumerate(frames):
  battle.paste(f,(i*96,row*96))
  frame_stats.append({'animation':name,'frame':i,'bbox':f.getbbox(),'area':int(np.count_nonzero(np.array(f)[:,:,3]))})
battle=palette(battle)
battle.save(OUT/'battle'/f'hg_battle_{P}_s2.png')

# Map source has exact256x384 cells. Integer /8 NN gives32x48.
im=Image.open(SOURCE/'map.png').convert('RGBA')
if im.size!=(1024,1536): raise ValueError(('map',im.size))
map_sheet=Image.new('RGBA',(128,192))
for r in range(4):
 for c in range(4):
  f=binary(im.crop((c*256,r*384,(c+1)*256,(r+1)*384))).resize((32,48),Image.Resampling.NEAREST)
  f=small_shadow_remove(f,43)
  sd=ImageDraw.Draw(f);sd.ellipse((12,44,20,46),fill=(26,28,44,255))
  f=trim_edge(f);map_sheet.paste(f,(c*32,r*48))
map_sheet=palette(map_sheet)
map_sheet.save(OUT/'characters'/f'hg_form_{P}_s2.png')

# Portrait source is padded without scaling to a32-multiple square, then /N NN.
icon=binary(Image.open(SOURCE/'icon.png').convert('RGBA'))
factor=int(np.ceil(max(icon.size)/30))
canvas=Image.new('RGBA',(factor*32,factor*32))
canvas.paste(icon,((canvas.width-icon.width)//2,(canvas.height-icon.height)//2))
icon=palette(trim_edge(canvas.resize((32,32),Image.Resampling.NEAREST)))
icon.save(OUT/'ui'/f'hg_zug_{P}_s2.png')

meta=json.loads((SOURCE/'generation_sources.json').read_text())
meta.update({'path':P,'tool':'built-in image_gen.imagegen','referenceRevision':'3deb2a5e09a67980e0ebcc4230a2e91a928605cd','intent':'Generated individual animation poses in six-frame storyboards, extracted each frame and assembled into exact sheets.','processing':{'battle':'Each512x512sourcecell: central480x480crop; integer5xNearestNeighbor reduction;3pxdownplacement; binaryalpha128; fixedsmallshadow;1pxborder; common32colorpalette; attack1frame4copiesframe3 mandatedhold.','map':'Exact256x384sourcecells; integer8xNearestNeighbor reduction; binaryalpha128; fixedshadowy44-46;1pxborder; common32colorpalette.','ui':f'Paddedwithoutscalingto{factor*32}square; integer{factor}xNearestNeighbor reduction; binaryalpha128;1pxborder;32colorpalette.'},'frameStats':frame_stats})
(WORK/'docs/art').mkdir(parents=True,exist_ok=True)
(WORK/'docs/art'/f'batch-ek-gestalt2-{P}-generation.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
for kind,im in [('battle',battle),('map',map_sheet),('icon',icon)]:
 a=np.array(im);print(kind,im.size,'colors',len(set(map(tuple,a[a[:,:,3]>0,:3]))),'area',int(np.count_nonzero(a[:,:,3])))
print('idle',frame_stats[0])
