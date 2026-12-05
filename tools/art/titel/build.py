"""Rebuild ED from the three image_gen originals in RAW; Pillow only.
Usage: python tools/art/titel/build.py /path/to/raw
All resizing uses integer Nearest Neighbor. No font is used for the wordmark.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import json,sys,hashlib,math
ROOT=Path(__file__).resolve().parents[3];RAW=Path(sys.argv[1]);OUT=ROOT/'public/sprites/ui/titel'
OUT.mkdir(parents=True,exist_ok=True)
P=['#1a1c2c','#252b38','#58433c','#715648','#886332','#92745a','#b3946e','#cfb18a','#e0c9a1','#ebcd8d','#f0ce80','#ba8942','#dbac5d','#8b5d49','#68473e','#425360','#586c78','#71858b','#95a5a5']
COL=[tuple(bytes.fromhex(c[1:])) for c in P];DARK=COL[0]
def nearest(rgb,colors=COL):return min(colors,key=lambda c:sum((a-b)**2 for a,b in zip(rgb,c)))
def reduce(name,size,factor):
 im=Image.open(RAW/name).convert('RGBA');a=im.getchannel('A').point(lambda v:255 if v>=128 else 0);im.putalpha(a)
 # Center opaque motif, retaining only pixels with real binary-alpha coverage.
 box=a.getbbox();im=im.crop(box);canvas=Image.new('RGBA',(size[0]*factor,size[1]*factor));assert im.width<=canvas.width and im.height<=canvas.height
 canvas.paste(im,((canvas.width-im.width)//2,(canvas.height-im.height)//2));canvas.save(RAW/(name.replace('.png','_canvas.png')))
 im=canvas.resize(size,Image.Resampling.NEAREST);pix=im.load()
 for y in range(im.height):
  for x in range(im.width):
   r,g,b,a=pix[x,y]
   pix[x,y]=(*nearest((r,g,b)),255) if a else (0,0,0,0)
 return im
logo=reduce('logo_original.png',(320,64),10)
# Limit the brass lettering to three steps; retain slate fog and the small amber flame.
lp=logo.load();metal=[tuple(bytes.fromhex(h)) for h in ['886332','cfb18a','ebcd8d']]
for y in range(64):
 for x in range(320):
  r,g,b,a=lp[x,y]
  if a and r>g*1.06 and g>b*1.12 and r>95:lp[x,y]=(*nearest((r,g,b),metal),255)
# Normalize dark border pixels and add a precisely one-pixel down-right shadow.
for y in range(64):
 for x in range(320):
  r,g,b,a=lp[x,y]
  if a and max(r,g,b)<80:lp[x,y]=(*DARK,255)
shadow=Image.new('RGBA',logo.size);sp=shadow.load()
for y in range(63):
 for x in range(319):
  if lp[x,y][3]:sp[x+1,y+1]=(*DARK,255)
logo=Image.alpha_composite(shadow,logo);logo.save(OUT/'logo.png');logo.resize((640,128),Image.Resampling.NEAREST).save(OUT/'logo_2x.png')
emblem=reduce('emblem_original.png',(64,64),22);favicon=reduce('favicon_original.png',(32,32),36)
# Normalize the one-pixel silhouette edge without dilating or doubling the outline.
for im in [emblem,favicon]:
 a=im.getchannel('A');inside=a.filter(ImageFilter.MinFilter(3));pixels=im.load()
 for y in range(im.height):
  for x in range(im.width):
   if a.getpixel((x,y)) and not inside.getpixel((x,y)):pixels[x,y]=(*DARK,255)
# Manual grid cleanup: preserve a two-pixel light core at the 16px reduction.
fd=ImageDraw.Draw(favicon)
fd.rectangle((19,16,31,31),fill=(0,0,0,0))
fd.rectangle((19,16,24,26),fill=(*COL[12],255))
fd.line((25,16,25,27),fill=(*DARK,255),width=1)
fd.line((19,27,25,27),fill=(*DARK,255),width=1)
fd.rectangle((22,19,28,28),fill=(*DARK,255))
fd.rectangle((24,16,26,18),fill=(*DARK,255));fd.point((25,17),fill=(*COL[11],255))
fd.line((21,20,29,20),fill=(*COL[12],255),width=1)
fd.rectangle((23,22,27,26),fill=(*COL[4],255))
fd.rectangle((24,22,26,25),fill=(*COL[9],255))
fd.line((22,28,28,28),fill=(*COL[11],255),width=1)
for im in [emblem,favicon]:
 im.putdata([p if p[3] else (0,0,0,0) for p in im.getdata()])
emblem.save(OUT/'emblem.png');favicon.save(OUT/'favicon.png')
# Each glimmer frame is rendered independently, strictly inside brass pixels.
frames=[];lp=logo.load();xs=[x for y in range(64) for x in range(320) if lp[x,y][:3] in metal and lp[x,y][3]];lo,hi=min(xs),max(xs)
for i in range(4):
 frame=Image.new('RGBA',(320,64));fp=frame.load();center=lo+(hi-lo)*(i+0.5)/4
 for y in range(64):
  for x in range(320):
   p=lp[x,y]
   if p[3] and p[:3] in metal and abs(x-center+(y-29)*0.32)<=7:
    # Sparse opaque metallic glints, never a translucent veil or full letter copy.
    if ((x+2*y)%5==0 or (y<=23 and (x+y)%2==0)):fp[x,y]=(*COL[10 if (x+y)%3==0 else 12],255)
 frame.resize((2560,512),Image.Resampling.NEAREST).save(RAW/f'glimmen_{i}_raw.png');frames.append(frame)
sheet=Image.new('RGBA',(1280,64))
for i,f in enumerate(frames):sheet.paste(f,(i*320,0))
sheet.save(OUT/'logo_glimmen.png')
assets=[]
for name,w,h,fw,cols in [('logo',320,64,320,1),('logo_2x',640,128,640,1),('logo_glimmen',1280,64,320,4),('emblem',64,64,64,1),('favicon',32,32,32,1)]:
 assets.append({'id':'titel_'+name,'file':'ui/titel/'+name+'.png','width':w,'height':h,'frameWidth':fw,'frameHeight':h,'columns':cols,'rows':1,'transparent':True,'animations':{'glimmen' if cols==4 else 'idle':{'frames':list(range(cols)),'frameRate':4 if cols==4 else 1}}})
manifest={'version':1,'batch':'titel','status':'exported; runtime integration pending','paletteMaxVisibleColors':32,'palette':P,'assets':assets}
(ROOT/'public/sprites/manifest-titel.json').write_text(json.dumps(manifest,indent=2)+'\n')
# Contact sheet: all five complete files at exactly 3x; animation additionally split for inspection.
preview=Image.new('RGB',(3840,1900),'#2a2a33');d=ImageDraw.Draw(preview)
y=12
for name in ['logo','logo_2x','logo_glimmen','emblem','favicon']:
 im=Image.open(OUT/(name+'.png')).convert('RGBA');d.text((8,y),name,fill='#e0c9a1');preview.paste(im.resize((im.width*3,im.height*3),Image.Resampling.NEAREST),(0,y+18),im.resize((im.width*3,im.height*3),Image.Resampling.NEAREST));y+=im.height*3+40
# All six city backgrounds at native size and logo alignment; enlarge composites 2x for reading.
def scene(ch):
 if ch==1:return Image.open(ROOT/'public/sprites/ui/07_06_title.png').convert('RGBA')
 canvas=Image.new('RGBA',(480,270),(42,42,51,255))
 for layer in ['himmel','stadt','nebel','vordergrund']:
  p=ROOT/f'public/sprites/ui/titel_k{ch}_{layer}.png'
  if p.exists():canvas.alpha_composite(Image.open(p).convert('RGBA').crop((0,0,480,270)))
 return canvas
for ch in range(1,7):
 sc=scene(ch);sc.alpha_composite(logo,(80,8));x=(ch-1)*640
 d.text((x+8,y),['Kettlegate','Wexmoor','Dunscar','Calderwick','Briarholt','Varrowmouth'][ch-1],fill='#e0c9a1');preview.paste(sc.resize((480,270),Image.Resampling.NEAREST).convert('RGB'),(x,y+22))
# Explicit 16px favicon and fog contrast samples.
y+=300
for i,bg in enumerate(['#101522','#95a5a5']):
 sw=Image.new('RGBA',(320,64),bg);sw.alpha_composite(logo);preview.paste(sw.resize((960,192),Image.Resampling.NEAREST).convert('RGB'),(i*1050,y));
f16=favicon.resize((16,16),Image.Resampling.NEAREST);preview.paste(f16.resize((128,128),Image.Resampling.NEAREST),(2200,y),f16.resize((128,128),Image.Resampling.NEAREST));d.text((2200,y+138),'favicon @16x16 (8x view)',fill='#e0c9a1')
preview.crop((0,0,3840,y+210)).save(ROOT/'docs/art/batch-titel-preview.png')
print('Built five sprites, separate glimmer frames, manifest and preview.')
