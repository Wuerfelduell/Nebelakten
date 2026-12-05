"""Validate EB raster assets; run from any working directory. Pillow only."""
from pathlib import Path
from PIL import Image
from collections import Counter
import hashlib,json,sys
ROOT=Path(__file__).resolve().parents[3];BATCH='rivalen_figur';SPR=ROOT/'public/sprites'
manifest=json.loads((SPR/f'manifest-{BATCH}.json').read_text());assets=manifest['assets'];errors=[];records=[]
pids=['laterne','faden','maske','echo','kessel','eisen','schluessel','sq_waage','sq_moor','sq_uhr'];expected={}
for pid in pids:
 for file,size,cell,cols,rows,ref in [(f'characters/rv_{pid}_1_walk.png',(64,128),(16,32),4,4,'characters/fasserin_walk.png'),(f'portraits/heads/rv_{pid}_1.png',(24,24),(24,24),1,1,'portraits/heads/vmn_fischerin.png'),(f'portraits/rv_{pid}_1_emotions.png',(256,64),(64,64),4,1,'portraits/fasserin_emotions.png')]:expected[file]=(size,cell,cols,rows,ref)
if {a['file'] for a in assets}!=set(expected) or len(assets)!=30:errors.append('Must contain exactly the 30 requested assets')
for a in assets:
 file=a['file'];local=[]
 if file not in expected:continue
 size,cell,cols,rows,ref=expected[file];p=SPR/file
 if not p.exists():errors.append(f'Missing {file}');continue
 im=Image.open(p).convert('RGBA');px=list(im.get_flattened_data() if hasattr(im, "get_flattened_data") else im.getdata());colors=set(c[:3] for c in px if c[3]);alphas={c[3] for c in px}
 if im.size!=size:local.append('Dimensions')
 if (a['width'],a['height'])!=size or (a['frameWidth'],a['frameHeight'])!=cell or (a['columns'],a['rows'])!=(cols,rows):local.append('Manifest grid')
 if len(colors)>31:local.append('Palette exceeds 31 visible + 1 transparent')
 if not alphas<= {0,255} or 0 not in alphas or 255 not in alphas:local.append('Alpha is not binary transparent')
 if any(c[3]==0 and c[:3]!=(0,0,0) for c in px):local.append('Uncleared RGB behind transparency')
 if im.tobytes()==Image.open(SPR/ref).convert('RGBA').tobytes():local.append('Pixel-identical to template')
 hashes=[];bounds=[]
 for row in range(rows):
  for col in range(cols):
   w,h=cell;fr=im.crop((col*w,row*h,(col+1)*w,(row+1)*h));box=fr.getbbox();bounds.append(box);hashes.append(hashlib.sha256(fr.tobytes()).hexdigest())
   if not box:local.append(f'Empty required cell {row},{col}');continue
   pixels=fr.load()
   if box[0]==0 or box[2]==w or box[1]==0 or box[3]==h:local.append(f'Clipped cell margin {row},{col}')
   for y in range(h):
    for x in range(w):
     c=pixels[x,y]
     if not c[3]:continue
     boundary=any(not (0<=nx<w and 0<=ny<h) or pixels[nx,ny][3]==0 for nx,ny in [(x-1,y),(x+1,y),(x,y-1),(x,y+1)])
     if boundary and c[:3]!=(26,28,44):local.append(f'Contour not #1a1c2c in cell {row},{col}');break
    else:continue
    break
   if 'baseline' in a and (a['baseline']!=30 or box[3]!=31):local.append(f'Footline differs from y30 in cell {row},{col}')
 if cols*rows>1 and len(set(hashes))!=cols*rows:local.append('Duplicate poses')
 if file.endswith('_walk.png'):
  expected_animations={d:list(range(i*4,i*4+4)) for i,d in enumerate(['down','left','right','up'])}
 elif file.endswith('_emotions.png'):expected_animations={d:[i] for i,d in enumerate(['neutral','spoettisch','wuetend','respektvoll'])}
 else:expected_animations={'idle':[0]}
 if {k:v['frames'] for k,v in a['animations'].items()}!=expected_animations:local.append('Animation order')
 records.append({'file':file,'size':im.size,'visibleColors':len(colors),'alpha':sorted(alphas),'cellBounds':bounds,'uniqueFrames':len(set(hashes)),'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'ok':not local,'errors':local})
 errors.extend(f'{file}: {e}' for e in local)
report={'batch':BATCH,'ok':not errors,'fileCount':len(assets),'errors':errors,'files':records,'note':'Numerical checks do not replace visual review of likeness, direction, gait and expressions.'}
(ROOT/f'docs/art/batch-{BATCH}-validation.json').write_text(json.dumps(report,indent=2)+'\n')
for r in records:print(('OK' if r['ok'] else 'FAIL')+f" {r['file']} {r['size']} colors={r['visibleColors']} frames={r['uniqueFrames']}")
for e in errors:print('ERROR '+e)
print(f"{'PASS' if not errors else 'FAIL'}: {len(assets)}/30 files")
sys.exit(bool(errors))
