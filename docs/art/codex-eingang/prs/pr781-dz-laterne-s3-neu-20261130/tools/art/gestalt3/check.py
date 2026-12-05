"""Pillow validation for the regenerated Lantern Sequence-3 package."""
from pathlib import Path
from PIL import Image, ImageChops
import json,sys,hashlib
HERE=Path(__file__).resolve()
ROOT=HERE.parents[3] if HERE.parent.name=='gestalt3' and HERE.parent.parent.name=='art' else HERE.parent
BASE=ROOT/'public/sprites'
checks=[]
SOURCE_PIXEL_HASHES={
 'characters':'2a4c8635bbd8804d209feb13076e463fa034f5e13502692eca8e9aeafba51bdc',
 'battle':'594ffee24f6b36bbbe2d5845d07f6251773fdcb801d868f9999053210b0f5e42',
 'ui':'0273010bddc7e72c5881df87823c4ace3c2704376f5d25688699cce56d17db2c',
}
def check(name,ok,detail=''):
    checks.append({'check':name,'passed':bool(ok),'detail':detail})

for folder,stem,size,cell in [('characters','hg_form',(128,192),(32,48)),('battle','hg_battle',(576,576),(96,96)),('ui','hg_zug',(32,32),(32,32))]:
    path=BASE/f'{folder}/{stem}_laterne_s3.png'; label=str(path.relative_to(ROOT))
    check(label+' exists',path.exists())
    if not path.exists(): continue
    im=Image.open(path).convert('RGBA'); check(label+' dimensions',im.size==size,str(im.size))
    data=list(im.getdata());colors=set(data);alphas={p[3] for p in data}
    check(label+' <=32 RGBA colors',len(colors)<=32,str(len(colors)))
    check(label+' binary alpha',alphas<={0,255},str(sorted(alphas)))
    check(label+' no white pixels',not any(p[3] and min(p[:3])>240 for p in data))
    frames=[]
    for y in range(size[1]//cell[1]):
        for x in range(size[0]//cell[0]):
            f=im.crop((x*cell[0],y*cell[1],(x+1)*cell[0],(y+1)*cell[1]));frames.append(f)
            check(label+f' frame {len(frames)-1} not empty',bool(f.getbbox()))
            if folder!='ui':
                b=f.getbbox()
                check(label+f' frame {len(frames)-1} clear horizontal margin',b and b[0]>0 and b[2]<cell[0])
    if folder=='battle':
        for a,b in [(7,8),(13,14)]:check(f'hold frames {a} and {b}',frames[a].tobytes()==frames[b].tobytes())
        for row,name in enumerate(['idle','attack1','attack2','special','hurt','defeated']):
            check(name+' animated',len({f.tobytes() for f in frames[row*6:(row+1)*6]})>1)
        check('attack1 and attack2 distinct',frames[9].tobytes()!=frames[15].tobytes())
    ref=ROOT/'public/sprites'/folder/f'{stem}_laterne.png'
    if not ref.exists(): ref=ROOT.parents[1]/'reference/public/sprites'/folder/f'{stem}_laterne.png'
    source_hash=hashlib.sha256(Image.open(ref).convert('RGBA').tobytes()).hexdigest() if ref.exists() else SOURCE_PIXEL_HASHES[folder]
    check(label+' differs from Sequence 4 pixels',hashlib.sha256(im.tobytes()).hexdigest()!=source_hash)

result={'scope':'Laterne only; other paths unchanged','passed':all(c['passed'] for c in checks),'checks':checks}
(ROOT/'check.txt').write_text('\n'.join(('PASS ' if c['passed'] else 'FAIL ')+c['check']+' '+c['detail'] for c in checks)+'\n',encoding='utf-8')
(ROOT/'validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
(ROOT/'docs/art').mkdir(parents=True,exist_ok=True)
(ROOT/'docs/art/batch-gestalt3-validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'passed':result['passed'],'checks':len(checks),'failed':[c for c in checks if not c['passed']]},ensure_ascii=False))
sys.exit(0 if result['passed'] else 1)
