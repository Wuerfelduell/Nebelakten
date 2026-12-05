"""Assemble independently generated raw frames; never resize a complete sheet."""
from pathlib import Path
from PIL import Image, ImageDraw
import json, math, hashlib, argparse
import numpy as np
ROOT=Path(__file__).resolve().parents[3]
BATCH='rivalen_figur'
parser=argparse.ArgumentParser();parser.add_argument('--raw',required=True);parser.add_argument('--partial',action='store_true');args=parser.parse_args()
raw=Path(args.raw)
paths=['laterne','faden','maske','echo','kessel','eisen','schluessel','sq_waage','sq_moor','sq_uhr']
names=['Corvin Ashby','Mirela Stroud','Silas Morrel','Petra Sandor','Bram Sutter','Garrick Holm','Nell Quist','Ottoline Brack','Fenna Caddow','Tobias Merrin']
outline=(26,28,44)
# Quantization palette is selected ONLY from existing reference pixels, plus mandated outline.
def palette_for(pid,kind):
 refs=['battle/battle_player.png',f'battle/enemy_rv_{pid}.png',{'walk':'characters/fasserin_walk.png','head':'portraits/heads/vmn_fischerin.png','emotion':'portraits/fasserin_emotions.png'}[kind]]
 counts={}
 for ref in refs:
  a=np.array(Image.open(ROOT/'public/sprites'/ref).convert('RGBA'))
  cs,ns=np.unique(a[a[:,:,3]==255,:3],axis=0,return_counts=True)
  for c,n in zip(cs,ns):
   t=tuple(map(int,c))
   if max(t)-min(t)<12 and min(t)>225:continue
   if max(t)<18:continue
   # Tobias has brown hair/waistcoat: exclude wine-red reference accents
   # that otherwise turn his expression variants pink during quantization.
   if pid=='sq_uhr' and t[0]>t[1]*1.35 and t[2]>t[1]*1.1:continue
   counts[t]=counts.get(t,0)+int(n)
 # Preserve a representative spread through reference RGB space, not just coat colors.
 chosen=[outline]
 candidates=list(counts)
 for _ in range(30):
  remaining=[c for c in candidates if c not in chosen]
  if not remaining:break
  c=max(remaining,key=lambda c:min(sum((c[i]-x[i])**2 for i in range(3)) for x in chosen)*(1+math.log1p(counts[c])/12))
  chosen.append(c)
 return chosen

def frame(p,size,palette,kind):
 im=Image.open(p).convert('RGBA');a=np.array(im);a[:,:,3]=np.where(a[:,:,3]>=128,255,0);a[a[:,:,3]==0]=0
 im=Image.fromarray(a);box=im.getbbox()
 if not box:raise ValueError(f'Empty raw {p}')
 im=im.crop(box);w,h=size
 factor=max(1,math.ceil(max(im.width/(w-2),im.height/(h-3))))
 canvas=Image.new('RGBA',(w*factor,h*factor))
 x=(canvas.width-im.width)//2;y=31*factor-im.height if kind=='walk' else (canvas.height-im.height)//2
 canvas.alpha_composite(im,(x,y));im=canvas.resize(size,Image.Resampling.NEAREST)
 a=np.array(im);mask=a[:,:,3]>0
 # One-pixel contour on the occupied side of the silhouette, including gaps.
 inside=mask.copy()
 for dx,dy in [(1,0),(-1,0),(0,1),(0,-1)]:inside &= np.roll(mask,(dy,dx),(0,1))
 boundary=mask&~inside
 rgb=a[:,:,:3].astype(np.int32);pal=np.array(palette,dtype=np.int32)
 nearest=np.argmin(((rgb[:,:,None,:]-pal[None,None,:,:])**2).sum(axis=3),axis=2)
 a[:,:,:3]=pal[nearest];a[:,:,3]=mask.astype('uint8')*255;a[~mask]=0;a[boundary,:3]=outline
 if kind=='walk':
  ys,xs=np.where(mask)
  if len(ys) and max(ys)!=30:
   delta=30-max(ys);tmp=np.zeros_like(a);tmp[delta:]=a[:h-delta];a=tmp
 return Image.fromarray(a),{'source':p.name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'integerReduction':factor,'crop':list(box),'offset':[x,y]}
assets=[];audit=[]
for pid,name in zip(paths,names):
 for kind,count,size,cols,rows in [('walk',16,(16,32),4,4),('head',1,(24,24),1,1),('emotion',4,(64,64),4,1)]:
  raws=[raw/f'rv_{pid}_1_{kind}_{i:02d}.png' for i in range(count)]
  if not all(p.exists() for p in raws):
   if args.partial:continue
   raise FileNotFoundError(next(p for p in raws if not p.exists()))
  pal=palette_for(pid,kind);sheet=Image.new('RGBA',(size[0]*cols,size[1]*rows))
  for i,p in enumerate(raws):
   im,record=frame(p,size,pal,kind);sheet.alpha_composite(im,((i%cols)*size[0],(i//cols)*size[1]));audit.append(record)
  file=f'characters/rv_{pid}_1_walk.png' if kind=='walk' else f'portraits/heads/rv_{pid}_1.png' if kind=='head' else f'portraits/rv_{pid}_1_emotions.png'
  target=ROOT/'public/sprites'/file;target.parent.mkdir(parents=True,exist_ok=True);sheet.save(target)
  animations={d:{'frames':list(range(i*4,i*4+4)),'frameRate':6} for i,d in enumerate(['down','left','right','up'])} if kind=='walk' else {s:{'frames':[i],'frameRate':1} for i,s in enumerate(['neutral','spoettisch','wuetend','respektvoll'])} if kind=='emotion' else {'idle':{'frames':[0],'frameRate':1}}
  entry={'id':Path(file).stem,'file':file,'width':sheet.width,'height':sheet.height,'frameWidth':size[0],'frameHeight':size[1],'columns':cols,'rows':rows,'transparent':True,'animations':animations}
  if kind=='walk':entry['baseline']=30
  assets.append(entry)
manifest={'version':1,'batch':BATCH,'status':'exported; runtime integration pending','paletteMaxVisibleColors':31,'assets':assets}
(ROOT/f'public/sprites/manifest-{BATCH}.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
(raw.parent/f'{BATCH}-processing.json').write_text(json.dumps(audit,indent=2)+'\n')
preview=Image.new('RGB',(1090,410*10),'#2a2a33');draw=ImageDraw.Draw(preview)
for idx,(pid,name) in enumerate(zip(paths,names)):
 y=idx*410;draw.text((10,y+4),f'{name} | {pid}',fill='#e8dac0')
 for file,pos in [(f'characters/rv_{pid}_1_walk.png',(10,y+23)),(f'portraits/heads/rv_{pid}_1.png',(216,y+23)),(f'portraits/rv_{pid}_1_emotions.png',(306,y+23))]:
  p=ROOT/'public/sprites'/file
  if p.exists():
   im=Image.open(p).convert('RGBA');im=im.resize((im.width*3,im.height*3),Image.Resampling.NEAREST);preview.paste(im,pos,im)
 for n,label in enumerate(['neutral','spoettisch','wuetend','respektvoll']):draw.text((306+n*192,y+220),label,fill='#e8dac0')
preview.save(ROOT/f'docs/art/batch-{BATCH}-preview.png')
print(f'Exported {len(assets)}/30 assets from {len(audit)}/210 independently generated raw frames')
