from pathlib import Path
from PIL import Image
import json, hashlib, sys
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
manifest=json.loads((ROOT/'public/sprites/manifest-monster200.json').read_text())
palette={tuple(bytes.fromhex(c[1:])) for c in manifest['palette']}
errors=[];files=[];hashes={};animation_checks=[]
def check(ok,msg):
 if not ok:errors.append(msg)
assets=manifest['assets']
check(len(assets)==200,f'Expected 200 PNG assets, got {len(assets)}')
check(len(manifest['monsters'])==22,'Expected 22 monsters')
check(len(list(ROOT.rglob('*.png')))==200,'Expected exactly 200 PNG files in package')
check(len({a['id'] for a in assets})==len(assets),'Duplicate asset IDs')
check(len({a['file'] for a in assets})==len(assets),'Duplicate asset paths')
for a in assets:
 p=ROOT/'public/sprites'/a['file']
 check(p.is_file(),'Missing '+a['file'])
 if not p.is_file():continue
 im=Image.open(p).convert('RGBA');arr=np.array(im)
 check(im.size==(a['width'],a['height']),'Wrong dimensions: '+a['file'])
 alpha=set(np.unique(arr[:,:,3]).tolist())
 check(alpha=={0,255},'Nonbinary or missing alpha: '+a['file'])
 colors={tuple(x) for x in arr[arr[:,:,3]==255,:3].tolist()}
 check(colors<=palette,'Outside shared palette: '+a['file'])
 check(len(colors)<=32,'More than 32 colors: '+a['file'])
 check(im.width==a['columns']*a['frameWidth'] and im.height==a['rows']*a['frameHeight'],'Grid mismatch: '+a['file'])
 digest=hashlib.sha256(p.read_bytes()).hexdigest()
 check(digest not in hashes,'Duplicate complete file: '+a['file']+' / '+hashes.get(digest,''))
 hashes[digest]=a['file']
 frames=[]
 for r in range(a['rows']):
  for c in range(a['columns']):
   tile=im.crop((c*a['frameWidth'],r*a['frameHeight'],(c+1)*a['frameWidth'],(r+1)*a['frameHeight']))
   frames.append(tile.tobytes());mask=np.array(tile)[:,:,3]
   check(bool(np.any(mask)),'Empty frame: '+a['file']+f' [{r},{c}]')
   if a['frameWidth']==64 and 'animations' in a:
    check(not any((mask[0].any(),mask[-1].any(),mask[:,0].any(),mask[:,-1].any())),'Frame touches cell edge: '+a['file'])
 for name,anim in a.get('animations',{}).items():
  idx=anim['frames'];check(all(0<=i<len(frames) for i in idx),'Bad frame index: '+a['file'])
  unique=len({frames[i] for i in idx})
  check(unique>=3,'Too few distinct poses: '+a['file']+' '+name)
  if name.startswith('attack'):check(frames[idx[0]]==frames[idx[1]],'Missing windup hold: '+a['file'])
  if name=='defeated':check(frames[idx[-1]]==frames[idx[-2]]==frames[idx[-3]],'Missing defeated hold: '+a['file'])
  animation_checks.append({'asset':a['id'],'animation':name,'distinctPoses':unique})
 files.append({'file':a['file'],'width':im.width,'height':im.height,'visibleColors':len(colors),'sha256':digest})
for m in manifest['monsters']:
 group=[a for a in assets if a.get('monster')==m['id']]
 check(len(group)==9,'Expected nine files: '+m['id'])
 sheet=Image.open(ROOT/'public/sprites'/m['battle']).convert('RGBA')
 for row,name in enumerate(['idle','attack1','attack2','hurt','defeated']):
  strip=Image.open(ROOT/'public/sprites/animations/monster200'/f'{m["id"]}_{name}.png').convert('RGBA')
  check(strip.tobytes()==sheet.crop((0,row*64,384,(row+1)*64)).tobytes(),'Strip/atlas mismatch: '+m['id']+' '+name)
report={'passed':not errors,'pngFiles':len(files),'monsters':len(manifest['monsters']),'uniqueFileHashes':len(hashes),'paletteMaxVisibleColors':max((x['visibleColors'] for x in files),default=0),'binaryAlpha':not any('alpha' in e for e in errors),'errors':errors,'files':files,'animationChecks':animation_checks}
(ROOT/'docs/validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in report.items() if k not in ['files','animationChecks']},ensure_ascii=False,indent=2))
sys.exit(0 if not errors else 1)
