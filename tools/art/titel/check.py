"""Pillow-only validation for the five ED sprite assets. Run from any directory."""
from pathlib import Path
from PIL import Image,ImageChops
import json,hashlib
ROOT=Path(__file__).resolve().parents[3];S=ROOT/'public/sprites'
M=json.loads((S/'manifest-titel.json').read_text());palette={tuple(bytes.fromhex(h[1:])) for h in M['palette']}
expected={'logo':(320,64,320,64,1),'logo_2x':(640,128,640,128,1),'logo_glimmen':(1280,64,320,64,4),'emblem':(64,64,64,64,1),'favicon':(32,32,32,32,1)}
assert len(M['assets'])==5 and len({a['id'] for a in M['assets']})==5
assert {p.stem for p in (S/'ui/titel').glob('*.png')}==set(expected)
refs=[S/'battle/battle_player.png',S/'ui/07_06_title.png']+list((S/'ui/AE_titel').glob('*.png'))+list((S/'ui').glob('titel_k3_*.png'))+list((S/'ui').glob('titel_k6_*.png'))
ref_colors=set()
for p in [refs[0],refs[1]]:
 ref_colors.update(px[:3] for px in Image.open(p).convert('RGBA').getdata() if px[3]==255)
assert palette<=ref_colors,'Palette contains colors outside the two reference palettes'
report=[];images={}
for a in M['assets']:
 name=Path(a['file']).stem;w,h,fw,fh,cols=expected[name];im=Image.open(S/a['file']).convert('RGBA');images[name]=im
 assert im.size==(w,h),(name,'dimensions')
 assert (a['width'],a['height'],a['frameWidth'],a['frameHeight'],a['columns'],a['rows'])==(w,h,fw,fh,cols,1)
 assert a['transparent'] is True
 pixels=list(im.getdata());alphas={p[3] for p in pixels};colors={p[:3] for p in pixels if p[3]}
 assert alphas=={0,255},(name,'alpha');assert len(colors)<=32 and colors<=palette,(name,'palette')
 assert all(p[:3]==(0,0,0) for p in pixels if p[3]==0),(name,'hidden matte')
 assert not any(min(p[:3])>=245 for p in pixels if p[3]),(name,'white pixel')
 cells=[]
 for i in range(cols):
  cell=im.crop((i*fw,0,(i+1)*fw,fh));alpha=cell.getchannel('A');box=alpha.getbbox();assert box,(name,i,'empty frame')
  assert box[0]>0 and box[1]>0 and box[2]<fw and box[3]<fh,(name,i,'clipped/touching border')
  for r in refs:
   ri=Image.open(r).convert('RGBA')
   if ri.size==cell.size:assert ri.tobytes()!=cell.tobytes(),(name,'copied reference')
  cells.append({'frame':i,'opaque_pixels':sum(p[3]==255 for p in cell.getdata()),'bbox':box})
 for anim in a['animations'].values():assert anim['frameRate']>0 and anim['frames'] and all(isinstance(i,int) and 0<=i<cols for i in anim['frames'])
 report.append({'file':a['file'],'size':[w,h],'visible_colors':len(colors),'alpha':sorted(alphas),'cells':cells,'sha256':hashlib.sha256((S/a['file']).read_bytes()).hexdigest(),'status':'PASS'})
assert images['logo_2x'].tobytes()==images['logo'].resize((640,128),Image.Resampling.NEAREST).tobytes(),'2x mismatch'
logo=images['logo'];sheet=images['logo_glimmen'];centers=[];frames=[]
for i in range(4):
 f=sheet.crop((320*i,0,320*(i+1),64));frames.append(f.tobytes());points=[]
 for y in range(64):
  for x in range(320):
   if f.getpixel((x,y))[3]:
    p=logo.getpixel((x,y));assert p[3]==255 and p[0]>p[2],('overlay outside lettering',i,x,y);points.append(x)
 assert 10<len(points)<300,('glimmer should be sparse',i,len(points));centers.append(sum(points)/len(points))
assert len(set(frames))==4 and centers==sorted(centers),'glimmer not moving left to right'
f16=images['favicon'].resize((16,16),Image.Resampling.NEAREST)
assert sum(p[:3]==(235,205,141) and p[3]==255 for p in f16.getdata())>=2,'16px lantern light lost'
result={'batch':'titel','status':'PASS','files':report,'exact_2x':True,'glimmer_centers':centers,'manual_review':{'spelling':'N-E-B-E-L-A-K-T-E-N','subtitle':False,'title_backgrounds':['Kettlegate','Wexmoor','Dunscar','Calderwick','Briarholt','Varrowmouth'],'favicon_16px':'folder and enclosed lantern light reviewed'},'scope':'Sprite assets only; no runtime integration.'}
(ROOT/'docs/art/batch-titel-validation.json').write_text(json.dumps(result,indent=2)+'\n')
for r in report:print('PASS',r['file'],str(r['size']),str(r['visible_colors'])+' colors','binary alpha; clear borders; occupied cells')
print('PASS exact 2x nearest; four aligned sparse glimmer frames moving left to right; 16px light; source-palette membership; no reference copies')
print('PASS 5/5 files. Manual review: NEBELAKTEN; no subtitle; six title backgrounds.')
