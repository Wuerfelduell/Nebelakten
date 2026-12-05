#!/usr/bin/env python3
"""Technical-only integer NN sprite packaging; never draws character artwork."""
from pathlib import Path
from PIL import Image, ImageDraw
import json, sys, hashlib

ROOT=Path('/workspace/scratch/d1b193f85112')
ROWS=['idle','attack1','attack2','special','hurt','defeated']

def pixels(im):
 return im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata()

def clean_alpha(im):
 im=im.convert('RGBA'); data=[]
 for r,g,b,a in pixels(im):
  data.append((r,g,b,255) if a>=128 else (0,0,0,0))
 im.putdata(data); return im

def clear_margin(im):
 p=im.load(); n=0
 for y in range(im.height):
  for x in range(im.width):
   if x in (0,im.width-1) or y in (0,im.height-1):
    if p[x,y][3]:n+=1
    p[x,y]=(0,0,0,0)
 return n

def assembled(path):
 work=ROOT/'ek_work'/path; raw=work/'raw'; logs=[]; bf=[]
 for row in ROWS:
  im=Image.open(raw/(row+'.png')).convert('RGBA'); cw,ch=im.width//3,im.height//2
  if (cw,ch)!=(512,512): raise ValueError((row,im.size))
  for k in range(6):
   cell=clean_alpha(im.crop(((k%3)*cw,(k//3)*ch,(k%3+1)*cw,(k//3+1)*ch)))
   bbox=cell.getbbox();x=16;y=16
   # Adjust only the crop translation when the whole drawing fits a 480 square.
   if bbox and bbox[2]-bbox[0]<=470:
    x=max(0,min(32,(bbox[0]+bbox[2])//2-240))
   if bbox and bbox[3]-bbox[1]<=470:
    y=max(0,min(32,(bbox[1]+bbox[3])//2-240))
   # Keep animation vertical registration consistent with the source cells.
   y=16
   total=sum(p[3]>0 for p in pixels(cell))
   crop=cell.crop((x,y,x+480,y+480))
   kept=sum(p[3]>0 for p in pixels(crop))
   f=crop.resize((96,96),Image.Resampling.NEAREST)
   edge=clear_margin(f)
   logs.append({'kind':'battle','row':row,'frame':k,'source_cell':[512,512],
                'crop':[x,y,x+480,y+480],'integer_reduction':5,
                'visible_source_pixels_outside_crop':total-kept,'removed_final_border_pixels':edge})
   bf.append(f)
 # The two intentional held anticipation frames are exact copies.
 bf[9]=bf[8].copy()
 battle=Image.new('RGBA',(576,576))
 for n,f in enumerate(bf):battle.paste(f,((n%6)*96,(n//6)*96))
 im=Image.open(raw/'map.png').convert('RGBA');cw,ch=im.width//4,im.height//4
 if (cw,ch)!=(256,384):raise ValueError(('map',im.size))
 mf=[]
 for k in range(16):
  f=clean_alpha(im.crop(((k%4)*cw,(k//4)*ch,(k%4+1)*cw,(k//4+1)*ch)))
  f=f.resize((32,48),Image.Resampling.NEAREST)
  shifted=Image.new('RGBA',(32,48));shifted.paste(f,(0,2));f=shifted
  edge=clear_margin(f);mf.append(f)
  logs.append({'kind':'map','frame':k,'source_cell':[256,384],'integer_reduction':8,
               'registration_translation':[0,2],'removed_final_border_pixels':edge})
 for row in range(4):
  shadow=mf[row*4].crop((0,44,32,47))
  for k in range(4):mf[row*4+k].paste(shadow,(0,44))
 map_im=Image.new('RGBA',(128,192))
 for n,f in enumerate(mf):map_im.paste(f,((n%4)*32,(n//4)*48))
 im=clean_alpha(Image.open(raw/'ui.png'));factor=(max(im.size)+95)//32
 # A whole-number reduction of a padded canvas gives at least 1px portrait margin.
 side=factor*32;pad=Image.new('RGBA',(side,side));pad.paste(im,((side-im.width)//2,(side-im.height)//2))
 ui=pad.resize((32,32),Image.Resampling.NEAREST);edge=clear_margin(ui)
 logs.append({'kind':'ui','source_size':list(im.size),'padded_size':[side,side],
              'integer_reduction':factor,'removed_final_border_pixels':edge})
 # Shared 32-color palette from actual imagegen artwork, with required outline.
 samples=[]
 for im in [battle,map_im,ui]:samples.extend([p[:3] for p in pixels(im) if p[3]])
 sample=Image.new('RGB',(len(samples),1));sample.putdata(samples)
 reserved={'sq_waage':[(75,50,95),(134,83,156),(210,153,223)],
           'sq_moor':[(49,91,77),(80,161,137),(111,224,208)],
           'sq_uhr':[(133,81,39),(215,154,62),(235,205,141)]}[path]
 q=sample.quantize(colors=28,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
 pal=q.getpalette()[:84];colors=[tuple(pal[i:i+3]) for i in range(0,len(pal),3)]
 colors=[(235,205,141) if c==(255,255,255) else c for c in colors]
 colors.extend(reserved+[(26,28,44)]); palette=Image.new('P',(1,1));palette.putpalette([v for c in colors for v in c]+[26,28,44]*(256-len(colors)))
 out={}
 for kind,im in [('battle',battle),('map',map_im),('ui',ui)]:
  alpha=im.getchannel('A');rgb=im.convert('RGB').quantize(palette=palette,dither=Image.Dither.NONE).convert('RGB')
  rgba=rgb.convert('RGBA');rgba.putalpha(alpha)
  data=[]
  for r,g,b,a in pixels(rgba):
   if not a:data.append((0,0,0,0))
   elif max(r,g,b)<34:data.append((26,28,44,255))
   else:data.append((r,g,b,255))
  rgba.putdata(data);out[kind]=rgba
 paths={'battle':f'battle/hg_battle_{path}_s2.png','map':f'characters/hg_form_{path}_s2.png','ui':f'ui/hg_zug_{path}_s2.png'}
 for kind,im in out.items():
  dest=work/'public/sprites'/paths[kind];dest.parent.mkdir(parents=True,exist_ok=True);im.save(dest)
 metadata_path=work/f'docs/art/batch-ek-gestalt2-{path}-generation.json';meta=json.loads(metadata_path.read_text())
 meta['postprocessing']={'alpha_threshold':128,'palette':'32 shared colors median-cut from generated visible pixels; required outline #1a1c2c',
 'dither':False,'artwork_redrawn_procedurally':False,'held_frame_copy':[8,9],
 'map_shadow':'Generated first-frame shadow strip y44..46 retained stationary across four frames in each direction',
 'frames':logs,'source_sha256':{p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in raw.glob('*.png') if p.stem in ROWS+['map','ui']}}
 metadata_path.write_text(json.dumps(meta,ensure_ascii=False,indent=2)+'\n')
 print(json.dumps({'path':path,'source_crop_loss':sum(l.get('visible_source_pixels_outside_crop',0) for l in logs),
  'final_edge_trim':sum(l.get('removed_final_border_pixels',0) for l in logs),'colors':{k:len(set(p[:3] for p in pixels(im) if p[3])) for k,im in out.items()}},indent=2))

if __name__=='__main__':assembled(sys.argv[1])
